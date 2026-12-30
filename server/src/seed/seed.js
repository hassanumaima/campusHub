import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { Society } from '../models/Society.js';
import { WaitlistEntry } from '../models/WaitlistEntry.js';
import { generateCertificateId } from '../utils/codes.js';
import { feedback } from './feedback.js';
import { societies } from './societies.js';

// The live site uses the same data, so these two are secret. Only the student password is public.
const PASSWORDS = {
  admin: env.adminPassword,
  organizer: env.organizerPassword,
  student: 'Student@123',
};

// The accounts used in the demo. society is a name here, and seed() replaces it with the society's id.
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

// More people, so that the lists and charts look like a real university.
const moreUsers = [
  { name: 'Danish Qureshi', email: 'danish@campushub.test', role: 'organizer', society: 'Sports Society' },
  { name: 'Hina Saeed', email: 'hina@campushub.test', role: 'organizer', society: 'Debating Society' },
  {
    name: 'Omar Farooq',
    email: 'omar@campushub.test',
    role: 'organizer',
    society: 'Community Service Society',
  },
  ...[
    ['Maryam Siddiqui', 'CS-2022-017'],
    ['Ahmed Hassan', 'CS-2022-024'],
    ['Hira Javed', 'SE-2022-009'],
    ['Bilawal Shah', 'EE-2023-012'],
    ['Noor Fatima', 'BBA-2023-031'],
    ['Saad Mehmood', 'ME-2022-005'],
    ['Areeba Khalid', 'CS-2024-042'],
    ['Talha Anwar', 'SE-2024-018'],
    ['Mahnoor Aslam', 'ENG-2023-007'],
    ['Hassan Rizvi', 'CS-2023-036'],
    ['Laiba Yousaf', 'PSY-2022-011'],
    ['Daniyal Akhtar', 'EE-2024-020'],
    ['Sana Mirza', 'BBA-2022-014'],
    ['Faizan Ali', 'ME-2023-023'],
    ['Iqra Nadeem', 'SE-2023-029'],
    ['Shahzaib Butt', 'CS-2024-051'],
    ['Amna Rashid', 'ENG-2024-003'],
    ['Junaid Baig', 'BBA-2024-019'],
    ['Rabia Zafar', 'PSY-2023-008'],
    ['Haris Nawaz', 'EE-2022-027'],
  ].map(([name, rollNumber]) => ({
    name,
    email: `${name.toLowerCase().replace(' ', '.')}@campushub.test`,
    role: 'student',
    rollNumber,
  })),
];

// Dates are relative to the day the seed runs. The Git workshop is for the certificate demo. Tech Quiz Night starts in one hour, for the live attendance demo.
const daysFromNow = (days, hour) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(hour - 5, 0, 0, 0); // Pakistan is 5 hours ahead of UTC
  return date;
};

const oneHourFromNow = () => new Date(Date.now() + 60 * 60 * 1000);

// The four demo events come first. seed() relies on their order.
const buildEvents = (computing, arts, sports, debating, community) => [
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
  {
    title: 'Freshers Welcome Evening',
    description: 'Food, games and a chance for new students to meet every society on campus.',
    category: 'Social',
    venue: 'University Cafeteria',
    startsAt: daysFromNow(-26, 17),
    capacity: 30,
    organizer: arts._id,
    status: 'approved',
  },
  {
    title: 'Writing Your First Research Paper',
    description: 'How to choose a topic, read papers quickly and structure a paper for a student conference.',
    category: 'Seminar',
    venue: 'Library Conference Room',
    startsAt: daysFromNow(-18, 11),
    capacity: 40,
    organizer: computing._id,
    status: 'approved',
  },
  {
    title: 'Inter-Department Futsal Cup',
    description: 'Six department teams play a one-day knockout tournament. Bring your student card.',
    category: 'Sports',
    venue: 'Sports Complex',
    startsAt: daysFromNow(-11, 15),
    capacity: 24,
    organizer: sports._id,
    status: 'approved',
  },
  {
    title: 'Badminton Doubles Championship',
    description: 'Mixed doubles for beginners and regular players. Rackets are available at the venue.',
    category: 'Sports',
    venue: 'Indoor Sports Hall',
    startsAt: daysFromNow(6, 16),
    capacity: 8,
    organizer: sports._id,
    status: 'approved',
  },
  {
    title: 'Women in Technology Panel',
    description: 'Four engineers talk about their careers, followed by questions and mentoring sign-ups.',
    category: 'Seminar',
    venue: 'Seminar Hall A',
    startsAt: daysFromNow(8, 14),
    capacity: 50,
    organizer: computing._id,
    status: 'approved',
  },
  {
    title: 'UI Design with Figma',
    description: 'Design a mobile app screen from start to finish. Bring a laptop with a free Figma account.',
    category: 'Workshop',
    venue: 'Computer Lab 1',
    startsAt: daysFromNow(9, 14),
    capacity: 16,
    organizer: computing._id,
    status: 'approved',
  },
  {
    title: 'Charity Bake Sale',
    description: 'Student bakers raise money for the university scholarship fund. Register to run a stall.',
    category: 'Social',
    venue: 'Student Center',
    startsAt: daysFromNow(11, 12),
    capacity: 40,
    organizer: arts._id,
    status: 'approved',
  },
  {
    title: 'Qawwali Night',
    description: 'An evening of live qawwali by a guest ensemble and the university music club.',
    category: 'Cultural',
    venue: 'Main Auditorium',
    startsAt: daysFromNow(17, 19),
    capacity: 60,
    organizer: arts._id,
    status: 'approved',
  },
  {
    title: 'Old City Photography Walk',
    description: 'A guided walk through the old city with tips on light, framing and street portraits.',
    category: 'Cultural',
    venue: 'Main Gate',
    startsAt: daysFromNow(21, 8),
    capacity: 15,
    organizer: arts._id,
    status: 'approved',
  },
  {
    title: 'Competitive Programming Bootcamp',
    description: 'Three evenings of problem solving to prepare teams for the national programming contest.',
    category: 'Technical',
    venue: 'Computer Lab 2',
    startsAt: daysFromNow(28, 17),
    capacity: 45,
    organizer: computing._id,
    status: 'pending',
  },
  {
    title: 'Public Speaking Bootcamp',
    description: 'Short exercises to help you plan a speech, control your nerves and speak without notes.',
    category: 'Workshop',
    venue: 'Seminar Hall B',
    startsAt: daysFromNow(-14, 15),
    capacity: 25,
    organizer: debating._id,
    status: 'approved',
  },
  {
    title: 'Parliamentary Debate Trials',
    description: 'Try out for the university debating team. Topics are announced 15 minutes before each round.',
    category: 'Seminar',
    venue: 'Moot Court Room',
    startsAt: daysFromNow(13, 15),
    capacity: 24,
    organizer: debating._id,
    status: 'approved',
  },
  {
    title: 'Tree Plantation Day',
    description: 'Help us plant native saplings along the university road. Tools and refreshments are provided.',
    category: 'Social',
    venue: 'Main Gate',
    startsAt: daysFromNow(-9, 8),
    capacity: 40,
    organizer: community._id,
    status: 'approved',
  },
  {
    title: 'Blood Donation Drive',
    description: 'Donate blood with the help of a visiting hospital team. Every donation can help three patients.',
    category: 'Social',
    venue: 'Health Center',
    startsAt: daysFromNow(7, 10),
    capacity: 60,
    organizer: community._id,
    status: 'approved',
  },
];

const seed = async () => {
  if (env.nodeEnv === 'production') {
    throw new Error('Seeding deletes existing data, so it is disabled in production.');
  }
  // Checked before anything is deleted.
  if (env.adminPassword.length < 8 || env.organizerPassword.length < 8) {
    throw new Error('Set ADMIN_PASSWORD and ORGANIZER_PASSWORD in server/.env, each at least 8 characters.');
  }

  await connectDB();

  // Wait for the unique indexes to exist before inserting anything.
  const models = [User, Society, Event, Registration, WaitlistEntry];
  await Promise.all(models.map((model) => model.init()));
  await Promise.all(models.map((model) => model.deleteMany()));

  const savedSocieties = await Society.create(societies, { ordered: true });
  const findSociety = (name) => savedSocieties.find((society) => society.name === name)?._id;

  // create() runs the password hashing hook. insertMany() would skip it.
  const createUsers = (list) =>
    User.create(
      list.map((user) => ({
        ...user,
        society: findSociety(user.society),
        password: PASSWORDS[user.role],
      })),
      { ordered: true }
    );
  // One after the other, so that the demo accounts are the newest and lead the admin's user list.
  const [sports, debating, community, ...classmates] = await createUsers(moreUsers);
  const [, computing, arts, ...demoStudents] = await createUsers(users);
  const [ali, fatima, hamza, zainab, usman] = demoStudents;

  const organizers = [computing, arts, sports, debating, community];
  const events = await Event.create(
    buildEvents(...organizers).map((event) => ({
      ...event,
      society: organizers.find(({ _id }) => _id === event.organizer).society,
    })),
    { ordered: true }
  );
  const [gitWorkshop, hackathon, openMic, quizNight] = events;
  const findEvent = (title) => events.find((event) => event.title === title);

  // The feedback of the student with this index, a few hours after the event.
  const toFeedback = (event, index) => {
    const entry = feedback[event.title]?.[index];
    if (!entry) return {};
    const [rating, comment] = entry;
    const ratedAt = new Date(event.startsAt.getTime() + (3 + index) * 60 * 60 * 1000);
    return { rating, comment, ratedAt };
  };

  // Registers these students. The first attendedCount of them are marked as attended.
  const register = (event, students, attendedCount = 0) =>
    students.map((student, index) => ({
      event: event._id,
      student: student._id,
      // Students registered for past events a few days before the start.
      ...(event.startsAt < new Date() && {
        createdAt: new Date(event.startsAt - (1 + (index % 5)) * 24 * 60 * 60 * 1000),
      }),
      ...(index < attendedCount && {
        attended: true,
        attendedAt: new Date(event.startsAt.getTime() + index * 60 * 1000),
        certificateId: generateCertificateId(),
      }),
      ...toFeedback(event, index),
    }));

  // Takes a different group of classmates for each event. slice(start, end)
  const registrations = await Registration.insertMany([
    ...register(gitWorkshop, [ali, fatima, hamza], 2),
    ...register(hackathon, [ali, zainab, ...classmates.slice(0, 19)]),
    ...register(openMic, [fatima, hamza]), // leaves one free seat
    ...register(quizNight, [ali, fatima, zainab, usman, ...classmates.slice(6, 18)]),
    ...register(findEvent('Freshers Welcome Evening'), classmates, 18),
    ...register(findEvent('Writing Your First Research Paper'), classmates.slice(3, 18), 9),
    ...register(findEvent('Inter-Department Futsal Cup'), classmates.slice(1, 13), 10),
    ...register(findEvent('Badminton Doubles Championship'), classmates.slice(8, 14)),
    ...register(findEvent('Women in Technology Panel'), classmates.slice(0, 8)),
    ...register(findEvent('UI Design with Figma'), [hamza, ...classmates.slice(1, 16)]), // full, with a waitlist
    ...register(findEvent('Charity Bake Sale'), classmates.slice(11, 16)),
    ...register(findEvent('Qawwali Night'), classmates.slice(0, 19)),
    ...register(findEvent('Old City Photography Walk'), classmates.slice(4, 13)),
    ...register(findEvent('Public Speaking Bootcamp'), classmates.slice(2, 14), 10),
    ...register(findEvent('Parliamentary Debate Trials'), classmates.slice(5, 16)),
    ...register(findEvent('Tree Plantation Day'), classmates.slice(0, 16), 13),
    ...register(findEvent('Blood Donation Drive'), [fatima, ...classmates.slice(3, 17)]),
  ]);

  // If Hamza cancels, Zainab gets the seat. Each student joined a minute after the one before.
  const waiting = [zainab, usman, classmates[17], classmates[0]];
  const joinedAt = Date.now() - 60 * 60 * 1000;
  await WaitlistEntry.insertMany(
    waiting.map((student, index) => ({
      event: findEvent('UI Design with Figma')._id,
      student: student._id,
      createdAt: new Date(joinedAt + index * 60 * 1000),
    }))
  );

  // Ali follows two societies. The other students follow one or two each.
  const follow = (student, names) =>
    User.updateOne({ _id: student._id }, { followedSocieties: names.map(findSociety) });
  await Promise.all([
    follow(ali, ['Computing Society', 'Debating Society']),
    follow(fatima, ['Community Service Society']),
    follow(zainab, ['Computing Society', 'Arts and Culture Society']),
    ...classmates.map((student, index) => {
      const first = societies[index % societies.length].name;
      const second = societies[(index * index + 1) % 3].name;
      return follow(student, first === second ? [first] : [first, second]);
    }),
  ]);

  // Keep each event's stored counts in step with its registrations and waitlist.
  await Promise.all(
    events.map(async (event) => {
      const [registrationCount, waitlistCount] = await Promise.all([
        Registration.countDocuments({ event: event._id }),
        WaitlistEntry.countDocuments({ event: event._id }),
      ]);
      await Event.updateOne({ _id: event._id }, { registrationCount, waitlistCount });
    })
  );

  const userCount = users.length + moreUsers.length;
  console.log(
    `\nSeeded ${userCount} users, ${societies.length} societies, ${events.length} events and ${registrations.length} registrations.`
  );
  console.log('\nDemo login credentials (the same for all accounts with that role):');
  console.table(
    users.map(({ role, email }) => ({
      role,
      email,
      password: role === 'student' ? PASSWORDS.student : `${role.toUpperCase()}_PASSWORD in server/.env`,
    }))
  );

  // For typing in during the attendance and verification demos.
  const demoTickets = registrations.flatMap(({ event, student, ticketCode, certificateId = '' }) => {
    const demoStudent = demoStudents.find(({ _id }) => _id.equals(student));
    if (!demoStudent) return [];
    const { title } = events.find(({ _id }) => _id.equals(event));
    return [{ event: title, student: demoStudent.name, ticketCode, certificateId }];
  });
  console.log('\nTicket codes and certificate IDs of the demo students:');
  console.table(demoTickets);
};

try {
  await seed();
} catch (error) {
  console.error(`Seeding failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
