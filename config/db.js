// import mongoose from 'mongoose';

// export const connectDB = async () => {
//   try {
//     if (!process.env.MONGO_URI) {
//       console.warn("MongoDB connection WARNING: MONGO_URI is missing. Set it in your Secrets to use database.");
//       return;
//     }
//     const conn = await mongoose.connect(process.env.MONGO_URI, {
//       serverSelectionTimeoutMS: 15000,
//       connectTimeoutMS: 15000,
//       family: 4,
//     });
//     console.log(`MongoDB Connected: ${conn.connection.host}`);
//   } catch (error) {
//     console.error(`Error: ${error.message}`);
//     // Don't exit process in this environment so the app preview can still load and show the error to user.
//   }
// };




import mongoose from 'mongoose';

// Cache the connection across serverless function invocations (warm starts)
let cached = global._mongooseConnection;
if (!cached) {
  cached = global._mongooseConnection = { conn: null, promise: null };
}

export const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.warn('MongoDB WARNING: MONGO_URI is missing.');
    return;
  }

  // If already connected, reuse it (critical for serverless warm invocations)
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  // If a connection is in progress, wait for it
  if (!cached.promise) {
    const opts = {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 30000,
      family: 4,
      // CRITICAL for serverless: don't buffer commands while disconnected
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(process.env.MONGO_URI, opts)
      .then((mongooseInstance) => {
        console.log(`MongoDB Connected: ${mongooseInstance.connection.host}`);
        return mongooseInstance;
      })
      .catch((err) => {
        cached.promise = null; // Reset so next request retries
        console.error('MongoDB connection error:', err.message);
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
};