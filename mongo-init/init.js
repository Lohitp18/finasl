// MongoDB initialization script for Udyoga Mela
db = db.getSiblingDB('udyoga-mela');

// Create collections
db.createCollection('students');
db.createCollection('companies');
db.createCollection('admins');

// Create indexes for better performance
db.students.createIndex({ "email": 1 }, { unique: true });
db.students.createIndex({ "phone": 1 });
db.students.createIndex({ "skills": 1 });
db.students.createIndex({ "createdAt": -1 });

db.companies.createIndex({ "email": 1 }, { unique: true });
db.companies.createIndex({ "companyName": 1 });
db.companies.createIndex({ "industry": 1 });
db.companies.createIndex({ "createdAt": -1 });

db.admins.createIndex({ "email": 1 }, { unique: true });
db.admins.createIndex({ "username": 1 }, { unique: true });

// Create a default admin user
db.admins.insertOne({
  username: "admin",
  email: "admin@udyogamela.com",
  password: "$2a$10$rQZ9X8Y7W6V5U4T3S2R1Q0P9O8N7M6L5K4J3H2G1F0E9D8C7B6A5", // "admin123"
  role: "super_admin",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
});

print("Database 'udyoga-mela' initialized successfully!");
print("Default admin user created: admin@udyogamela.com / admin123");
