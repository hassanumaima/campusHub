// Turns the old society text of organizers into Society documents, and links users and events to them.
// Nothing is deleted. Running it again changes nothing.
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Event } from '../models/Event.js';
import { Society } from '../models/Society.js';
import { WaitlistEntry } from '../models/WaitlistEntry.js';
import { societies } from './societies.js';

const migrate = async () => {
  await connectDB();
  await Promise.all([Society.init(), WaitlistEntry.init()]);

  // The plain collection, because the User model no longer accepts text here.
  const users = mongoose.connection.collection('users');

  const names = await users.distinct('society', { society: { $type: 'string' } });
  for (const name of names) {
    const details = societies.find((society) => society.name === name) ?? {
      name,
      category: 'Community',
      description: `${name} organizes events for students on campus.`,
    };
    const society =
      (await Society.findOne({ name }).collation({ locale: 'en', strength: 2 })) ??
      (await Society.create(details));
    await users.updateMany({ society: name }, { $set: { society: society._id } });
  }

  // Events belong to the society of their organizer.
  let eventCount = 0;
  for (const organizer of await users.find({ role: 'organizer' }).toArray()) {
    const { modifiedCount } = await Event.updateMany(
      { organizer: organizer._id, society: { $exists: false } },
      { society: organizer.society },
      { timestamps: false }
    );
    eventCount += modifiedCount;
  }

  console.log(`Migrated ${names.length} societies and ${eventCount} events.`);
};

try {
  await migrate();
} catch (error) {
  console.error(`Migration failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
