# Udyoga Mela 2025 - Backend API

A secure and scalable backend API for the Udyoga Mela job portal platform.

## 🚀 Features

- **Secure Authentication**: JWT-based admin authentication system
- **Role-Based Access Control**: Super admin, admin, and moderator roles
- **Company Management**: Approve/reject company registrations
- **Student Management**: View and manage student registrations
- **Statistics Dashboard**: Real-time platform statistics
- **File Upload Support**: Resume and document uploads
- **MongoDB Integration**: Robust data persistence
- **Security Features**: Helmet, CORS, rate limiting

## 🛠️ Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn package manager

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   # Copy the example config file
   cp config.env.example config.env
   
   # Edit config.env with your values
   nano config.env
   ```

4. **Database Setup**
   ```bash
   # Start MongoDB (if not running)
   mongod
   
   # Or use MongoDB Atlas connection string
   ```

## ⚙️ Configuration

### Environment Variables (`config.env`)

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/udyoga-mela

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# File Upload Configuration
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

### Important Security Notes

- **Change JWT_SECRET** in production
- **Use strong passwords** for admin accounts
- **Enable HTTPS** in production
- **Set proper CORS origins** for production

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

### Health Check
```bash
curl http://localhost:5000/api/health
```

## 🔐 Admin Authentication

### Default Admin Account
- **Username**: `admin`
- **Password**: `admin123`
- **Role**: `super_admin`

### Creating New Admin Accounts
```bash
# Login as super admin first, then use the API
POST /api/admin/create
{
  "username": "newadmin",
  "email": "newadmin@example.com",
  "password": "securepassword",
  "fullName": "New Administrator",
  "role": "admin",
  "permissions": ["manage_companies", "view_stats"]
}
```

## 📊 API Endpoints

### Authentication
- `POST /api/admin/login` - Admin login
- `GET /api/admin/profile` - Get admin profile

### Dashboard
- `GET /api/admin/dashboard` - Get dashboard statistics
- `PUT /api/admin/company/:id/approve` - Approve company
- `PUT /api/admin/company/:id/reject` - Reject company

### Companies
- `GET /api/companies` - Get all companies
- `GET /api/companies/approved` - Get approved companies
- `POST /api/companies/signup` - Company registration

### Students
- `GET /api/students` - Get all students
- `POST /api/students/register` - Student registration

## 🗄️ Database Schema

### Admin Collection
```javascript
{
  username: String (unique, required),
  email: String (unique, required),
  password: String (hashed, required),
  fullName: String (required),
  role: String (enum: ['super_admin', 'admin', 'moderator']),
  isActive: Boolean (default: true),
  lastLogin: Date,
  permissions: [String],
  createdAt: Date,
  updatedAt: Date
}
```

### Company Collection
```javascript
{
  companyName: String (required),
  companySector: String (required),
  contactPerson: String (required),
  contactEmail: String (required),
  status: String (enum: ['pending', 'approved', 'rejected']),
  jobRole: String,
  vacancies: Number,
  eligibility: String,
  salary: String,
  description: String,
  executives: [String],
  createdAt: Date,
  updatedAt: Date
}
```

### Student Collection
```javascript
{
  fullName: String (required),
  email: String (unique, required),
  mobile: String (required),
  state: String (required),
  district: String (required),
  highestQualification: String (required),
  college: String (required),
  university: String (required),
  academicRecords: [Object],
  experiences: [Object],
  resumeUrl: String,
  companySelected: ObjectId (ref: Company),
  createdAt: Date,
  updatedAt: Date
}
```

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Role-Based Access**: Different permission levels
- **Input Validation**: Request data validation
- **CORS Protection**: Configurable cross-origin requests
- **Helmet Security**: HTTP security headers
- **Rate Limiting**: API request throttling

## 🚀 Production Deployment

### 1. Environment Setup
```bash
# Set production environment
export NODE_ENV=production

# Use production MongoDB
export MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/udyoga-mela

# Set strong JWT secret
export JWT_SECRET=your-very-strong-secret-key-here

# Set production CORS origin
export CORS_ORIGIN=https://yourdomain.com
```

### 2. Process Management
```bash
# Install PM2 globally
npm install -g pm2

# Start application with PM2
pm2 start server.js --name "udyoga-mela-api"

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup
```

### 3. Nginx Configuration (Optional)
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 4. SSL Certificate (Recommended)
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com
```

## 📝 Testing

### Manual Testing
```bash
# Test admin login
curl -X POST http://localhost:5000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Test protected endpoint
curl -X GET http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### API Testing Tools
- **Postman**: API testing and documentation
- **Insomnia**: REST API client
- **curl**: Command-line testing

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   ```bash
   # Check MongoDB status
   sudo systemctl status mongod
   
   # Start MongoDB if stopped
   sudo systemctl start mongod
   ```

2. **Port Already in Use**
   ```bash
   # Find process using port 5000
   lsof -i :5000
   
   # Kill process
   kill -9 PID
   ```

3. **JWT Token Expired**
   ```bash
   # Check token expiration
   # Re-login to get new token
   ```

4. **CORS Issues**
   ```bash
   # Check CORS_ORIGIN in config.env
   # Ensure frontend URL is correct
   ```

## 📚 Dependencies

### Core Dependencies
- **express**: Web framework
- **mongoose**: MongoDB ODM
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **cors**: Cross-origin resource sharing
- **helmet**: Security headers
- **morgan**: HTTP request logger

### Development Dependencies
- **nodemon**: Auto-restart on file changes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the troubleshooting section

## 🔄 Updates and Maintenance

### Regular Maintenance Tasks
- Update dependencies monthly
- Monitor MongoDB performance
- Check security advisories
- Backup database regularly
- Monitor application logs

### Performance Optimization
- Enable MongoDB indexing
- Implement caching strategies
- Optimize database queries
- Monitor API response times
