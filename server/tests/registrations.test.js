import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import * as t from './helpers.js';

let organizer, admin, students;
before(async () => {
  await t.start();
  [organizer, admin, students] = await Promise.all([t.createUser('organizer'), t.createUser('admin'), t.createStudents(8)]);
});
after(t.stop);

const register = (event, as) => t.request('POST', `/events/${event._id}/register`, { as });
const join = (event, as) => t.request('POST', `/events/${event._id}/waitlist`, { as });
const leave = (event, as) => t.request('DELETE', `/events/${event._id}/waitlist`, { as });
const cancel = async (event, as) => {
  const own = await t.Registration.findOne({ event: event._id, student: as._id });
  return t.request('DELETE', `/registrations/${own._id}`, { as });
};
// The stored counts must always match the real documents.
const checkCounts = async (event, registrations, waiting) => {
  const saved = await t.Event.findById(event._id);
  assert.deepEqual(
    [saved.registrationCount, saved.waitlistCount, await t.Registration.countDocuments({ event: event._id }), await t.WaitlistEntry.countDocuments({ event: event._id })],
    [registrations, waiting, registrations, waiting]
  );
};

test('registering gives a ticket code, but only once', async () => {
  const event = await t.createEvent(organizer);
  const res = await register(event, students[0]);
  assert.equal(res.status, 201);
  assert.match(res.body.registration.ticketCode, /^CH-[A-Z0-9]{8}$/);
  assert.equal((await register(event, students[0])).status, 409);
  await checkCounts(event, 1, 0);
});

test('only students can register, and only for approved upcoming events', async () => {
  const open = await t.createEvent(organizer);
  assert.equal((await register(open, organizer)).status, 403);
  assert.equal((await register(open)).status, 401);
  assert.equal((await register(await t.createEvent(organizer, { status: 'pending' }), students[0])).status, 404);
  assert.equal((await register(await t.createEvent(organizer, { startsAt: t.hoursFromNow(-1) }), students[0])).status, 400);
});

test('eight students at once cannot overbook three seats', async () => {
  const event = await t.createEvent(organizer, { capacity: 3 });
  const results = await Promise.all(students.map((student) => register(event, student)));
  const statuses = results.map(({ status }) => status);
  assert.equal(statuses.filter((status) => status === 201).length, 3);
  assert.equal(statuses.filter((status) => status === 409).length, 5);
  await checkCounts(event, 3, 0);
});

test('a double click registers once', async () => {
  const event = await t.createEvent(organizer);
  const results = await Promise.all([1, 2, 3].map(() => register(event, students[0])));
  assert.equal(results.filter(({ status }) => status === 201).length, 1);
  await checkCounts(event, 1, 0);
});

test('cancelling frees the seat, but not after the start or after attending', async () => {
  const event = await t.createEvent(organizer);
  await register(event, students[0]);
  const own = await t.Registration.findOne({ event: event._id });
  assert.equal((await t.request('DELETE', `/registrations/${own._id}`, { as: students[1] })).status, 404, 'someone else');
  assert.equal((await cancel(event, students[0])).status, 200);
  await checkCounts(event, 0, 0);

  await register(event, students[1]);
  await t.Registration.updateOne({ event: event._id }, { attended: true });
  assert.equal((await cancel(event, students[1])).status, 400);
  await t.Registration.updateOne({ event: event._id }, { attended: false });
  await t.Event.updateOne({ _id: event._id }, { startsAt: t.hoursFromNow(-1) });
  assert.equal((await cancel(event, students[1])).status, 400);
  await checkCounts(event, 1, 0);
});

test('the waitlist is only for full events and only once per student', async () => {
  const event = await t.createEvent(organizer, { capacity: 1 });
  assert.equal((await join(event, students[0])).status, 409, 'there are free seats');
  await register(event, students[0]);
  assert.equal((await join(event, students[0])).status, 409, 'already registered');
  assert.equal((await join(event, students[1])).body.position, 1);
  assert.equal((await join(event, students[2])).body.position, 2);
  assert.equal((await join(event, students[1])).status, 409, 'already waiting');
  await checkCounts(event, 1, 2);
});

test('a cancelled seat goes to the first in line', async () => {
  const event = await t.createEvent(organizer, { capacity: 1 });
  await register(event, students[0]);
  await join(event, students[1]);
  await join(event, students[2]);
  await cancel(event, students[0]);
  const seat = await t.Registration.findOne({ event: event._id });
  assert.equal(String(seat.student), students[1].id);
  assert.equal(seat.fromWaitlist, true);
  await checkCounts(event, 1, 1);
  const { body } = await t.request('GET', '/waitlist/mine', { as: students[2] });
  assert.equal(body.waitlist.find((entry) => entry.event._id === String(event._id)).position, 1);
});

test('leaving the waitlist lets the others move up', async () => {
  const event = await t.createEvent(organizer, { capacity: 1 });
  await register(event, students[0]);
  await join(event, students[1]);
  await join(event, students[2]);
  assert.equal((await leave(event, students[1])).status, 200);
  assert.equal((await leave(event, students[1])).status, 404);
  assert.equal((await t.request('GET', `/events/${event._id}`, { as: students[2] })).body.waitlistPosition, 1);
  await checkCounts(event, 1, 1);
});

test('more capacity gives seats to the waitlist once the admin approves', async () => {
  const event = await t.createEvent(organizer, { capacity: 1 });
  await register(event, students[0]);
  for (const student of students.slice(1, 4)) await join(event, student);
  await t.request('PUT', `/events/${event._id}`, { as: organizer, body: t.eventBody({ capacity: 3 }) });
  await checkCounts(event, 1, 3);
  await t.request('PATCH', `/admin/events/${event._id}/status`, { as: admin, body: { status: 'approved' } });
  await checkCounts(event, 3, 1);
});

test('cancelling, joining and registering at once never breaks the counts', async () => {
  const event = await t.createEvent(organizer, { capacity: 2 });
  await register(event, students[0]);
  await register(event, students[1]);
  await join(event, students[2]);
  await Promise.all([
    cancel(event, students[0]),
    cancel(event, students[1]),
    ...students.slice(3, 6).map((student) => join(event, student)),
    ...students.slice(6).map((student) => register(event, student)),
  ]);
  const saved = await t.Event.findById(event._id);
  assert.ok(saved.registrationCount <= 2);
  assert.ok(saved.waitlistCount === 0 || saved.registrationCount === 2, 'nobody waits while seats are free');
  await checkCounts(event, saved.registrationCount, saved.waitlistCount);
});
