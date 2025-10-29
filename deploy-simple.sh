#!/bin/bash
set -e

SERVER_IP="206.189.232.140"
SERVER_USER="root"
APP_DIR="/opt/ortocad"
SSH_KEY="/c/Users/klebe/.ssh/ortocad_rsa"

echo "🚀 Starting OrtoCAD deployment to production..."

# Test SSH connection
echo "📡 Testing SSH connection..."
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$SERVER_USER@$SERVER_IP" "echo '✅ SSH connection successful'"

# Create app directory
echo "📁 Creating application directory..."
ssh -i "$SSH_KEY" "$SERVER_USER@$SERVER_IP" "mkdir -p $APP_DIR"

# Create tarball excluding unnecessary files
echo "📦 Creating deployment package..."
tar czf ortocad-deploy.tar.gz \
  --exclude='node_modules' \
  --exclude='.git' \
  --exclude='dist' \
  --exclude='build' \
  --exclude='*.log' \
  --exclude='apps.zip' \
  --exclude='Ortho*.zip' \
  --exclude='orthofoot-app' \
  .

# Transfer to server
echo "🚀 Transferring to server..."
scp -i "$SSH_KEY" ortocad-deploy.tar.gz "$SERVER_USER@$SERVER_IP:$APP_DIR/"

# Extract and setup
echo "📂 Extracting files on server..."
ssh -i "$SSH_KEY" "$SERVER_USER@$SERVER_IP" << 'ENDSSH'
cd /opt/ortocad
tar xzf ortocad-deploy.tar.gz
rm ortocad-deploy.tar.gz
cp .env.production .env
echo "✅ Files extracted"
ENDSSH

# Install Docker if not present
echo "🐳 Checking Docker installation..."
ssh -i "$SSH_KEY" "$SERVER_USER@$SERVER_IP" << 'ENDSSH'
if ! command -v docker &> /dev/null; then
    echo "Installing Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    systemctl enable docker
    systemctl start docker
    rm get-docker.sh
fi

if ! command -v docker-compose &> /dev/null; then
    echo "Installing Docker Compose..."
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
fi

echo "✅ Docker is installed"
docker --version
docker-compose --version
ENDSSH

# Build and start containers
echo "🏗️  Building and starting containers..."
ssh -i "$SSH_KEY" "$SERVER_USER@$SERVER_IP" << 'ENDSSH'
cd /opt/ortocad
docker-compose -f docker-compose.prod.yml down || true
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d
echo "⏳ Waiting for services to be ready..."
sleep 30
docker-compose -f docker-compose.prod.yml ps
ENDSSH

# Cleanup local tarball
rm ortocad-deploy.tar.gz

echo ""
echo "✅ Deployment completed successfully!"
echo ""
echo "🌐 Access your application at:"
echo "   Frontend: http://$SERVER_IP"
echo "   API Docs: http://$SERVER_IP/api/docs"
echo ""
echo "📊 Check logs with:"
echo "   ssh -i $SSH_KEY $SERVER_USER@$SERVER_IP 'cd $APP_DIR && docker-compose -f docker-compose.prod.yml logs -f'"
