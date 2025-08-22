#!/bin/bash

# Restaurant Menu Deployment Script
# Usage: ./deploy.sh [production|staging]

set -e

ENVIRONMENT=${1:-production}
APP_NAME="restaurant-menu"
DOCKER_IMAGE="$APP_NAME:latest"

echo "🚀 Starting deployment for $ENVIRONMENT environment..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Build the Docker image
echo "📦 Building Docker image..."
docker build -t $DOCKER_IMAGE .

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose down || true

# Start the application
echo "🔄 Starting application..."
if [ "$ENVIRONMENT" = "production" ]; then
    docker-compose up -d
else
    docker-compose -f docker-compose.yml -f docker-compose.staging.yml up -d
fi

# Wait for health check
echo "⏳ Waiting for application to be healthy..."
sleep 10

# Check if application is running
if docker-compose ps | grep -q "Up"; then
    echo "✅ Deployment successful!"
    echo "🌐 Application is running at:"
    echo "   - HTTP: http://localhost"
    echo "   - Direct: http://localhost:3000"
    
    # Show logs
    echo "📋 Recent logs:"
    docker-compose logs --tail=20
else
    echo "❌ Deployment failed!"
    echo "📋 Error logs:"
    docker-compose logs --tail=50
    exit 1
fi

echo "🎉 Deployment completed successfully!"