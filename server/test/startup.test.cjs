const test = require('node:test');
const assert = require('node:assert/strict');
const { createReadinessCheck } = require('../dist/services/startup');

test('concurrent logins wait for one initial load and recover when the database wakes up', async t => {
  let now = 10000;
  t.mock.method(Date, 'now', () => now);
  let attempts = 0;
  const ready = createReadinessCheck(async () => ++attempts === 2);
  assert.deepEqual(await Promise.all([ready(), ready()]), [false, false]);
  assert.equal(await ready(), false);
  assert.equal(attempts, 1);
  now += 3000;
  assert.deepEqual(await Promise.all([ready(), ready()]), [true, true]);
  now += 60000;
  assert.equal(await ready(), true);
  assert.equal(attempts, 2);
});
