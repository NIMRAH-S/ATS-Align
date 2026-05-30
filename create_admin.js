import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './backend/models/User.js';
import dotenv from 'dotenv';
dotenv.config();

const run = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.error("MONGO_URI not found in .env");
      process.exit(1);
    }
    await mongoose.connect(process.env.MONGO_URI);
    const email = process.env.ADMIN_EMAIL || 'nimrahshahid744@gmail.com';
    const password = process.env.ADMIN_PASSWORD || 'AIresume@2026!';
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const adminUser = await User.findOneAndUpdate(
      { email },
      {
        name: 'Admin',
        email,
        password: hashedPassword,
        isEmailVerified: true,
        plan: 'pro',
        role: 'admin'
      },
      { upsert: true, new: true }
    );
    console.log('Admin user created/updated successfully with ID:', adminUser._id);
  } catch (err) {
    console.error('Error creating admin:', err);
  } finally {
    process.exit(0);
  }
};

run();
