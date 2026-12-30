import dotenv from 'dotenv';

dotenv.config({ quiet: true });

// Netlify sets URL to the address of the site, so CLIENT_URL is only needed locally.
const clientUrl = process.env.CLIENT_URL || process.env.URL;

const required = { MONGO_URI: process.env.MONGO_URI, JWT_SECRET: process.env.JWT_SECRET, CLIENT_URL: clientUrl };
const missing = Object.keys(required).filter((key) => !required[key]);

if (missing.length > 0) {
  throw new Error(
    `Missing environment variables: ${missing.join(', ')}. ` +
      'Locally, copy server/.env.example to server/.env and fill in the values. ' +
      'On Netlify, add them under Project configuration > Environment variables.'
  );
}

export const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI,
  dbName: process.env.DB_NAME || 'campushub', // the tests use their own database
  jwtSecret: process.env.JWT_SECRET,
  clientUrl,
  // Only npm run seed needs these two.
  adminPassword: process.env.ADMIN_PASSWORD ?? '',
  organizerPassword: process.env.ORGANIZER_PASSWORD ?? '',
};
