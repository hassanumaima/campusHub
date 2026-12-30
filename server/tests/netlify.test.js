// Calls the Netlify Function the way Netlify does, without a server.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import * as t from './helpers.js';

const { handler } = await import('../netlify/functions/api.js');

before(t.start);
after(t.stop);

const call = (httpMethod, path, { body, headers = {}, ip = '203.0.113.7' } = {}) =>
  handler(
    {
      httpMethod,
      path,
      headers: { 'content-type': 'application/json', 'x-nf-client-connection-ip': ip, ...headers },
      queryStringParameters: {},
      body: body ? JSON.stringify(body) : null,
      isBase64Encoded: false,
    },
    {}
  );

test('the function answers with the Express app', async () => {
  const res = await call('GET', '/api/health');
  assert.equal(res.statusCode, 200);
  assert.equal(JSON.parse(res.body).database, 'connected');
  assert.equal((await call('GET', '/api/nothing')).statusCode, 404);
});

test('the connection is reused between requests', async () => {
  const { connectDB } = await import('../src/config/db.js');
  const first = connectDB();
  await call('GET', '/api/health');
  assert.equal(connectDB(), first);
});

test('request bodies and the login cookie work', async () => {
  const student = await t.createUser('student');
  const res = await call('POST', '/api/auth/login', { body: { email: student.email, password: t.PASSWORD } });
  assert.equal(res.statusCode, 200);
  const setCookie = [res.headers['set-cookie'], ...(res.multiValueHeaders?.['set-cookie'] ?? [])].flat().find(Boolean);
  const me = await call('GET', '/api/auth/me', { headers: { cookie: setCookie.split(';')[0] } });
  assert.equal(JSON.parse(me.body).user.email, student.email);
});

test('limits use the address from Netlify, not one the visitor made up', async () => {
  const attempt = (ip, fake) =>
    call('POST', '/api/auth/login', {
      ip,
      headers: { 'x-forwarded-for': fake },
      body: { email: 'nobody@example.test', password: 'Wrong@12345' },
    });
  for (let i = 0; i < 10; i += 1) assert.equal((await attempt('198.51.100.1', `10.0.0.${i}`)).statusCode, 401);
  assert.equal((await attempt('198.51.100.1', '10.0.0.99')).statusCode, 429);
  assert.equal((await attempt('198.51.100.2', '10.0.0.99')).statusCode, 401, 'other visitors are not blocked');
});
