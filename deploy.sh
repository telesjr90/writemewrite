#!/bin/bash

# Exit on error
set -e

echo "Starting deployment process..."

# 1. Environment Check
if [ -z "$NODE_ENV" ]; then
  export NODE_ENV=production
fi

# Check required environment variables
required_vars=(
  "JWT_SECRET"
  "REDIS_HOST"
  "REDIS_PORT"
  "REDIS_PASSWORD"
  "OAUTH_GOOGLE_CLIENT_ID"
  "OAUTH_GOOGLE_CLIENT_SECRET"
  "OAUTH_GOOGLE_CALLBACK_URL"
)

for var in "${required_vars[@]}"; do
  if [ -z "${!var}" ]; then
    echo "Error: Required environment variable $var is not set"
    exit 1
  fi
done

# 2. Install Dependencies
echo "Installing dependencies..."
npm ci --production

# 3. Build Application
echo "Building application..."
npm run build

# 4. Run Tests
echo "Running tests..."
npm test

# 5. Database Migrations
echo "Running database migrations..."
npm run migrate

# 6. Cache Warmup
echo "Warming up cache..."
npm run cache:warmup

# 7. Backup Current Version
timestamp=$(date +%Y%m%d_%H%M%S)
echo "Creating backup..."
tar -czf "backup_$timestamp.tar.gz" dist/

# 8. Deploy New Version
echo "Deploying new version..."
pm2 delete belief-system || true
pm2 start ecosystem.config.js --env production

# 9. Health Check
echo "Performing health check..."
for i in {1..12}; do
  if curl -f "http://localhost:3000/health" > /dev/null 2>&1; then
    echo "Application is healthy"
    break
  fi
  if [ "$i" -eq 12 ]; then
    echo "Health check failed after 60 seconds"
    # Rollback
    echo "Rolling back to previous version..."
    tar -xzf "backup_$timestamp.tar.gz"
    pm2 restart belief-system
    exit 1
  fi
  echo "Waiting for application to become healthy..."
  sleep 5
done

echo "Deployment completed successfully!" 