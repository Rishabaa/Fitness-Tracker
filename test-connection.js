const mongoose = require('mongoose');

// Test MongoDB connection
const testConnection = async () => {
  try {
    console.log('🔄 Testing MongoDB connection...');
    
    // Try local MongoDB first
    await mongoose.connect('mongodb://localhost:27017/fitnesstracker');
    console.log('✅ Connected to local MongoDB');
    
    // Test if we can create a simple document
    const testSchema = new mongoose.Schema({
      name: String,
      timestamp: { type: Date, default: Date.now }
    });
    
    const TestModel = mongoose.model('Test', testSchema);
    
    const testDoc = new TestModel({ name: 'Connection Test' });
    await testDoc.save();
    console.log('✅ Successfully saved test document');
    
    // Clean up
    await TestModel.deleteOne({ name: 'Connection Test' });
    console.log('✅ Test document cleaned up');
    
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    
    // Try MongoDB Atlas as fallback
    try {
      console.log('🔄 Trying MongoDB Atlas...');
      await mongoose.connect('mongodb+srv://fitnessuser:fitnesspassword123@cluster0.mongodb.net/fitnesstracker?retryWrites=true&w=majority');
      console.log('✅ Connected to MongoDB Atlas');
      await mongoose.disconnect();
    } catch (atlasError) {
      console.error('❌ MongoDB Atlas connection also failed:', atlasError.message);
      console.log('\n📋 Setup Instructions:');
      console.log('1. Install MongoDB locally: https://www.mongodb.com/try/download/community');
      console.log('2. Or create a free MongoDB Atlas account: https://www.mongodb.com/atlas');
      console.log('3. Update the MONGODB_URI in backend/config.js');
    }
  }
};

testConnection();
