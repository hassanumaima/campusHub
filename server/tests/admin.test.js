import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import * as t from './helpers.js';

let organizer, admin, student;
before(async () => {
  await t.start();
  [organizer, admin, student] = await Promise.all(['organizer', 'admin', 'student'].map((role) => t.createUser(role)));
});
after(t.stop);

const society = { name: 'Astronomy Society', description: 'Stars and planets', category: 'Academic' };

test('statistics come from the real registrations', async () => {
  const [past, upcoming] = await Promise.all([
    t.createEvent(organizer, { startsAt: t.hoursFromNow(-5), registrationCount: 3, capacity: 4, category: 'Sports' }),
    t.createEvent(organizer, { registrationCount: 1, capacity: 4 }),
  ]);
  const others = await t.createStudents(2);
  await t.Registration.create([
    { event: past._id, student: student._id, attended: true },
    ...others.map(({ _id }) => ({ event: past._id, student: _id })),
    { event: upcoming._id, student: student._id },
  ]);

  const { stats } = (await t.request('GET', '/admin/stats', { as: admin })).body;
  assert.equal(stats.registrations, 4);
  assert.deepEqual(stats.attendance, { registered: 3, attended: 1, rate: 33 });
  assert.deepEqual(stats.users, { student: 3, organizer: 1, admin: 1 });
  assert.deepEqual(stats.byCategory[0], { category: 'Sports', registrations: 3 });

  const mine = (await t.request('GET', '/events/mine/stats', { as: organizer })).body.stats;
  assert.deepEqual(mine.seats, { capacity: 8, filled: 50 });
  assert.equal(mine.events.find(({ _id }) => _id === String(upcoming._id)).attendanceRate, null, 'no data yet');
});

test('only admins create societies, and names are unique ignoring case', async () => {
  const create = (as, body) => t.request('POST', '/admin/societies', { as, body });
  assert.equal((await create(organizer, society)).status, 403);
  assert.equal((await create(admin, society)).status, 201);
  const again = await create(admin, { ...society, name: 'ASTRONOMY society' });
  assert.equal(again.status, 409);
  assert.ok(again.body.errors.name);
});

test('admins create organizers and move them, but old events keep their society', async () => {
  const [first, second] = await Promise.all([t.createSociety(), t.createSociety()]);
  const body = { name: 'Nida Aslam', email: 'nida@example.test', password: t.PASSWORD, society: String(first._id) };
  assert.equal((await t.request('POST', '/admin/organizers', { as: admin, body: { ...body, society: 'x' } })).status, 400);
  const { user } = (await t.request('POST', '/admin/organizers', { as: admin, body })).body;
  assert.equal(user.role, 'organizer');

  const event = await t.createEvent({ _id: user._id, society: first._id });
  const move = (id) => t.request('PATCH', `/admin/organizers/${id}/society`, { as: admin, body: { society: String(second._id) } });
  assert.equal((await move(user._id)).body.user.society.name, second.name);
  assert.equal((await move(student.id)).status, 404, 'students have no society');
  assert.equal(String((await t.Event.findById(event._id)).society), String(first._id));
});

test('following a society twice counts once', async () => {
  const { _id } = await t.createSociety();
  const follow = (method) => t.request(method, `/societies/${_id}/follow`, { as: student });
  await Promise.all([follow('POST'), follow('POST')]);
  const read = async () => (await t.request('GET', `/societies/${_id}`, { as: student })).body;
  assert.deepEqual([(await read()).followerCount, (await read()).isFollowing], [1, true]);
  await follow('DELETE');
  assert.deepEqual([(await read()).followerCount, (await read()).isFollowing], [0, false]);
});

test('user lists contain no passwords', async () => {
  const res = await t.request('GET', '/admin/users?role=student', { as: admin });
  assert.ok(res.body.users.every(({ role }) => role === 'student'));
  assert.ok(!res.text.includes('password'));
});
