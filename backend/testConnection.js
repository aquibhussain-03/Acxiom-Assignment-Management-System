const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Test MongoDB Atlas connection
const testConnection = async () => {
  try {
    console.log('🔄 Testing MongoDB Atlas connection...');
    console.log('Connection String:', process.env.MONGODB_URI.replace(/:[^:]*@/, ':****@')); // Hide password

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ MongoDB Atlas Connected Successfully!');
    console.log('📍 Host:', conn.connection.host);
    console.log('📊 Database Name:', conn.connection.name);
    console.log('🔌 Connection State:', conn.connection.readyState === 1 ? 'Connected' : 'Not Connected');

    // List all collections
    const collections = await conn.connection.db.listCollections().toArray();
    console.log('📁 Collections:', collections.length > 0 ? collections.map(c => c.name).join(', ') : 'No collections yet');

    console.log('\n✨ Connection test successful! You can now start the server.\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB Atlas Connection Failed!');
    console.error('Error:', error.message);

    if (error.message.includes('authentication')) {
      console.error('\n💡 Fix: Check your username and password in the connection string');
    } else if (error.message.includes('network')) {
      console.error('\n💡 Fix: Check your internet connection and MongoDB Atlas network access settings');
    } else if (error.message.includes('ENOTFOUND')) {
      console.error('\n💡 Fix: Check your connection string format');
    }

    process.exit(1);
  }
};

// Run the test
testConnection();