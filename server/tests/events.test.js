import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import * as t from './helpers.js';

let organizer, other, admin, student;
before(async () => {
  await t.start();
  [organizer, other, admin, student] = await Promise.all(
    ['organizer', 'organizer', 'admin', 'student'].map((role) => t.createUser(role))
  );
});
after(t.stop);

const review = (event, body, as = admin) =>
  t.request('PATCH', `/admin/events/${event._id}/status`, { as, body });

test('a new event is pending and gets its organizer and society from the login', async () => {
  const res = await t.request('POST', '/events', {
    as: organizer,
    body: t.eventBody({ status: 'approved', organizer: other.id, society: String(other.society), registrationCount: 5 }),
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.event.status, 'pending');
  assert.equal(res.body.event.organizer, organizer.id);
  assert.equal(res.body.event.society, String(organizer.society));
  assert.equal(res.body.event.registrationCount, 0);
});

test('students cannot create events', async () => {
  assert.equal((await t.request('POST', '/events', { as: student, body: t.eventBody() })).status, 403);
});

test('wrong event details are refused with the field name', async () => {
  const cases = {
    startsAt: [t.hoursFromNow(-1).toISOString(), 'tomorrow'],
    capacity: [0, 2.5, 'many'],
    category: ['Party'],
    posterUrl: ['javascript:alert(1)'],
    title: ['ab'],
  };
  for (const [field, values] of Object.entries(cases)) {
    for (const value of values) {
      const res = await t.request('POST', '/events', { as: organizer, body: t.eventBody({ [field]: value }) });
      assert.equal(res.status, 400, `${field}: ${value}`);
      assert.ok(res.body.errors[field], `${field}: ${value}`);
    }
  }
});

test('unapproved events are hidden from everyone except their organizer and admins', async () => {
  const event = await t.createEvent(organizer, { status: 'pending', title: 'Hidden Event' });
  const statuses = await Promise.all(
    [undefined, student, other, organizer, admin].map(async (as) => (await t.request('GET', `/events/${event._id}`, { as })).status)
  );
  assert.deepEqual(statuses, [404, 404, 404, 200, 200]);
  assert.equal((await t.request('GET', '/events?search=Hidden')).body.total, 0);
});

test('only admins review events, and rejecting needs a reason', async () => {
  const event = await t.createEvent(organizer, { status: 'pending' });
  assert.equal((await review(event, { status: 'approved' }, organizer)).status, 403);
  assert.equal((await review(event, { status: 'rejected' })).status, 400);
  const rejected = await review(event, { status: 'rejected', reason: 'The hall is taken' });
  assert.equal(rejected.body.event.rejectionReason, 'The hall is taken');
  assert.equal((await review(event, { status: 'approved' })).status, 409, 'it is no longer pending');
});

test('an event that has started cannot be approved', async () => {
  const event = await t.createEvent(organizer, { status: 'pending', startsAt: t.hoursFromNow(-1) });
  assert.equal((await review(event, { status: 'approved' })).status, 400);
});

test('editing sends an event back to pending', async () => {
  const event = await t.createEvent(organizer, { status: 'rejected', rejectionReason: 'No' });
  const edit = (as, body = t.eventBody()) => t.request('PUT', `/events/${event._id}`, { as, body });
  assert.equal((await edit(other)).status, 403);
  const res = await edit(organizer);
  assert.equal(res.body.event.status, 'pending');
  assert.equal(res.body.event.rejectionReason, '');
});

test('events cannot be edited when past, or get less seats than registrations', async () => {
  const past = await t.createEvent(organizer, { startsAt: t.hoursFromNow(-5) });
  assert.equal((await t.request('PUT', `/events/${past._id}`, { as: organizer, body: t.eventBody() })).status, 400);
  const event = await t.createEvent(organizer, { registrationCount: 4 });
  const res = await t.request('PUT', `/events/${event._id}`, { as: organizer, body: t.eventBody({ capacity: 3 }) });
  assert.equal(res.status, 400);
  assert.ok(res.body.errors.capacity);
});

test('only events without registrations can be deleted', async () => {
  const empty = await t.createEvent(organizer);
  const busy = await t.createEvent(organizer, { registrationCount: 1 });
  assert.equal((await t.request('DELETE', `/events/${empty._id}`, { as: other })).status, 403);
  assert.equal((await t.request('DELETE', `/events/${busy._id}`, { as: organizer })).status, 400);
  assert.equal((await t.request('DELETE', `/events/${empty._id}`, { as: organizer })).status, 200);
  assert.equal(await t.Event.exists({ _id: empty._id }), null);
});

test('the public list can be searched, filtered, sorted and paged', async () => {
  await t.Event.deleteMany();
  await Promise.all([
    t.createEvent(organizer, { title: 'Chess (Beginners)', category: 'Sports', startsAt: t.hoursFromNow(10) }),
    t.createEvent(organizer, { title: 'Poetry Night', category: 'Cultural', startsAt: t.hoursFromNow(20) }),
    t.createEvent(organizer, { title: 'Old Match', category: 'Sports', startsAt: t.hoursFromNow(-20) }),
  ]);
  const titles = async (query) => (await t.request('GET', `/events?${query}`)).body.events.map(({ title }) => title);
  assert.deepEqual(await titles('sort=soonest'), ['Old Match', 'Chess (Beginners)', 'Poetry Night']);
  assert.deepEqual(await titles('sort=latest&limit=1&page=2'), ['Chess (Beginners)']);
  assert.deepEqual(await titles('category=Sports&upcoming=true'), ['Chess (Beginners)']);
  assert.deepEqual(await titles('search=chess%20('), ['Chess (Beginners)']);
  assert.deepEqual(await titles('search=.*'), [], 'special characters are plain text');
  assert.equal((await t.request('GET', '/events?category=Party')).status, 400);
  assert.equal((await t.request('GET', '/events?sort=constructor')).status, 400);
});

test('broken ids and unknown addresses get clear errors', async () => {
  assert.equal((await t.request('GET', '/events/abc')).status, 400);
  assert.equal((await t.request('GET', '/nothing')).status, 404);
});
