const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Test the signup process step by step
const debugSignup = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect('mongodb://localhost:27017/fitnesstracker');
    console.log('✅ Connected to MongoDB');

    // Test user schema
    const userSchema = new mongoose.Schema({
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      password: { type: String, required: true },
      height: { type: Number, required: true },
      weight: { type: Number, required: true },
      createdAt: { type: Date, default: Date.now }
    });

    const User = mongoose.model('User', userSchema);

    // Test data
    const testUser = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      height: 175,
      weight: 70
    };

    console.log('🔄 Testing password hashing...');
    const hashedPassword = await bcrypt.hash(testUser.password, 10);
    console.log('✅ Password hashed successfully');

    console.log('🔄 Testing user creation...');
    const user = new User({
      name: testUser.name,
      email: testUser.email,
      password: hashedPassword,
      height: testUser.height,
      weight: testUser.weight
    });

    await user.save();
    console.log('✅ User created successfully:', user._id);

    // Clean up
    await User.deleteOne({ email: testUser.email });
    console.log('✅ Test user cleaned up');

    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.code === 11000) {
      console.log('ℹ️  Email already exists - this is expected');
    }
  }
};

debugSignup();
