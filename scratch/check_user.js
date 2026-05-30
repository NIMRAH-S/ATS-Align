import mongoose from 'mongoose';
import User from '../backend/models/User.js';
import dotenv from 'dotenv';
dotenv.config();

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = 'nimrahshahid744@gmail.com';
    const user = await User.findOne({ email });
    if (user) {
      console.log('User found:');
      console.log('ID:', user._id);
      console.log('Email:', user.email);
      console.log('isEmailVerified:', user.isEmailVerified);
      console.log('Has password:', !!user.password);
      console.log('Plan:', user.plan);
    } else {
      console.log('User NOT found');
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    process.exit(0);
  }
};

run();
