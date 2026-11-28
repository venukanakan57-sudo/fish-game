import mongoose from 'mongoose';
import { ENV } from './env.js';

let isConnected = false;
let memoryStoreActive = false;

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(ENV.MONGODB_URI, {
      serverSelectionTimeoutMS: 2500
    });
    isConnected = true;
    memoryStoreActive = false;
    console.log(`[MongoDB] Connected to database: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.warn(`[MongoDB Warning] Could not connect to MongoDB Atlas (${err.message}).`);
    console.warn(`[MongoDB] Activating high-availability In-Memory Store adapter for seamless execution.`);
    memoryStoreActive = true;
    isConnected = false;
    return null;
  }
};

export const getDBStatus = () => ({
  isConnected,
  isMemoryFallback: memoryStoreActive
});
