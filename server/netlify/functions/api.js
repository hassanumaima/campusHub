// Runs the Express app as a Netlify Function. Local development uses src/server.js instead.
import serverless from 'serverless-http';
import app from '../../src/app.js';
import { connectDB } from '../../src/config/db.js';

const runApp = serverless(app, {
  // Netlify sets this header itself. The rate limiter needs the visitor's real address.
  request: (req, event) => {
    req.ip = event.headers['x-nf-client-connection-ip'] ?? req.ip;
  },
});

export const handler = async (event, context) => {
  // Lets the function reply while the database connection stays open for the next request.
  context.callbackWaitsForEmptyEventLoop = false;

  try {
    await connectDB();
  } catch (error) {
    console.error(`Could not connect to MongoDB: ${error.message}`);
    return {
      statusCode: 503,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        success: false,
        message: 'The database is not available right now. Please try again in a moment',
      }),
    };
  }

  return runApp(event, context);
};
