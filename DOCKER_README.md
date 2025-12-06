# Docker Deployment Guide for Udyoga Mela Platform on Azure VM

This guide explains how to deploy the Udyoga Mela platform using Docker and Docker Compose on an Azure Virtual Machine.

## Prerequisites

- Azure VM with Ubuntu 20.04 LTS or later
- Docker and Docker Compose installed
- At least 4GB of available RAM
- Ports 3000, 3001, 27017, and 8081 available
- Azure Network Security Group configured to allow these ports

## Azure VM Setup

### 1. Create Azure VM
```bash
# Using Azure CLI
az vm create \
  --resource-group your-resource-group \
  --name udyoga-mela-vm \
  --image Ubuntu2204 \
  --size Standard_B2s \
  --admin-username azureuser \
  --generate-ssh-keys
```

### 2. Configure Network Security Group
```bash
# Allow HTTP, HTTPS, and custom ports
az network nsg rule create \
  --resource-group your-resource-group \
  --nsg-name udyoga-mela-vmNSG \
  --name allow-web \
  --protocol tcp \
  --priority 1001 \
  --destination-port-range 80 443 3000 3001 27017 8081
```

### 3. Install Docker on Azure VM
```bash
# SSH into your VM
ssh azureuser@your-vm-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add user to docker group
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Logout and login again for group changes to take effect
exit
```

## Quick Start

### 1. Clone and Deploy
```bash
# SSH into your Azure VM
ssh azureuser@your-vm-ip

# Clone your project (or upload files)
git clone <your-repo-url>
cd udyoga-mela

# Build and start all services
docker-compose up --build -d
```

### 2. Access the Application

- **Frontend**: http://your-vm-public-ip:3000
- **Backend API**: http://your-vm-public-ip:3001
- **MongoDB**: your-vm-public-ip:27017
- **MongoDB Express**: http://your-vm-public-ip:8081 (admin/admin123)

## Service Details

### Frontend (React + Vite)
- **Port**: 3000 (mapped from container port 80)
- **Container**: udyoga-mela-frontend
- **Features**: 
  - Built with multi-stage Docker build
  - Served by Nginx with optimized configuration
  - API proxy to backend
  - Static file caching
  - Rate limiting

### Backend (Node.js + Express)
- **Port**: 3001
- **Container**: udyoga-mela-backend
- **Features**:
  - Node.js 18 base
  - Health checks
  - Volume mounting for uploads
  - Environment-based configuration

### MongoDB
- **Port**: 27017
- **Container**: udyoga-mela-mongodb
- **Features**:
  - MongoDB 7.0
  - Authentication enabled
  - Persistent data storage
  - Health checks
  - Initialization scripts

### MongoDB Express (Optional)
- **Port**: 8081
- **Container**: udyoga-mela-mongo-express
- **Features**:
  - Web-based MongoDB administration
  - Credentials: admin/admin123

## Environment Variables

### Backend Environment
The backend uses the following environment variables (configured in docker-compose.yml):

```env
NODE_ENV=production
MONGODB_URI=mongodb://admin:password123@mongodb:27017/udyoga-mela?authSource=admin
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h
PORT=3001
CORS_ORIGIN=http://localhost:3000
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

### MongoDB Environment
```env
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=password123
MONGO_INITDB_DATABASE=udyoga-mela
```

## Azure-Specific Commands

### View Running Services
```bash
docker-compose ps
```

### View Logs
```bash
# All services
docker-compose logs

# Specific service
docker-compose logs backend
docker-compose logs frontend
docker-compose logs mongodb

# Follow logs in real-time
docker-compose logs -f backend
```

### Stop Services
```bash
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: This will delete all data)
docker-compose down -v
```

### Restart Services
```bash
# Restart all services
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### Update Services
```bash
# Pull latest images and rebuild
docker-compose pull
docker-compose up --build -d
```

## Azure VM Management

### 1. Start/Stop VM
```bash
# Stop VM to save costs
az vm stop --resource-group your-resource-group --name udyoga-mela-vm

# Start VM
az vm start --resource-group your-resource-group --name udyoga-mela-vm
```

### 2. Backup Strategy
```bash
# Create snapshot of VM disk
az snapshot create \
  --resource-group your-resource-group \
  --name udyoga-mela-backup-$(date +%Y%m%d) \
  --source /subscriptions/your-subscription-id/resourceGroups/your-resource-group/providers/Microsoft.Compute/disks/udyoga-mela-vm_OsDisk_1_1234567890abcdef
```

### 3. Scale VM
```bash
# Resize VM for better performance
az vm resize \
  --resource-group your-resource-group \
  --name udyoga-mela-vm \
  --size Standard_B4ms
```

## Development Workflow

### 1. Make Code Changes
Edit your source code locally or on the VM.

### 2. Rebuild and Restart
```bash
# Rebuild specific service
docker-compose build backend
docker-compose up -d backend

# Or rebuild all
docker-compose up --build -d
```

### 3. View Changes
Changes are reflected immediately after rebuilding and restarting the service.

## Troubleshooting

### Common Issues

#### 1. Port Already in Use
```bash
# Check what's using the port
sudo netstat -tlnp | grep :3000
sudo netstat -tlnp | grep :3001

# Kill the process or change ports in docker-compose.yml
```

#### 2. MongoDB Connection Issues
```bash
# Check MongoDB container status
docker-compose logs mongodb

# Restart MongoDB
docker-compose restart mongodb
```

#### 3. Frontend Not Loading
```bash
# Check frontend container
docker-compose logs frontend

# Check nginx configuration
docker exec -it udyoga-mela-frontend nginx -t
```

#### 4. Backend API Errors
```bash
# Check backend logs
docker-compose logs backend

# Check backend health
curl http://localhost:3001/api/health
```

#### 5. Azure Network Issues
```bash
# Check if ports are accessible from outside
telnet your-vm-public-ip 3000
telnet your-vm-public-ip 3001

# Check Azure NSG rules
az network nsg rule list --resource-group your-resource-group --nsg-name udyoga-mela-vmNSG
```

### Reset Everything
```bash
# Stop all services and remove everything
docker-compose down -v
docker system prune -a
docker volume prune

# Start fresh
docker-compose up --build -d
```

## Production Considerations for Azure

### 1. Security
- Change default passwords in docker-compose.yml
- Use Azure Key Vault for sensitive data
- Enable Azure Security Center
- Restrict network access with NSG rules
- Use Azure Application Gateway for SSL termination

### 2. Performance
- Use Azure Premium SSD for better I/O performance
- Implement Azure Monitor for container insights
- Use Azure CDN for static assets
- Consider Azure Container Instances for scaling

### 3. Backup and Recovery
- Enable Azure Backup for VM
- Use Azure Site Recovery for disaster recovery
- Regular database backups to Azure Blob Storage
- Document recovery procedures

### 4. Monitoring
```bash
# Install Azure CLI monitoring extensions
az extension add --name azure-cli-ml

# View VM metrics
az monitor metrics list \
  --resource your-vm-resource-id \
  --metric "Percentage CPU" \
  --interval PT1M
```

### 5. Cost Optimization
- Use Azure Reserved Instances for long-term deployments
- Monitor and optimize VM size based on usage
- Use Azure Spot Instances for development/testing
- Enable auto-shutdown for non-production VMs

## File Structure

```
project/
├── docker-compose.yml          # Main orchestration file
├── Dockerfile                  # Frontend Dockerfile
├── nginx.conf                  # Nginx configuration
├── mongo-init/                 # MongoDB initialization scripts
│   └── init.js
├── backend/
│   ├── Dockerfile             # Backend Dockerfile
│   ├── .dockerignore          # Backend ignore file
│   └── config.env.production  # Production environment
├── .dockerignore               # Frontend ignore file
└── DOCKER_README.md           # This file
```

## Azure Resource Naming Convention

Use consistent naming for Azure resources:
- **Resource Group**: `udyoga-mela-rg`
- **VM**: `udyoga-mela-vm`
- **Network Security Group**: `udyoga-mela-nsg`
- **Virtual Network**: `udyoga-mela-vnet`
- **Public IP**: `udyoga-mela-pip`

## Support

For issues related to Docker deployment on Azure:
1. Check the troubleshooting section above
2. Review container logs using `docker-compose logs`
3. Check Azure VM diagnostics and boot logs
4. Verify Azure Network Security Group configuration
5. Ensure all prerequisites are met

## Default Credentials

- **MongoDB**: admin/password123
- **MongoDB Express**: admin/admin123
- **Backend API**: No authentication required for health check

**⚠️ IMPORTANT**: Change these default credentials before deploying to production!

## Cost Estimation

Estimated monthly costs for Azure VM (Standard_B2s):
- **Compute**: ~$30-40/month
- **Storage**: ~$5-10/month (Premium SSD)
- **Network**: ~$5-10/month
- **Total**: ~$40-60/month

*Prices may vary by region and time. Use Azure Pricing Calculator for accurate estimates.*
