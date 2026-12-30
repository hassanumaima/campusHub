// Starts the API for local development. On Netlify, netlify/functions/api.js is used instead.
import mongoose from 'mongoose';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';

try {
  await connectDB();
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

app.listen(env.port, (error) => {
  if (error) {
    console.error(`Could not start the server: ${error.message}`);
    process.exit(1);
  }
  console.log(`Server running at http://localhost:${env.port}`);
});
