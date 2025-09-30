#!/bin/bash

# Cleanup Express REST API from Kubernetes
# Usage: ./cleanup.sh

set -e

NAMESPACE="express-rest-api"

echo "🧹 Cleaning up Express REST API from Kubernetes..."
echo "Namespace: $NAMESPACE"

# Delete all resources
echo "🗑️  Deleting Autoscaling..."
kubectl delete -f autoscaling.yaml --ignore-not-found=true

echo "🗑️  Deleting Ingress..."
kubectl delete -f ingress.yaml --ignore-not-found=true

echo "🗑️  Deleting Service..."
kubectl delete -f service.yaml --ignore-not-found=true

echo "🗑️  Deleting Deployment..."
kubectl delete -f deployment.yaml --ignore-not-found=true

echo "🗑️  Deleting ConfigMap..."
kubectl delete -f configmap.yaml --ignore-not-found=true

echo "🗑️  Deleting Namespace..."
kubectl delete -f namespace.yaml --ignore-not-found=true

echo "✅ Cleanup completed successfully!"