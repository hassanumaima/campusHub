import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { generateCertificateId } from '../utils/codes.js';

const PASSWORDS = {
  admin: 'Admin@123',
  organizer: 'Organizer@123',
  student: 'Student@123',
};

const users = [
  { name: 'Ayesha Khan', email: 'admin@campushub.test', role: 'admin' },
  { name: 'Bilal Ahmed', email: 'bilal@campushub.test', role: 'organizer', society: 'Computing Society' },
  { name: 'Sara Malik', email: 'sara@campushub.test', role: 'organizer', society: 'Arts and Culture Society' },
  { name: 'Ali Raza', email: 'ali@campushub.test', role: 'student', rollNumber: 'CS-2023-001' },
  { name: 'Fatima Noor', email: 'fatima@campushub.test', role: 'student', rollNumber: 'CS-2023-002' },
  { name: 'Hamza Tariq', email: 'hamza@campushub.test', role: 'student', rollNumber: 'SE-2023-014' },
  { name: 'Zainab Iqbal', email: 'zainab@campushub.test', role: 'student', rollNumber: 'EE-2022-031' },
  { name: 'Usman Sheikh', email: 'usman@campushub.test', role: 'student', rollNumber: 'BBA-2024-008' },
];

// Dates are relative to the day the seed runs. Only the Git workshop is in the past,
// for the certificate demo. Tech Quiz Night starts in one hour, for the live attendance demo.
const daysFromNow = (days, hour) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const oneHourFromNow = () => new Date(Date.now() + 60 * 60 * 1000);

const buildEvents = (computing, arts) => [
  {
    title: 'Intro to Git and GitHub',
    description: 'A hands-on workshop covering commits, branches and pull requests for beginners.',
    category: 'Workshop',
    venue: 'Computer Lab 2',
    startsAt: daysFromNow(-7, 14),
    capacity: 30,
    organizer: computing._id,
    status: 'approved',
  },
  {
    title: 'Annual Hackathon',
    description: 'Build a working project with your team in 24 hours. Mentors and meals are provided.',
    category: 'Technical',
    venue: 'Main Auditorium',
    startsAt: daysFromNow(10, 9),
    capacity: 100,
    organizer: computing._id,
    status: 'approved',
  },
  {
    title: 'Open Mic Night',
    description: 'An evening of poetry, music and stand-up performed by students.',
    category: 'Cultural',
    venue: 'Student Center',
    startsAt: daysFromNow(14, 18),
    capacity: 3, // small on purpose, to demo limited seats
    organizer: arts._id,
    status: 'approved',
  },
  {
    title: 'Tech Quiz Night',
    description: 'Teams of two compete in quick rounds on programming, gadgets and tech history.',
    category: 'Technical',
    venue: 'Seminar Hall B',
    startsAt: oneHourFromNow(),
    capacity: 40,
    organizer: computing._id,
    status: 'approved',
  },
  {
    title: 'Careers in Artificial Intelligence',
    description: 'Industry guests talk about AI roles, useful skills and how to prepare for interviews.',
    category: 'Seminar',
    venue: 'Seminar Hall A',
    startsAt: daysFromNow(20, 11),
    capacity: 80,
    organizer: computing._id,
    status: 'pending',
  },
  {
    title: 'Calligraphy Workshop',
    description: 'Learn the basics of traditional calligraphy. All materials are included.',
    category: 'Workshop',
    venue: 'Arts Block Room 5',
    startsAt: daysFromNow(25, 15),
    capacity: 20,
    organizer: arts._id,
    status: 'pending',
  },
  {
    title: 'Late Night Campus Concert',
    description: 'A live outdoor concert on the main lawn, running past midnight.',
    category: 'Social',
    venue: 'Main Lawn',
    startsAt: daysFromNow(12, 23),
    capacity: 500,
    organizer: arts._id,
    status: 'rejected',
    rejectionReason: 'Events on the main lawn must end by 10 pm. Please choose an earlier time.',
  },
];

const seed = async () => {
  if (env.nodeEnv === 'production') {
    throw new Error('Seeding deletes existing data, so it is disabled in production.');
  }

  await connectDB();

  // Wait for the unique indexes to exist before inserting anything.
  await Promise.all([User.init(), Event.init(), Registration.init()]);

  await Promise.all([User.deleteMany(), Event.deleteMany(), Registration.deleteMany()]);

  // create() runs the password hashing hook. insertMany() would skip it.
  const [, computing, arts, ali, fatima, hamza, zainab, usman] = await User.create(
    users.map((user) => ({ ...user, password: PASSWORDS[user.role] })),
    { ordered: true }
  );

  const events = await Event.create(buildEvents(computing, arts), { ordered: true });
  const [gitWorkshop, hackathon, openMic, quizNight] = events;

  const attended = () => ({
    attended: true,
    attendedAt: gitWorkshop.startsAt,
    certificateId: generateCertificateId(),
  });
  const registrations = await Registration.create([
    { event: gitWorkshop._id, student: ali._id, ...attended() },
    { event: gitWorkshop._id, student: fatima._id, ...attended() },
    { event: gitWorkshop._id, student: hamza._id },
    { event: hackathon._id, student: ali._id },
    { event: hackathon._id, student: zainab._id },
    { event: openMic._id, student: fatima._id },
    { event: openMic._id, student: hamza._id },
    { event: quizNight._id, student: ali._id },
    { event: quizNight._id, student: fatima._id },
    { event: quizNight._id, student: zainab._id },
    { event: quizNight._id, student: usman._id },
  ]);

  // Keep each event's stored count in step with its registrations.
  for (const { event } of registrations) {
    await Event.updateOne({ _id: event }, { $inc: { registrationCount: 1 } });
  }

  console.log(`\nSeeded ${users.length} users, ${events.length} events and ${registrations.length} registrations.`);
  console.log('\nDemo login credentials:');
  console.table(
    users.map(({ role, email }) => ({ role, email, password: PASSWORDS[role] }))
  );

  // For typing in during the attendance and verification demos.
  const describe = ({ event, student, ticketCode, certificateId = '' }) => ({
    event: events.find(({ _id }) => _id.equals(event)).title,
    student: [ali, fatima, hamza, zainab, usman].find(({ _id }) => _id.equals(student)).name,
    ticketCode,
    certificateId,
  });
  console.log('\nTicket codes and certificate IDs:');
  console.table(registrations.map(describe));
};

try {
  await seed();
} catch (error) {
  console.error(`Seeding failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
