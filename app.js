const express = require('express');
const morgan = require('morgan');
const logger = require('./logger');
const app = express();
const port = process.env.PORT || 3000;

logger.info('Starting Express REST API application', {
  port,
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info'
});

// Middleware
logger.info('Setting up middleware');

// Morgan HTTP request logger
app.use(morgan('combined', { stream: logger.stream }));

// Custom request logging middleware
app.use((req, res, next) => {
  const startTime = Date.now();
  
  logger.info('Incoming request', {
    method: req.method,
    url: req.url,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
    requestId: Math.random().toString(36).substr(2, 9)
  });

  // Log response when it finishes
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logger.info('Request completed', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      contentLength: res.get('Content-Length') || '0'
    });
  });

  next();
});

app.use(express.json()); // For parsing JSON bodies
app.use(express.urlencoded({ extended: true })); // For parsing URL-encoded bodies

logger.info('Middleware setup completed');

// Mock data storage (in a real app, this would be a database)
let users = [
  { id: 1, name: 'John Doe', email: 'john@example.com', age: 30 },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', age: 25 },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', age: 35 }
];

let nextUserId = 4;
let feedbackMessages = [];

logger.info('Mock data initialized', {
  userCount: users.length,
  nextUserId,
  feedbackCount: feedbackMessages.length
});

// Utility functions
const findUserById = (id) => {
  logger.debug('Finding user by ID', { userId: id });
  const user = users.find(user => user.id === parseInt(id));
  logger.debug('User search result', { userId: id, found: !!user });
  return user;
};

const generateId = () => {
  const id = nextUserId++;
  logger.debug('Generated new ID', { newId: id });
  return id;
};

// ============ GET ROUTES ============

logger.info('Setting up GET routes');

// GET /health - Health check endpoint
app.get('/health', (req, res) => {
  logger.info('Health check endpoint called');
  
  const healthData = {
    status: 'OK',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  };
  
  logger.info('Health check successful', healthData);
  res.status(200).json(healthData);
});

// GET /users - Get all users
app.get('/users', (req, res) => {
  const { limit, offset } = req.query;
  
  logger.info('Get all users endpoint called', {
    queryParams: { limit, offset },
    totalUsers: users.length
  });
  
  let result = [...users];

  // Apply pagination if provided
  if (offset) {
    const offsetNum = parseInt(offset);
    logger.debug('Applying offset', { offset: offsetNum });
    result = result.slice(offsetNum);
  }
  if (limit) {
    const limitNum = parseInt(limit);
    logger.debug('Applying limit', { limit: limitNum });
    result = result.slice(0, limitNum);
  }

  const responseData = {
    users: result,
    total: users.length,
    count: result.length
  };

  logger.info('Users retrieved successfully', {
    totalUsers: users.length,
    returnedUsers: result.length,
    pagination: { limit, offset }
  });

  res.status(200).json(responseData);
});

// GET /users/:id - Get user by ID
app.get('/users/:id', (req, res) => {
  const userId = req.params.id;
  logger.info('Get user by ID endpoint called', { userId });
  
  const user = findUserById(userId);
  
  if (!user) {
    logger.warn('User not found', { userId });
    return res.status(404).json({
      error: 'User not found',
      message: `User with id ${userId} does not exist`
    });
  }

  logger.info('User retrieved successfully', { userId, userName: user.name });
  res.status(200).json(user);
});

// ============ POST ROUTES ============

logger.info('Setting up POST routes');

// POST /users - Create a new user
app.post('/users', (req, res) => {
  const { name, email, age } = req.body;
  
  logger.info('Create user endpoint called', {
    requestBody: { name, email, age: age || 'not provided' }
  });

  // Basic validation
  if (!name || !email) {
    logger.warn('User creation failed - validation error', {
      providedFields: { name: !!name, email: !!email, age: !!age }
    });
    return res.status(400).json({
      error: 'Validation failed',
      message: 'Name and email are required fields'
    });
  }

  // Check if email already exists
  const existingUser = users.find(user => user.email === email);
  if (existingUser) {
    logger.warn('User creation failed - email conflict', {
      email,
      existingUserId: existingUser.id
    });
    return res.status(409).json({
      error: 'Conflict',
      message: 'User with this email already exists'
    });
  }

  const newUser = {
    id: generateId(),
    name,
    email,
    age: age || null
  };

  users.push(newUser);

  logger.info('User created successfully', {
    userId: newUser.id,
    userName: newUser.name,
    userEmail: newUser.email,
    totalUsers: users.length
  });

  res.status(201).json({
    message: 'User created successfully',
    user: newUser
  });
});

// POST /login - Simple login endpoint
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  
  logger.info('Login attempt', {
    email,
    hasPassword: !!password
  });

  if (!email || !password) {
    logger.warn('Login failed - missing credentials', {
      hasEmail: !!email,
      hasPassword: !!password
    });
    return res.status(400).json({
      error: 'Validation failed',
      message: 'Email and password are required'
    });
  }

  const user = users.find(u => u.email === email);
  
  if (!user) {
    logger.warn('Login failed - user not found', { email });
    return res.status(401).json({
      error: 'Authentication failed',
      message: 'Invalid credentials'
    });
  }

  // In a real app, you'd verify the password hash
  // For demo purposes, any password works if user exists
  const token = `fake-jwt-token-${user.id}`;
  
  logger.info('Login successful', {
    userId: user.id,
    userName: user.name,
    email: user.email
  });

  res.status(200).json({
    message: 'Login successful',
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    },
    token
  });
});

// POST /feedback - Submit feedback
app.post('/feedback', (req, res) => {
  const { subject, message, rating, userEmail } = req.body;
  
  logger.info('Feedback submission received', {
    subject,
    hasMessage: !!message,
    rating,
    userEmail: userEmail || 'anonymous'
  });

  if (!subject || !message) {
    logger.warn('Feedback submission failed - validation error', {
      hasSubject: !!subject,
      hasMessage: !!message
    });
    return res.status(400).json({
      error: 'Validation failed',
      message: 'Subject and message are required fields'
    });
  }

  const feedback = {
    id: Date.now(), // Simple ID generation
    subject,
    message,
    rating: rating || null,
    userEmail: userEmail || 'anonymous',
    timestamp: new Date().toISOString()
  };

  feedbackMessages.push(feedback);

  logger.info('Feedback submitted successfully', {
    feedbackId: feedback.id,
    subject: feedback.subject,
    rating: feedback.rating,
    userEmail: feedback.userEmail,
    totalFeedback: feedbackMessages.length
  });

  res.status(201).json({
    message: 'Feedback submitted successfully',
    feedback: {
      id: feedback.id,
      subject: feedback.subject,
      timestamp: feedback.timestamp
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error occurred', {
    error: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    userAgent: req.get('User-Agent'),
    ip: req.ip
  });
  
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'Something went wrong!'
  });
});

// 404 handler
app.use('*', (req, res) => {
  logger.warn('404 - Route not found', {
    method: req.method,
    url: req.originalUrl,
    userAgent: req.get('User-Agent'),
    ip: req.ip
  });
  
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} not found`
  });
});

// Start server
app.listen(port, () => {
  logger.info('Express server started successfully', {
    port,
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
  
  logger.info('Available endpoints:', {
    endpoints: [
      'GET  /health',
      'GET  /users',
      'GET  /users/:id',
      'POST /users',
      'POST /login',
      'POST /feedback'
    ]
  });
  
  // Log system information
  logger.info('System information', {
    nodeVersion: process.version,
    platform: process.platform,
    architecture: process.arch,
    memory: {
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB',
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB'
    }
  });

  console.log(`Express server running on port ${port}`);
  console.log(`Health check: http://localhost:${port}/health`);
  console.log('Available endpoints:');
  console.log('  GET  /health');
  console.log('  GET  /users');
  console.log('  GET  /users/:id');
  console.log('  POST /users');
  console.log('  POST /login');
  console.log('  POST /feedback');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

module.exports = app;