#!/bin/bash

# Azure VM Setup Script for Udyoga Mela Platform
# This script installs Docker and Docker Compose on Ubuntu Azure VM

set -e

echo "🔧 Setting up Azure VM for Udyoga Mela Platform..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
check_root() {
    if [ "$EUID" -eq 0 ]; then
        print_error "Please don't run this script as root. Use a regular user with sudo privileges."
        exit 1
    fi
}

# Check Ubuntu version
check_ubuntu() {
    print_status "Checking Ubuntu version..."
    
    if [ ! -f /etc/os-release ]; then
        print_error "This script is designed for Ubuntu. Please run on Ubuntu 20.04+"
        exit 1
    fi
    
    . /etc/os-release
    if [ "$ID" != "ubuntu" ]; then
        print_error "This script is designed for Ubuntu. Current OS: $ID"
        exit 1
    fi
    
    UBUNTU_VERSION=$(echo $VERSION_ID | cut -d. -f1)
    if [ "$UBUNTU_VERSION" -lt 20 ]; then
        print_error "Ubuntu 20.04 or later is required. Current version: $VERSION_ID"
        exit 1
    fi
    
    print_success "Ubuntu $VERSION_ID detected"
}

# Update system packages
update_system() {
    print_status "Updating system packages..."
    
    sudo apt update
    sudo apt upgrade -y
    
    print_success "System packages updated"
}

# Install required packages
install_packages() {
    print_status "Installing required packages..."
    
    sudo apt install -y \
        apt-transport-https \
        ca-certificates \
        curl \
        gnupg \
        lsb-release \
        software-properties-common \
        jq \
        net-tools
    
    print_success "Required packages installed"
}

# Install Docker
install_docker() {
    print_status "Installing Docker..."
    
    # Add Docker's official GPG key
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
    
    # Add Docker repository
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    
    # Update package index
    sudo apt update
    
    # Install Docker Engine
    sudo apt install -y docker-ce docker-ce-cli containerd.io
    
    # Add user to docker group
    sudo usermod -aG docker $USER
    
    print_success "Docker installed successfully"
}

# Install Docker Compose
install_docker_compose() {
    print_status "Installing Docker Compose..."
    
    # Download latest Docker Compose
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    
    # Make it executable
    sudo chmod +x /usr/local/bin/docker-compose
    
    print_success "Docker Compose installed successfully"
}

# Configure Docker
configure_docker() {
    print_status "Configuring Docker..."
    
    # Create docker daemon configuration
    sudo mkdir -p /etc/docker
    
    # Configure Docker daemon
    sudo tee /etc/docker/daemon.json > /dev/null <<EOF
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  },
  "storage-driver": "overlay2",
  "default-ulimits": {
    "nofile": {
      "Hard": 64000,
      "Name": "nofile",
      "Soft": 64000
    }
  }
}
EOF
    
    # Restart Docker service
    sudo systemctl restart docker
    
    print_success "Docker configured successfully"
}

# Configure firewall
configure_firewall() {
    print_status "Configuring firewall..."
    
    # Allow SSH
    sudo ufw allow ssh
    
    # Allow Docker ports
    sudo ufw allow 3000/tcp
    sudo ufw allow 3001/tcp
    sudo ufw allow 27017/tcp
    sudo ufw allow 8081/tcp
    
    # Enable firewall
    echo "y" | sudo ufw enable
    
    print_success "Firewall configured successfully"
}

# Create project directory
create_project_dir() {
    print_status "Creating project directory..."
    
    PROJECT_DIR="$HOME/udyoga-mela"
    mkdir -p "$PROJECT_DIR"
    
    print_success "Project directory created: $PROJECT_DIR"
}

# Show next steps
show_next_steps() {
    echo
    print_success "Azure VM setup completed successfully! 🎉"
    echo
    print_status "Next steps:"
    echo "1. Logout and login again for Docker group changes to take effect:"
    echo "   exit"
    echo "   ssh azureuser@your-vm-ip"
    echo
    echo "2. Navigate to project directory:"
    echo "   cd ~/udyoga-mela"
    echo
    echo "3. Upload your project files or clone from repository"
    echo
    echo "4. Run the deployment script:"
    echo "   chmod +x deploy-azure.sh"
    echo "   ./deploy-azure.sh"
    echo
    print_warning "⚠️  Remember to configure Azure Network Security Group to allow ports 3000, 3001, 27017, and 8081"
}

# Main setup function
main() {
    echo "=========================================="
    echo "  Azure VM Setup for Udyoga Mela Platform"
    echo "=========================================="
    echo
    
    # Run setup steps
    check_root
    check_ubuntu
    update_system
    install_packages
    install_docker
    install_docker_compose
    configure_docker
    configure_firewall
    create_project_dir
    
    # Show next steps
    show_next_steps
}

# Run main function
main
