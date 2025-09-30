# Kubernetes Deployment for Express REST API

This directory contains all the Kubernetes declarative files needed to deploy the Express REST API application to a Kubernetes cluster.

## 📁 Files Overview

| File | Description |
|------|-------------|
| `namespace.yaml` | Creates dedicated namespace for the application |
| `configmap.yaml` | Environment configuration for the application |
| `deployment.yaml` | Main application deployment with 3 replicas |
| `service.yaml` | ClusterIP and NodePort services for connectivity |
| `ingress.yaml` | Ingress controller configuration for external access |
| `autoscaling.yaml` | HPA and PDB for auto-scaling and availability |
| `kustomization.yaml` | Kustomize configuration for easy management |
| `deploy.sh` | Deployment script |
| `cleanup.sh` | Cleanup script |

## 🚀 Quick Deployment

### Option 1: Using individual manifests
```bash
cd k8s

# Deploy all resources
kubectl apply -f namespace.yaml
kubectl apply -f configmap.yaml
kubectl apply -f deployment.yaml
kubectl apply -f service.yaml
kubectl apply -f ingress.yaml
kubectl apply -f autoscaling.yaml
```

### Option 2: Using the deployment script
```bash
cd k8s
chmod +x deploy.sh
./deploy.sh
```

### Option 3: Using Kustomize
```bash
cd k8s
kubectl apply -k .
```

## 📊 Resource Specifications

### **Deployment**
- **Replicas**: 3 (minimum for high availability)
- **Image**: `arthian/express-rest-api:latest`
- **Resources**: 
  - Requests: 100m CPU, 128Mi memory
  - Limits: 500m CPU, 256Mi memory
- **Health Checks**: Liveness, Readiness, and Startup probes
- **Security**: Non-root user, read-only filesystem, dropped capabilities

### **Services**
- **ClusterIP**: Internal communication on port 80
- **NodePort**: External access on port 30080

### **Autoscaling**
- **Min Replicas**: 3
- **Max Replicas**: 10
- **CPU Target**: 70%
- **Memory Target**: 80%

### **Ingress**
- **Host**: `api.example.com` (customize as needed)
- **TLS**: Configured with Let's Encrypt
- **Rate Limiting**: 100 requests per minute

## 🔧 Configuration

### Environment Variables (ConfigMap)
```yaml
NODE_ENV: "production"
PORT: "3000"
LOG_LEVEL: "info"
APP_NAME: "Express REST API"
APP_VERSION: "1.0.0"
```

### Security Features
- Non-root container execution
- Security contexts applied
- Network policies ready
- Resource limits enforced
- Pod disruption budget for availability

## 🌐 Access Methods

### 1. Port Forward (Development)
```bash
kubectl port-forward -n express-rest-api svc/express-rest-api-service 8080:80
# Access: http://localhost:8080
```

### 2. NodePort (Direct cluster access)
```bash
# Find node IP
kubectl get nodes -o wide
# Access: http://<node-ip>:30080
```

### 3. Ingress (Production)
```bash
# Configure DNS to point api.example.com to your ingress controller
# Access: https://api.example.com
```

## 📋 API Endpoints

Once deployed, the following endpoints will be available:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/users` | Get all users |
| GET | `/users/:id` | Get user by ID |
| POST | `/users` | Create user |
| POST | `/login` | User login |
| POST | `/feedback` | Submit feedback |

## 🔍 Monitoring and Debugging

### Check Deployment Status
```bash
kubectl get deployments -n express-rest-api
kubectl get pods -n express-rest-api
kubectl get services -n express-rest-api
```

### View Logs
```bash
# All pods
kubectl logs -n express-rest-api -l app=express-rest-api

# Specific pod
kubectl logs -n express-rest-api <pod-name>

# Follow logs
kubectl logs -n express-rest-api -l app=express-rest-api -f
```

### Debug Pod Issues
```bash
# Describe deployment
kubectl describe deployment express-rest-api -n express-rest-api

# Describe pod
kubectl describe pod <pod-name> -n express-rest-api

# Execute into pod
kubectl exec -n express-rest-api -it <pod-name> -- /bin/sh
```

### Test Health Check
```bash
kubectl port-forward -n express-rest-api svc/express-rest-api-service 8080:80
curl http://localhost:8080/health
```

## 🧹 Cleanup

### Remove all resources
```bash
cd k8s
./cleanup.sh
```

Or manually:
```bash
kubectl delete namespace express-rest-api
```

## 🔄 Updates and Rollbacks

### Update deployment
```bash
# Update image
kubectl set image deployment/express-rest-api express-rest-api=arthian/express-rest-api:v2 -n express-rest-api

# Check rollout status
kubectl rollout status deployment/express-rest-api -n express-rest-api
```

### Rollback
```bash
# View rollout history
kubectl rollout history deployment/express-rest-api -n express-rest-api

# Rollback to previous version
kubectl rollout undo deployment/express-rest-api -n express-rest-api
```

## 📝 Prerequisites

- Kubernetes cluster (v1.19+)
- kubectl configured
- NGINX Ingress Controller (for ingress)
- Cert-manager (for TLS certificates)
- Metrics Server (for HPA)

## 🎯 Production Considerations

1. **Update the ingress host** in `ingress.yaml` to your actual domain
2. **Configure proper TLS certificates** 
3. **Set up monitoring** (Prometheus/Grafana)
4. **Configure log aggregation** (ELK stack)
5. **Implement network policies** for security
6. **Set up backup strategies** if using persistent volumes
7. **Configure resource quotas** for the namespace