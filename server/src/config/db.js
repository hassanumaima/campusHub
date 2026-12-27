import mongoose from 'mongoose';
import { env } from './env.js';

export const connectDB = async () => {
  try {
    // dbName is fixed so data never lands in Atlas's default "test" database.
    await mongoose.connect(env.mongoUri, {
      dbName: 'campushub',
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
  } catch (error) {
    console.error('\nCould not connect to MongoDB.');
    console.error(`Reason: ${error.message}\n`);
    console.error('Check that:');
    console.error('  1. MONGO_URI in server/.env is correct (username, password, cluster address)');
    console.error('  2. Your IP address is allowed in Atlas under Network Access');
    console.error('  3. You are connected to the internet\n');
    process.exit(1);
  }
};
