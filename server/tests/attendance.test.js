import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import * as t from './helpers.js';

let organizer, other, ali, fatima, event, ticket, certificateId;
before(async () => {
  await t.start();
  [organizer, other, ali, fatima] = await Promise.all([
    t.createUser('organizer'),
    t.createUser('organizer'),
    t.createUser('student', { name: 'Ali Raza' }),
    t.createUser('student', { name: 'Fatima Noor', rollNumber: '=CS-1' }),
  ]);
  // Starts in one hour, so attendance is open but certificates are not.
  event = await t.createEvent(organizer, { startsAt: t.hoursFromNow(1), registrationCount: 2 });
  [ticket] = await t.Registration.create([
    { event: event._id, student: ali._id },
    { event: event._id, student: fatima._id, createdAt: new Date('2026-03-01T20:30:00Z') },
  ]);
});
after(t.stop);

const mark = (ticketCode, as = organizer, id = event._id) =>
  t.request('POST', `/events/${id}/attendance`, { as, body: { ticketCode } });
const verify = (id) => t.request('GET', `/certificates/${id}`);
const certificate = (as = ali) => t.request('GET', `/registrations/${ticket._id}/certificate`, { as });

test('only the organizer of the event can mark attendance', async () => {
  assert.equal((await mark(ticket.ticketCode, other)).status, 403);
  assert.equal((await mark(ticket.ticketCode, ali)).status, 403);
  assert.equal((await t.request('GET', `/events/${event._id}/attendance`, { as: other })).status, 403);
});

test('attendance opens two hours before the start', async () => {
  const later = await t.createEvent(organizer, { startsAt: t.hoursFromNow(3) });
  assert.equal((await mark('CH-AAAAAAAA', organizer, later._id)).status, 400);
});

test('unknown tickets and tickets for other events are refused', async () => {
  assert.equal((await mark('CH-AAAAAAAA')).status, 404);
  const elsewhere = await t.createEvent(organizer, { startsAt: t.hoursFromNow(1) });
  assert.equal((await mark(ticket.ticketCode, organizer, elsewhere._id)).status, 400);
});

test('a ticket is marked once, even with simultaneous requests', async () => {
  const code = ` ${ticket.ticketCode.toLowerCase()} `;
  const results = await Promise.all([1, 2, 3].map(() => mark(code)));
  assert.deepEqual(results.map(({ status }) => status).sort(), [200, 409, 409]);
  ({ certificateId } = await t.Registration.findById(ticket._id));
  assert.match(certificateId, /^CERT-[A-Z0-9]{12}$/);
});

test('the certificate is available once the event has started', async () => {
  assert.equal((await certificate()).status, 403);
  assert.equal((await verify(certificateId)).status, 404);
  await t.Event.updateOne({ _id: event._id }, { startsAt: t.hoursFromNow(-1) });
  assert.equal((await certificate()).status, 200);
  assert.equal((await certificate(fatima)).status, 404, 'someone else');
});

test('verification shows only the public details', async () => {
  const { status, body } = await verify(certificateId.toLowerCase());
  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body.certificate).sort(), ['certificateId', 'eventDate', 'eventTitle', 'society', 'studentName']);
});

test('undoing attendance makes the certificate invalid, and the ID stays the same', async () => {
  const undo = () => t.request('DELETE', `/events/${event._id}/attendance/${ticket._id}`, { as: organizer });
  assert.equal((await undo()).status, 200);
  assert.equal((await undo()).status, 404);
  assert.equal((await verify(certificateId)).status, 404);
  await mark(ticket.ticketCode);
  assert.equal((await verify(certificateId)).status, 200);
});

test('the list and the CSV contain no ticket codes or emails', async () => {
  const list = await t.request('GET', `/events/${event._id}/attendance`, { as: organizer });
  const csv = await t.request('GET', `/events/${event._id}/attendance.csv`, { as: organizer });
  for (const { text } of [list, csv]) {
    assert.ok(!text.includes(ticket.ticketCode));
    assert.ok(!text.includes('@example.test'));
  }
});

test('the CSV uses Pakistan time and blocks spreadsheet formulas', async () => {
  const csv = await t.request('GET', `/events/${event._id}/attendance.csv`, { as: organizer });
  assert.match(csv.headers.get('content-disposition'), /^attachment; filename=attendance-.+\.csv$/);
  assert.match(csv.text, /"Attended at \(PKT\)","Registered at \(PKT\)"/);
  // 20:30 UTC on 1 March is 01:30 on 2 March in Karachi.
  assert.ok(csv.text.includes(`"Fatima Noor","'=CS-1","No","","2026-03-02 01:30"`), csv.text);
});

test('only students who attended can give feedback', async () => {
  const send = (as, body) => t.request('PUT', `/events/${event._id}/feedback`, { as, body });
  assert.equal((await send(fatima, { rating: 5 })).status, 403);
  for (const rating of [0, 6, 4.5, '5']) assert.equal((await send(ali, { rating })).status, 400);
  assert.equal((await send(ali, { rating: 2, comment: 'Too short' })).status, 200);
  assert.equal((await send(ali, { rating: 4, comment: 'Very useful' })).status, 200, 'it can be changed');

  const { body } = await t.request('GET', `/events/${event._id}/feedback`);
  assert.equal(body.comments.length, 1);
  assert.equal(body.comments[0].firstName, 'Ali');
  assert.deepEqual(Object.keys(body.comments[0]).sort(), ['comment', 'firstName', 'ratedAt', 'rating']);
  assert.equal(body.mine, null, 'visitors have no feedback of their own');
});

test('feedback has to wait until the event starts', async () => {
  const upcoming = await t.createEvent(organizer);
  const res = await t.request('PUT', `/events/${upcoming._id}/feedback`, { as: ali, body: { rating: 5 } });
  assert.equal(res.status, 400);
});
