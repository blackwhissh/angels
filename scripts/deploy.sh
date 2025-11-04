#!/bin/bash

# Deployment script for microservices
# Usage: ./deploy.sh "service1,service2,service3" rebuild_all_flag

set -e  # Exit on any error

SERVICES_STR=$1
REBUILD_ALL=$2

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}Starting deployment...${NC}"

# Parse services from comma-separated string
IFS=',' read -ra SERVICES <<< "$SERVICES_STR"

echo -e "${YELLOW}Services to deploy: ${SERVICES[@]}${NC}"
echo -e "${YELLOW}Rebuild all: $REBUILD_ALL${NC}"

# Detect docker-compose command (docker-compose or docker compose)
if command -v docker-compose &> /dev/null; then
    DOCKER_COMPOSE="docker-compose"
elif docker compose version &> /dev/null; then
    DOCKER_COMPOSE="docker compose"
else
    echo -e "${RED}Error: docker-compose or 'docker compose' not found${NC}"
    exit 1
fi

# Navigate to project directory (adjust path as needed)
# This script should be in scripts/ directory, so go up one level
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_DIR"

echo -e "${GREEN}Working directory: $PROJECT_DIR${NC}"

# Verify .env.prod exists
if [ ! -f ".env.prod" ]; then
    echo -e "${RED}Error: .env.prod file not found in $PROJECT_DIR${NC}"
    exit 1
fi

# Verify docker-compose.prod.yml exists
if [ ! -f "docker-compose.prod.yml" ]; then
    echo -e "${RED}Error: docker-compose.prod.yml file not found in $PROJECT_DIR${NC}"
    exit 1
fi

echo -e "${GREEN}Pulling latest changes from GitHub...${NC}"
git pull origin cicd || {
  echo -e "${RED}Failed to pull changes from GitHub${NC}"
  exit 1
}

# Function to rebuild a service
rebuild_service() {
  local service=$1
  echo -e "${YELLOW}Rebuilding service: $service${NC}"
  
  # Build the service using docker-compose
  $DOCKER_COMPOSE -f docker-compose.prod.yml --env-file .env.prod build "$service" || {
    echo -e "${RED}Failed to build service: $service${NC}"
    exit 1
  }
  
  echo -e "${GREEN}Successfully built: $service${NC}"
}

# Function to restart a service
restart_service() {
  local service=$1
  echo -e "${YELLOW}Restarting service: $service${NC}"
  
  # Stop, remove, and start the service in detached mode
  $DOCKER_COMPOSE -f docker-compose.prod.yml --env-file .env.prod up -d --no-deps "$service" || {
    echo -e "${RED}Failed to restart service: $service${NC}"
    exit 1
  }
  
  echo -e "${GREEN}Successfully restarted: $service${NC}"
}

# Rebuild all services if flag is set
if [ "$REBUILD_ALL" = "true" ]; then
  echo -e "${YELLOW}Rebuilding all services...${NC}"
  for service in "${SERVICES[@]}"; do
    rebuild_service "$service"
  done
  
  echo -e "${YELLOW}Restarting all services...${NC}"
  for service in "${SERVICES[@]}"; do
    restart_service "$service"
  done
else
  # Rebuild only changed services
  echo -e "${YELLOW}Rebuilding changed services...${NC}"
  for service in "${SERVICES[@]}"; do
    rebuild_service "$service"
  done
  
  echo -e "${YELLOW}Restarting changed services...${NC}"
  for service in "${SERVICES[@]}"; do
    restart_service "$service"
  done
fi

# Show running containers
echo -e "${GREEN}Deployment completed! Current container status:${NC}"
$DOCKER_COMPOSE -f docker-compose.prod.yml ps

echo -e "${GREEN}All services deployed successfully!${NC}"

