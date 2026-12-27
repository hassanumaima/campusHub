import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';

await connectDB();

app.listen(env.port, (error) => {
  if (error) {
    console.error(`Could not start the server: ${error.message}`);
    process.exit(1);
  }
  console.log(`Server running at http://localhost:${env.port}`);
});
