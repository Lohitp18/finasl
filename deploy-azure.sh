#!/bin/bash

# Udyoga Mela Platform Docker Deployment Script for Azure VM
# This script automates the deployment process on Azure Virtual Machine

set -e

echo "🚀 Starting Udyoga Mela Platform Deployment on Azure VM..."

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

# Check if running on Azure VM
check_azure_vm() {
    print_status "Checking Azure VM environment..."
    
    # Check if we're on Azure VM
    if curl -s -H "Metadata:true" "http://169.254.169.254/metadata/instance?api-version=2021-02-01" > /dev/null 2>&1; then
        print_success "Running on Azure VM"
        
        # Get VM metadata
        VM_NAME=$(curl -s -H "Metadata:true" "http://169.254.169.254/metadata/instance?api-version=2021-02-01" | jq -r '.compute.name' 2>/dev/null || echo "Unknown")
        VM_SIZE=$(curl -s -H "Metadata:true" "http://169.254.169.254/metadata/instance?api-version=2021-02-01" | jq -r '.compute.vmSize' 2>/dev/null || echo "Unknown")
        
        print_status "VM Name: $VM_NAME"
        print_status "VM Size: $VM_SIZE"
    else
        print_warning "Not running on Azure VM (or metadata service unavailable)"
    fi
}

# Check if Docker is running
check_docker() {
    print_status "Checking Docker status..."
    if ! docker info > /dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker and try again."
        exit 1
    fi
    print_success "Docker is running"
    
    # Check Docker version
    DOCKER_VERSION=$(docker --version)
    print_status "Docker version: $DOCKER_VERSION"
}

# Check if Docker Compose is available
check_docker_compose() {
    print_status "Checking Docker Compose..."
    if ! docker-compose --version > /dev/null 2>&1; then
        print_error "Docker Compose is not installed. Please install it first."
        exit 1
    fi
    print_success "Docker Compose is available"
    
    # Check Docker Compose version
    COMPOSE_VERSION=$(docker-compose --version)
    print_status "Docker Compose version: $COMPOSE_VERSION"
}

# Check system resources
check_resources() {
    print_status "Checking system resources..."
    
    # Check available memory
    TOTAL_MEM=$(free -m | awk 'NR==2{printf "%.0f", $2}')
    AVAILABLE_MEM=$(free -m | awk 'NR==2{printf "%.0f", $7}')
    
    print_status "Total Memory: ${TOTAL_MEM}MB"
    print_status "Available Memory: ${AVAILABLE_MEM}MB"
    
    if [ $AVAILABLE_MEM -lt 2048 ]; then
        print_warning "Available memory is less than 2GB. Performance may be affected."
    fi
    
    # Check available disk space
    DISK_USAGE=$(df -h / | awk 'NR==2{print $5}' | sed 's/%//')
    print_status "Disk Usage: ${DISK_USAGE}%"
    
    if [ $DISK_USAGE -gt 80 ]; then
        print_warning "Disk usage is high. Consider cleaning up before deployment."
    fi
}

# Check if required ports are available
check_ports() {
    print_status "Checking port availability..."
    
    local ports=("3000" "3001" "27017" "8081")
    local available=true
    
    for port in "${ports[@]}"; do
        if netstat -tlnp 2>/dev/null | grep -q ":$port "; then
            print_warning "Port $port is already in use"
            available=false
        else
            print_success "Port $port is available"
        fi
    done
    
    if [ "$available" = false ]; then
        print_warning "Some ports are in use. The deployment might fail."
        read -p "Do you want to continue? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_status "Deployment cancelled by user"
            exit 0
        fi
    fi
}

# Stop existing containers
stop_existing() {
    print_status "Stopping existing containers..."
    if docker-compose ps | grep -q "Up"; then
        docker-compose down
        print_success "Existing containers stopped"
    else
        print_status "No existing containers found"
    fi
}

# Build and start services
deploy_services() {
    print_status "Building and starting services..."
    
    # Build images
    print_status "Building Docker images..."
    docker-compose build --no-cache
    
    # Start services
    print_status "Starting services..."
    docker-compose up -d
    
    print_success "Services started successfully"
}

# Wait for services to be ready
wait_for_services() {
    print_status "Waiting for services to be ready..."
    
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if docker-compose ps | grep -q "Up" && \
           curl -s http://localhost:3001/api/health > /dev/null 2>&1 && \
           curl -s http://localhost:3000/health > /dev/null 2>&1; then
            print_success "All services are ready!"
            return 0
        fi
        
        print_status "Waiting for services... (attempt $attempt/$max_attempts)"
        sleep 10
        ((attempt++))
    done
    
    print_error "Services failed to start within expected time"
    return 1
}

# Get Azure VM public IP
get_public_ip() {
    print_status "Getting Azure VM public IP..."
    
    # Try to get public IP from Azure metadata
    PUBLIC_IP=$(curl -s -H "Metadata:true" "http://169.254.169.254/metadata/instance?api-version=2021-02-01" | jq -r '.network.interface[0].ipv4.ipAddress[0].publicIpAddress' 2>/dev/null)
    
    if [ "$PUBLIC_IP" != "null" ] && [ -n "$PUBLIC_IP" ]; then
        print_success "Public IP: $PUBLIC_IP"
        return 0
    fi
    
    # Fallback: try to get IP from external service
    PUBLIC_IP=$(curl -s ifconfig.me 2>/dev/null || curl -s ipinfo.io/ip 2>/dev/null || echo "Unknown")
    print_status "Public IP (fallback): $PUBLIC_IP"
}

# Show service status
show_status() {
    print_status "Service Status:"
    docker-compose ps
    
    echo
    print_status "Service URLs:"
    if [ -n "$PUBLIC_IP" ] && [ "$PUBLIC_IP" != "Unknown" ]; then
        echo -e "  ${GREEN}Frontend:${NC} http://$PUBLIC_IP:3000"
        echo -e "  ${GREEN}Backend API:${NC} http://$PUBLIC_IP:3001"
        echo -e "  ${GREEN}MongoDB:${NC} $PUBLIC_IP:27017"
        echo -e "  ${GREEN}MongoDB Express:${NC} http://$PUBLIC_IP:8081"
    else
        echo -e "  ${GREEN}Frontend:${NC} http://localhost:3000"
        echo -e "  ${GREEN}Backend API:${NC} http://localhost:3001"
        echo -e "  ${GREEN}MongoDB:${NC} localhost:27017"
        echo -e "  ${GREEN}MongoDB Express:${NC} http://localhost:8081"
    fi
    
    echo
    print_status "Default Credentials:"
    echo -e "  ${YELLOW}MongoDB:${NC} admin/password123"
    echo -e "  ${YELLOW}MongoDB Express:${NC} admin/admin123"
    
    echo
    print_warning "⚠️  Remember to change default credentials in production!"
    
    if [ -n "$PUBLIC_IP" ] && [ "$PUBLIC_IP" != "Unknown" ]; then
        echo
        print_status "Azure VM Information:"
        echo -e "  ${BLUE}Public IP:${NC} $PUBLIC_IP"
        echo -e "  ${BLUE}VM Name:${NC} $VM_NAME"
        echo -e "  ${BLUE}VM Size:${NC} $VM_SIZE"
    fi
}

# Show Azure-specific commands
show_azure_commands() {
    echo
    print_status "Azure VM Management Commands:"
    echo -e "  ${BLUE}Stop VM:${NC} az vm stop --resource-group <rg> --name <vm-name>"
    echo -e "  ${BLUE}Start VM:${NC} az vm start --resource-group <rg> --name <vm-name>"
    echo -e "  ${BLUE}Resize VM:${NC} az vm resize --resource-group <rg> --name <vm-name> --size <new-size>"
    echo -e "  ${BLUE}Create Snapshot:${NC} az snapshot create --resource-group <rg> --name <snapshot-name> --source <disk-id>"
}

# Main deployment function
main() {
    echo "=========================================="
    echo "  Udyoga Mela Platform Docker Deployment"
    echo "  Azure VM Edition"
    echo "=========================================="
    echo
    
    # Check environment
    check_azure_vm
    check_docker
    check_docker_compose
    check_resources
    check_ports
    
    # Deploy
    stop_existing
    deploy_services
    
    # Wait for services
    if wait_for_services; then
        get_public_ip
        show_status
        show_azure_commands
        print_success "Deployment completed successfully! 🎉"
    else
        print_error "Deployment failed. Check logs with: docker-compose logs"
        exit 1
    fi
}

# Handle script arguments
case "${1:-}" in
    "stop")
        print_status "Stopping all services..."
        docker-compose down
        print_success "Services stopped"
        ;;
    "restart")
        print_status "Restarting services..."
        docker-compose restart
        print_success "Services restarted"
        ;;
    "logs")
        print_status "Showing service logs..."
        docker-compose logs -f
        ;;
    "status")
        print_status "Showing service status..."
        docker-compose ps
        ;;
    "clean")
        print_warning "This will remove all containers, images, and volumes!"
        read -p "Are you sure? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            print_status "Cleaning up..."
            docker-compose down -v
            docker system prune -a -f
            docker volume prune -f
            print_success "Cleanup completed"
        else
            print_status "Cleanup cancelled"
        fi
        ;;
    "update")
        print_status "Updating services..."
        docker-compose pull
        docker-compose up --build -d
        print_success "Services updated"
        ;;
    "help"|"-h"|"--help")
        echo "Usage: $0 [command]"
        echo ""
        echo "Commands:"
        echo "  (no args)  Deploy the platform"
        echo "  stop       Stop all services"
        echo "  restart    Restart all services"
        echo "  logs       Show service logs"
        echo "  status     Show service status"
        echo "  clean      Remove all containers, images, and volumes"
        echo "  update     Pull latest images and rebuild"
        echo "  help       Show this help message"
        ;;
    *)
        main
        ;;
esac
