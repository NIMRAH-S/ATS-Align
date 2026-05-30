import mongoose from 'mongoose';
import dotenv from 'dotenv';
import JobApplication from '../backend/models/JobApplication.js';
import Resume from '../backend/models/Resume.js';
import User from '../backend/models/User.js';

dotenv.config({ path: '.env' });

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to DB");

    // Let's just fetch all jobs to see if we get a schema error
    const jobs = await JobApplication.find({}).populate('resumeId', 'title updatedAt').limit(5);
    console.log("Jobs fetched successfully:", jobs.length);
  } catch (err) {
    console.error("Error fetching jobs:", err);
  } finally {
    mongoose.disconnect();
  }
}

run();
