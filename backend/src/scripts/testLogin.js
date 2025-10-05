const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import the User model
const User = require('../models/User');

async function testLogin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/portfolio-3d');
    console.log('Connected to MongoDB');

    // Find the admin user
    const user = await User.findOne({ email: 'admin@example.com' });
    if (!user) {
      console.log('Admin user not found');
      return;
    }

    console.log('Admin user found:');
    console.log('Email:', user.email);
    console.log('Username:', user.username);
    console.log('Role:', user.role);
    console.log('Is Active:', user.isActive);
    console.log('Password hash:', user.password);

    // Test password comparison
    const testPassword = 'admin123';
    console.log('\nTesting password comparison...');
    console.log('Test password:', testPassword);
    
    const isMatch = await user.comparePassword(testPassword);
    console.log('Password match:', isMatch);

    // Also test with bcrypt directly
    const directMatch = await bcrypt.compare(testPassword, user.password);
    console.log('Direct bcrypt match:', directMatch);
    
  } catch (error) {
    console.error('Error testing login:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

testLogin();
