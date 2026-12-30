// The date functions of the client, on a device far away from Pakistan.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const dates = await import('../../client/src/utils/dates.js');
const LATE = '2026-12-30T20:30:00.000Z'; // 01:30 on the next day in Karachi

for (const zone of ['America/New_York', 'Asia/Karachi', 'Pacific/Auckland']) {
  test(`shows and reads Pakistan time on a device in ${zone}`, () => {
    process.env.TZ = zone;
    assert.equal(dates.formatDateTime(LATE), '31 Dec 2026, 01:30');
    assert.equal(dates.formatDate(LATE), '31 December 2026');
    assert.equal(dates.toInputValue(LATE), '2026-12-31T01:30');
    assert.equal(dates.fromInputValue('2026-12-31T01:30'), LATE);
  });
}
