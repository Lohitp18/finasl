import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/udyoga-mela';

export const connectDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    // Create default admin if not exists
    await createDefaultAdmin();
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const createDefaultAdmin = async () => {
  try {
    const adminExists = await Admin.findOne({ username: 'admin' });
    if (!adminExists) {
      await Admin.create({
        username: 'admin',
        email: 'admin@udyogamela.com',
        password: 'admin123',
        fullName: 'System Administrator',
        role: 'super_admin',
        permissions: ['manage_companies', 'manage_students', 'view_stats', 'manage_admins']
      });
      console.log('✅ Default admin created: admin / admin123');
    }
  } catch (error) {
    console.error('Error creating default admin:', error);
  }
};

export default mongoose;