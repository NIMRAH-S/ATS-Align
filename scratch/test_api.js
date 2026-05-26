import axios from 'axios';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

dotenv.config({ path: '.env' });

async function testApi() {
  try {
    // 1. Generate a valid token for a fake user id
    const fakeId = new mongoose.Types.ObjectId();
    const token = jwt.sign({ id: fakeId }, process.env.JWT_SECRET || 'fallback_secret', {
      expiresIn: '30d',
    });

    console.log("Token:", token);

    // 2. Fetch /api/jobs from local server
    const res = await axios.get('http://localhost:3000/api/jobs', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    console.log("Success:", res.data);
  } catch (error) {
    if (error.response) {
      console.error("API Error:", error.response.status, error.response.data);
    } else {
      console.error("Fetch Error:", error.message);
    }
  }
}

testApi();
