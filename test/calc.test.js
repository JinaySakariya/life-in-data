const test = require('node:test');
const assert = require('node:assert');
const c = require('../calc.js');
const d = (y, m, day) => new Date(y, m - 1, day);

test('reads dates as local and rejects impossible ones', () => {
  assert.equal(c.parseDate('2000-06-15').getDate(), 15);
  assert.equal(c.parseDate('2001-02-29'), null);
  assert.equal(c.parseDate(''), null);
});
test('counts calendar days across leap years and clock changes', () => {
  assert.equal(c.daysBetween(d(2000, 1, 1), d(2001, 1, 1)), 366);
  assert.equal(c.daysBetween(d(2026, 1, 1), d(2026, 12, 26)), 359);
});
test('age changes on the birthday, not before', () => {
  assert.equal(c.lifeStats(d(2000, 6, 15), d(2026, 6, 14)).age, 25);
  assert.equal(c.lifeStats(d(2000, 6, 15), d(2026, 6, 15)).age, 26);
  assert.equal(c.lifeStats(d(2000, 6, 15), d(2026, 6, 15)).laps, 26);
});
test('29 February birthdays fall on 1 March in common years', () => {
  assert.equal(c.lifeStats(d(2004, 2, 29), d(2026, 2, 28)).age, 21);
  assert.equal(c.lifeStats(d(2004, 2, 29), d(2026, 3, 1)).age, 22);
});
test('someone born today is zero days old', () => {
  const s = c.lifeStats(d(2026, 12, 26), d(2026, 12, 26));
  assert.deepEqual([s.days, s.age, s.laps], [0, 0, 0]);
});
test('rejects future and very old dates', () => {
  const now = d(2026, 12, 26);
  assert.match(c.validate(d(2027, 1, 1), now), /future/);
  assert.match(c.validate(d(1890, 1, 1), now), /120/);
  assert.equal(c.validate(d(1990, 1, 1), now), '');
});
test('milestones are in date order', () => {
  const m = c.milestones(d(2000, 1, 1));
  assert.equal(c.daysBetween(d(2000, 1, 1), m.find(x => x.label === '10,000 days old').date), 10000);
  assert.ok(m.every((x, i) => !i || x.date >= m[i - 1].date));
});
test('the next birthday on every planet is still ahead', () => {
  const now = d(2026, 12, 26);
  for (const p of c.planetAges(d(2000, 6, 15), now)) assert.ok(p.next > now, p.name);
});
test('uses the nearest year when data is missing', () => {
  assert.deepEqual(c.valueAt({ 2005: 15.7, 2025: 74.1 }, 1980), { year: 2005, value: 15.7 });
});
