// Shared by all tests. They run the real app on the same Atlas cluster, but never on the real database.
// Each test file has its own database, such as campushub_test_auth, so the files can run at the same time.
import path from 'node:path';

const DB_NAME = `campushub_test_${path.basename(process.argv[1], '.test.js')}`;
process.env.DB_NAME = DB_NAME; // must be set before env.js is loaded
process.env.NODE_ENV = 'test';

const mongoose = (await import('mongoose')).default;
const { default: app } = await import('../src/app.js');
const { connectDB } = await import('../src/config/db.js');
const { User } = await import('../src/models/User.js');
const { Society } = await import('../src/models/Society.js');
const { Event } = await import('../src/models/Event.js');
const { Registration } = await import('../src/models/Registration.js');
const { WaitlistEntry } = await import('../src/models/WaitlistEntry.js');
const { RateLimit } = await import('../src/models/RateLimit.js');

export { app, mongoose, User, Society, Event, Registration, WaitlistEntry, RateLimit };

export const PASSWORD = 'Testing@123';
export const HOUR = 60 * 60 * 1000;
export const hoursFromNow = (hours) => new Date(Date.now() + hours * HOUR);

let server;

// Starts the app on a free port with an empty database. Call it in before().
export const start = async () => {
  await connectDB();
  if (mongoose.connection.name !== DB_NAME) throw new Error('Tests need their own database');

  const models = Object.values(mongoose.models);
  await Promise.all(models.map((model) => model.init())); // wait for the unique indexes
  await Promise.all(models.map((model) => model.deleteMany()));

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
};

// Call it in after(). Removes the test database and lets the process end.
export const stop = async () => {
  server.closeAllConnections();
  server.close();
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
};

// Sends a request as this user (undefined is a visitor) and returns the status and the reply.
export const request = async (method, path, { as, body } = {}) => {
  const res = await fetch(`http://localhost:${server.address().port}/api${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(as && { cookie: as.cookie }) },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  const isJson = res.headers.get('content-type')?.includes('json');
  return { status: res.status, headers: res.headers, text, body: isJson ? JSON.parse(text) : null };
};

let counter = 0;

export const createSociety = (name = `Society ${(counter += 1)}`) =>
  Society.create({ name, description: 'A society for tests', category: 'Technology' });

// Creates a user and logs in, so the tests also use the real login.
export const createUser = async (role, fields = {}) => {
  counter += 1;
  const user = await User.create({
    name: `${role} number ${counter}`,
    email: `${role}${counter}@example.test`,
    password: PASSWORD,
    role,
    ...(role === 'student' && { rollNumber: `CS-${counter}` }),
    ...(role === 'organizer' && !fields.society && { society: (await createSociety())._id }),
    ...fields,
  });
  const res = await request('POST', '/auth/login', { body: { email: user.email, password: PASSWORD } });
  const { _id, name, email, society } = user;
  const cookie = res.headers.get('set-cookie').split(';')[0];
  return { _id, id: String(_id), name, email, society, cookie };
};

export const createStudents = (count) =>
  Promise.all(Array.from({ length: count }, () => createUser('student')));

// Saves an event directly, so it can be approved or in the past right away.
export const createEvent = (organizer, fields = {}) =>
  Event.create({
    title: 'Test Event',
    description: 'An event for tests',
    category: 'Technical',
    venue: 'Lab 1',
    startsAt: hoursFromNow(48),
    capacity: 10,
    status: 'approved',
    organizer: organizer._id,
    society: organizer.society,
    ...fields,
  });

// The body an organizer sends to create or edit an event.
export const eventBody = (fields = {}) => ({
  title: 'Robotics Workshop',
  description: 'Build a small robot',
  category: 'Workshop',
  venue: 'Lab 2',
  startsAt: hoursFromNow(72).toISOString(),
  capacity: 20,
  ...fields,
});
