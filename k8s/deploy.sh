#!/bin/bash

# Deploy Express REST API to Kubernetes
# Usage: ./deploy.sh [environment]

set -e

ENVIRONMENT=${1:-production}
NAMESPACE="express-rest-api"

echo "🚀 Deploying Express REST API to Kubernetes..."
echo "Environment: $ENVIRONMENT"
echo "Namespace: $NAMESPACE"

# Check if kubectl is available
if ! command -v kubectl &> /dev/null; then
    echo "❌ kubectl is not installed or not in PATH"
    exit 1
fi

# Check if we're connected to a cluster
if ! kubectl cluster-info &> /dev/null; then
    echo "❌ Not connected to a Kubernetes cluster"
    exit 1
fi

echo "✅ Connected to cluster: $(kubectl config current-context)"

# Create namespace if it doesn't exist
echo "📦 Creating namespace if it doesn't exist..."
kubectl apply -f namespace.yaml

# Apply ConfigMap first
echo "⚙️  Applying ConfigMap..."
kubectl apply -f configmap.yaml

# Apply Deployment
echo "🔄 Applying Deployment..."
kubectl apply -f deployment.yaml

# Apply Service
echo "🌐 Applying Service..."
kubectl apply -f service.yaml

# Apply Ingress
echo "🚪 Applying Ingress..."
kubectl apply -f ingress.yaml

# Apply Autoscaling
echo "📈 Applying Autoscaling..."
kubectl apply -f autoscaling.yaml

# Wait for deployment to be ready
echo "⏳ Waiting for deployment to be ready..."
kubectl rollout status deployment/express-rest-api -n $NAMESPACE --timeout=300s

# Get deployment status
echo "📊 Deployment Status:"
kubectl get deployments -n $NAMESPACE
kubectl get pods -n $NAMESPACE
kubectl get services -n $NAMESPACE

# Show endpoints
echo "🔗 Endpoints:"
echo "Internal Service: http://express-rest-api-service.express-rest-api.svc.cluster.local"
echo "NodePort: http://<node-ip>:30080"

if kubectl get ingress -n $NAMESPACE &> /dev/null; then
    echo "Ingress: $(kubectl get ingress express-rest-api-ingress -n $NAMESPACE -o jsonpath='{.spec.rules[0].host}')"
fi

echo "✅ Deployment completed successfully!"
echo "🏥 Health check: kubectl port-forward -n $NAMESPACE svc/express-rest-api-service 8080:80"
echo "Then visit: http://localhost:8080/health"