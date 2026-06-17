const mongoose = require('mongoose');

// Test MongoDB Atlas connection
const testAtlasConnection = async () => {
  try {
    console.log('🔄 Testing MongoDB Atlas connection...');
    
    const atlasUri = 'mongodb+srv://rithika:rithika@cluster0.0fr7xyd.mongodb.net/fitnesstracker?retryWrites=true&w=majority&appName=Cluster0';
    
    await mongoose.connect(atlasUri);
    console.log('✅ Connected to MongoDB Atlas successfully!');
    
    // Test if we can create a simple document
    const testSchema = new mongoose.Schema({
      name: String,
      timestamp: { type: Date, default: Date.now }
    });
    
    const TestModel = mongoose.model('Test', testSchema);
    
    const testDoc = new TestModel({ name: 'Atlas Connection Test' });
    await testDoc.save();
    console.log('✅ Successfully saved test document to Atlas');
    
    // Clean up
    await TestModel.deleteOne({ name: 'Atlas Connection Test' });
    console.log('✅ Test document cleaned up');
    
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB Atlas');
    
  } catch (error) {
    console.error('❌ MongoDB Atlas connection failed:', error.message);
  }
};

testAtlasConnection();
