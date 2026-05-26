import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

console.log('Testing connection to:', MONGO_URI.replace(/:([^@]+)@/, ':****@'));

async function testConnection() {
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
      family: 4,
    });
    console.log('Successfully connected to MongoDB!');
    await mongoose.disconnect();
  } catch (error) {
    console.error('Connection failed:');
    console.error(error);
  }
}

testConnection();
