import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/udyoga-mela';

async function fixIndexes() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get the companies collection
    const db = mongoose.connection.db;
    const companiesCollection = db.collection('companies');

    // List all indexes
    console.log('📋 Current indexes on companies collection:');
    const indexes = await companiesCollection.indexes();
    indexes.forEach(index => {
      console.log(`- ${index.name}: ${JSON.stringify(index.key)}`);
    });

    // Check if there's a problematic email index
    const emailIndex = indexes.find(index => 
      index.key && index.key.email === 1
    );

    if (emailIndex) {
      console.log('🚨 Found problematic email index:', emailIndex.name);
      
      // Drop the email index
      await companiesCollection.dropIndex(emailIndex.name);
      console.log('✅ Dropped email index');
    } else {
      console.log('✅ No problematic email index found');
    }

    // Create proper indexes
    await companiesCollection.createIndex({ contactEmail: 1 });
    console.log('✅ Created contactEmail index');

    await companiesCollection.createIndex({ status: 1, createdAt: -1 });
    console.log('✅ Created status + createdAt index');

    console.log('🎉 Database indexes fixed successfully!');
  } catch (error) {
    console.error('❌ Error fixing indexes:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

fixIndexes();
