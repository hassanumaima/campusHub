import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import * as t from './helpers.js';

before(t.start);
after(t.stop);
beforeEach(() => t.RateLimit.deleteMany());

const newStudent = (fields = {}) => ({
  name: 'Sana Tariq',
  email: 'sana@example.test',
  password: t.PASSWORD,
  rollNumber: 'cs-900',
  ...fields,
});
const login = (email, password) => t.request('POST', '/auth/login', { body: { email, password } });

test('registering creates a student, even if the request asks for admin', async () => {
  const res = await t.request('POST', '/auth/register', { body: newStudent({ role: 'admin' }) });
  assert.equal(res.status, 201);
  assert.equal(res.body.user.role, 'student');
  assert.equal(res.body.user.rollNumber, 'CS-900');
});

test('the password is stored as a hash and never returned', async () => {
  const res = await t.request('POST', '/auth/register', { body: newStudent({ email: 'hash@example.test' }) });
  assert.ok(!res.text.includes('password'));
  const saved = await t.User.findOne({ email: 'hash@example.test' }).select('+password');
  assert.match(saved.password, /^\$2[aby]\$10\$/);
});

test('an email can only be used once, ignoring upper and lower case', async () => {
  await t.request('POST', '/auth/register', { body: newStudent({ email: 'twice@example.test' }) });
  const res = await t.request('POST', '/auth/register', { body: newStudent({ email: 'TWICE@example.test' }) });
  assert.equal(res.status, 409);
  assert.ok(res.body.errors.email);
});

test('wrong fields get a message each', async () => {
  const empty = await t.request('POST', '/auth/register', { body: {} });
  assert.equal(empty.status, 400);
  assert.deepEqual(Object.keys(empty.body.errors).sort(), ['email', 'name', 'password', 'rollNumber']);
  const short = await t.request('POST', '/auth/register', { body: newStudent({ email: 'x', password: 'short' }) });
  assert.deepEqual(Object.keys(short.body.errors).sort(), ['email', 'password']);
});

test('login sets an httpOnly cookie that identifies the user', async () => {
  const student = await t.createUser('student');
  const res = await login(student.email, t.PASSWORD);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('set-cookie'), /^token=.+Max-Age=604800;.*HttpOnly; SameSite=Lax/);
  assert.ok(!res.text.includes(student.cookie.slice(6)), 'the token is not in the reply');
  const me = await t.request('GET', '/auth/me', { as: student });
  assert.equal(me.body.user.email, student.email);
});

test('a wrong password and an unknown email get the same reply', async () => {
  const student = await t.createUser('student');
  const wrong = await login(student.email, 'Wrong@12345');
  const unknown = await login('nobody@example.test', t.PASSWORD);
  assert.equal(wrong.status, 401);
  assert.deepEqual(wrong.body, unknown.body);
});

test('objects instead of text are refused (NoSQL injection)', async () => {
  const res = await t.request('POST', '/auth/login', {
    body: { email: { $gt: '' }, password: { $gt: '' } },
  });
  assert.equal(res.status, 400);
});

test('visitors and changed tokens count as not logged in', async () => {
  assert.equal((await t.request('GET', '/auth/me')).body.user, null);
  const student = await t.createUser('student');
  const fake = { cookie: `${student.cookie.slice(0, -4)}aaaa` };
  assert.equal((await t.request('GET', '/auth/me', { as: fake })).body.user, null);
  assert.equal((await t.request('GET', '/registrations/mine', { as: fake })).status, 401);
});

test('logout clears the cookie', async () => {
  const res = await t.request('POST', '/auth/logout');
  assert.match(res.headers.get('set-cookie'), /^token=;.*Expires=Thu, 01 Jan 1970/);
});

test('each role only reaches its own routes', async () => {
  const [student, organizer, admin] = await Promise.all(['student', 'organizer', 'admin'].map((role) => t.createUser(role)));
  const routes = { '/registrations/mine': student, '/events/mine': organizer, '/admin/stats': admin };
  for (const [path, allowed] of Object.entries(routes)) {
    assert.equal((await t.request('GET', path)).status, 401, `${path} as a visitor`);
    for (const user of [student, organizer, admin]) {
      const { status } = await t.request('GET', path, { as: user });
      assert.equal(status, user === allowed ? 200 : 403, `${path} as ${user.name}`);
    }
  }
});

test('the 11th failed login is blocked, and the count is in the database', async () => {
  const student = await t.createUser('student');
  for (let i = 0; i < 10; i += 1) assert.equal((await login(student.email, 'Wrong@12345')).status, 401);
  assert.equal((await login(student.email, 'Wrong@12345')).status, 429);
  assert.equal((await login(student.email, t.PASSWORD)).status, 429, 'also with the right password');

  // After the 15 minutes, login works again.
  await t.RateLimit.updateMany({}, { resetTime: new Date(Date.now() - 1000) });
  assert.equal((await login(student.email, t.PASSWORD)).status, 200);
});

test('successful logins do not count', async () => {
  const student = await t.createUser('student');
  for (let i = 0; i < 12; i += 1) assert.equal((await login(student.email, t.PASSWORD)).status, 200);
  assert.equal((await t.RateLimit.findOne({ _id: /^login:/ })).hits, 0);
});

test('simultaneous requests are all counted', async () => {
  const { MongoRateLimitStore } = await import('../src/utils/MongoRateLimitStore.js');
  const store = new MongoRateLimitStore('test');
  store.init({ windowMs: 60000 });
  const results = await Promise.all(Array.from({ length: 25 }, () => store.increment('1.2.3.4')));
  assert.deepEqual(results.map(({ totalHits }) => totalHits).sort((a, b) => a - b), Array.from({ length: 25 }, (_, i) => i + 1));
  assert.equal((await store.increment('5.6.7.8')).totalHits, 1, 'another address has its own count');
});
