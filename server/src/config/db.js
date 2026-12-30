import mongoose from 'mongoose';
import { env } from './env.js';

let connection = null;

// Connects once and then reuses the connection. A Netlify Function stays in memory between requests,
// so only its first request has to wait. After a failure the next call tries again.
export const connectDB = () => {
  connection ??= mongoose
    .connect(env.mongoUri, {
      // dbName is fixed so data never lands in Atlas's default "test" database.
      dbName: env.dbName,
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 10, // many functions can run at once, and the free cluster allows 500 connections
    })
    .catch((error) => {
      connection = null;
      throw error;
    });
  return connection;
};
