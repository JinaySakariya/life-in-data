// Pure calculations: no page access, so they can be tested in Node.
const DAY = 86400000;
const RATES = { heartbeats: 75 / 60, breaths: 15 / 60, km: 29.78 }; // per second
const SLEEP_SHARE = 1 / 3;
const MOON_DAYS = 29.530588;
const YEAR_DAYS = 365.2422;

const PLANETS = [ // orbital period in Earth days
  ['Mercury', 87.969], ['Venus', 224.701], ['Mars', 686.98],
  ['Jupiter', 4332.59], ['Saturn', 10759.22],
];
const STARS = [ // approximate distance in light-years
  ['Alpha Centauri', 4.4], ['Sirius', 8.6], ['Procyon', 11.5], ['Altair', 16.7],
  ['Vega', 25], ['Pollux', 34], ['Arcturus', 37], ['Capella', 43], ['Castor', 51],
  ['Aldebaran', 65], ['Regulus', 79], ['Alioth', 83], ['Alkaid', 104],
].sort((a, b) => a[1] - b[1]);

// Reads YYYY-MM-DD as a local date (new Date(string) would read it as UTC).
function parseDate(text) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text || '');
  if (!m) return null;
  const d = new Date(+m[1], m[2] - 1, +m[3]);
  return d.getMonth() === m[2] - 1 && d.getDate() === +m[3] ? d : null;
}
// Calendar-day number, unaffected by daylight saving.
const dayNumber = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY;
const daysBetween = (a, b) => dayNumber(b) - dayNumber(a);
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
// 29 February birthdays fall on 1 March in common years.
const birthdayIn = (birth, year) => new Date(year, birth.getMonth(), birth.getDate());

function validate(birth, now) {
  if (!birth) return 'Enter a full date: day, month and year.';
  if (birth > now) return 'That date is in the future. Try a past one.';
  if (now.getFullYear() - birth.getFullYear() > 120) return 'Try a date within the last 120 years.';
  return '';
}

function lifeStats(birth, now) {
  const seconds = (now - birth) / 1000;
  const days = daysBetween(birth, now);
  let age = now.getFullYear() - birth.getFullYear();
  if (birthdayIn(birth, now.getFullYear()) > now) age--;
  const last = birthdayIn(birth, birth.getFullYear() + age);
  const next = birthdayIn(birth, birth.getFullYear() + age + 1);
  return {
    seconds, days, age,
    laps: age + (now - last) / (next - last),
    heartbeats: seconds * RATES.heartbeats,
    breaths: seconds * RATES.breaths,
    km: seconds * RATES.km,
    sleepYears: days / YEAR_DAYS * SLEEP_SHARE,
    moons: days / MOON_DAYS,
  };
}

function milestones(birth) {
  const list = [1000, 5000, 10000, 15000, 20000, 25000, 30000, 35000, 40000]
    .map(n => ({ label: `${n.toLocaleString('en')} days old`, date: addDays(birth, n) }));
  for (const [n, label] of [[1, 'One billion'], [2, 'Two billion'], [3, 'Three billion']])
    list.push({ label: `${label} seconds old`, date: new Date(birth.getTime() + n * 1e12) });
  return list.sort((a, b) => a.date - b.date);
}

function planetAges(birth, now) {
  const days = daysBetween(birth, now);
  return PLANETS.map(([name, period]) => {
    const age = days / period;
    return { name, age, next: addDays(birth, Math.ceil((Math.floor(age) + 1) * period)) };
  });
}

// Nearest year with data, so callers can say which year they are showing.
function valueAt(series, year) {
  const years = Object.keys(series).map(Number);
  const y = years.reduce((a, b) => Math.abs(b - year) < Math.abs(a - year) ? b : a);
  return { year: y, value: series[y] };
}

if (typeof module !== 'undefined')
  module.exports = { parseDate, daysBetween, validate, lifeStats, milestones, planetAges, valueAt, STARS };
