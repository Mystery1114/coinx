#!/bin/bash

# Crypto Exchange Deployment Script for Hostinger
# This script prepares and deploys the application

echo "╔════════════════════════════════════════════════════════════╗"
echo "║          Crypto Exchange Deployment Script                 ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18 or higher."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version 18 or higher is required. Current version: $(node -v)"
    exit 1
fi

print_status "Node.js version: $(node -v)"

# Install backend dependencies
print_status "Installing backend dependencies..."
cd backend
npm install

if [ $? -ne 0 ]; then
    print_error "Failed to install backend dependencies"
    exit 1
fi

print_status "Backend dependencies installed successfully"

# Install frontend dependencies
print_status "Installing frontend dependencies..."
cd ../frontend
npm install

if [ $? -ne 0 ]; then
    print_error "Failed to install frontend dependencies"
    exit 1
fi

print_status "Frontend dependencies installed successfully"

# Build frontend
print_status "Building frontend for production..."
npm run build

if [ $? -ne 0 ]; then
    print_error "Failed to build frontend"
    exit 1
fi

print_status "Frontend built successfully"

# Go back to root
cd ..

# Create deployment directory
print_status "Creating deployment package..."
DEPLOY_DIR="deploy-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$DEPLOY_DIR"

# Copy backend files
cp -r backend "$DEPLOY_DIR/"

# Copy frontend build
cp -r frontend/dist "$DEPLOY_DIR/frontend-dist"

# Copy documentation
cp README.md "$DEPLOY_DIR/"

# Create deployment archive
tar -czf "$DEPLOY_DIR.tar.gz" "$DEPLOY_DIR"

print_status "Deployment package created: $DEPLOY_DIR.tar.gz"

# Cleanup
rm -rf "$DEPLOY_DIR"

print_status "Deployment preparation complete!"
echo ""
echo "Next steps:"
echo "1. Upload $DEPLOY_DIR.tar.gz to your Hostinger server"
echo "2. Extract the archive"
echo "3. Configure environment variables in Hostinger Panel"
echo "4. Setup Node.js application in Hostinger"
echo "5. Start the application"
echo ""
echo "For detailed instructions, see README.md"
