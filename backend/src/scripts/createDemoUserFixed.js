const mongoose = require('mongoose');
require('dotenv').config();

// Import the User model
const User = require('../models/User');

async function createDemoUserFixed() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/portfolio-3d');
    console.log('Connected to MongoDB');

    // Remove existing admin user
    await User.deleteOne({ email: 'admin@example.com' });
    console.log('Removed existing admin user');

    // Create new admin user (password will be hashed by pre-save hook)
    const adminUser = new User({
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123', // This will be hashed by the pre-save hook
      role: 'admin',
      isActive: true
    });

    await adminUser.save();
    console.log('Demo admin user created successfully!');
    console.log('Email: admin@example.com');
    console.log('Password: admin123');
    
  } catch (error) {
    console.error('Error creating demo user:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

createDemoUserFixed();
