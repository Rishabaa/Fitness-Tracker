const mongoose = require('mongoose');

async function connectMongo(uri) {
    if (!uri) throw new Error('Missing MONGODB_URI');
    if (mongoose.connection.readyState === 1) return;
    await mongoose.connect(uri, { dbName: process.env.MONGODB_DB || undefined });
    console.log('MongoDB connected');
}

module.exports = { connectMongo };


