{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const whole = n => Math.floor(n).toLocaleString('en');
const plural = (n, word) => `${whole(n)} ${word}${Math.floor(n) === 1 ? '' : 's'}`;
const niceDate = d => d.toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' });
const compact = n => n >= 1e9 ? `${(n / 1e9).toFixed(1)} billion` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : whole(n);
const EXAMPLE = '2000-06-15';
let birth, startedAt = 0, isExample = true;

const COUNTS = [
  ['heartbeats', 'heartbeats', s => whole(s.heartbeats)],
  ['km', 'kilometres around the sun', s => whole(s.km)],
  ['breaths', 'breaths', s => whole(s.breaths)],
  ['sleep', 'years asleep', s => s.sleepYears.toFixed(1)],
  ['moons', 'cycles of the moon', s => whole(s.moons)],
];
const CHARTS = [
  ['population', 'People on Earth', v => `${(v / 1e9).toFixed(1)} billion`],
  ['internet', 'People using the internet', v => `${v.toFixed(0)}%`],
  ['lifeExpectancy', 'Life expectancy at birth', v => `${v.toFixed(1)} years`],
  ['co2', 'CO₂ in the air', v => `${v.toFixed(0)} ppm`],
];

// Points on a spiral: one full turn per year, starting at the top, sun in the middle.
function spiralPoints(laps, inner, outer) {
  const steps = Math.max(2, Math.ceil(laps * 72));
  const total = Math.max(laps, 1);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = laps * i / steps, a = t * 2 * Math.PI - Math.PI / 2;
    const r = inner + (outer - inner) * t / total;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
}
const spiralWidth = laps => Math.max(1.3, Math.min(7, 85 / Math.max(laps, 1)));

function drawSpiral(s) {
  const pts = spiralPoints(s.laps, 95, 280);
  const [x, y] = pts.at(-1);
  $('spiral').innerHTML = `<g transform="translate(300 300)">
    <circle r="78" fill="#d0361d"/><path d="M-55 -55A78 78 0 0 1 55 -55A100 100 0 0 0 -55 -55" fill="#f0694f"/>
    <text text-anchor="middle" y="4" fill="#fff" font-size="50" font-weight="900" font-family="Red Hat Display,sans-serif">${s.age}</text>
    <text text-anchor="middle" y="28" fill="#fff" font-size="18">${s.age === 1 ? 'lap' : 'laps'}</text>
    <path id="path" pathLength="1" stroke-width="${spiralWidth(s.laps)}" d="M${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')}"/>
    <g class="earth" transform="translate(${x} ${y})"><circle r="13" fill="var(--sky)"/><circle r="10" fill="#d0361d"/></g></g>`;
  $('spiral').classList.remove('go');
  void $('spiral').getBoundingClientRect(); // restart the animation
  $('spiral').classList.add('go');
  $('spiral-text').textContent = 'Each turn is one year. The red dot is you today.';
}

function drawStars(s) {
  const reached = STARS.filter(x => x[1] <= s.laps);
  const match = reached.at(-1), ahead = STARS.find(x => x[1] > s.laps);
  const first = STARS.indexOf(match || ahead);
  const shown = STARS.slice(Math.max(0, first - 3), first + 4);
  const max = shown.at(-1)[1];
  $('star-title').textContent = match ? `${match[0]}’s light is about as old as you` : 'Your first starlight is still on its way';
  if (match) {
    const age = Math.max(0, s.laps - match[1]);
    $('star-text').textContent = `The light reaching Earth tonight from ${match[0]} left it when you were ${age < 1 ? 'a baby' : `about ${Math.floor(age)}`}.`
      + (ahead ? ` Light from ${ahead[0]} set out before you were born.` : '');
  } else $('star-text').textContent = `Light that left ${ahead[0]} on the day you were born hasn’t reached Earth yet.`;
  $('stars').innerHTML = `<ul>${shown.map(x => `<li class="${x === match ? 'match' : x[1] > s.laps ? 'far' : ''}">
    <span>${x[0]}</span><span class="track"><i style="width:${x[1] / max * 100}%"></i></span>
    <span>${x[1]} light-years</span></li>`).join('')}</ul>`;
}

function drawCharts() {
  const born = birth.getFullYear();
  $('charts').innerHTML = CHARTS.map(([key, title, fmt]) => {
    const from = valueAt(WORLD[key], born), to = valueAt(WORLD[key], 9999);
    const same = from.year === to.year;
    return `<div><h3>${title}</h3><p class="big">${same ? fmt(to.value) : `${fmt(from.value)} to ${fmt(to.value)}`}</p>
      <p class="tip" id="tip-${key}"></p><svg id="chart-${key}" tabindex="0" role="img" aria-label="${title}, ${from.year} to ${to.year}: ${fmt(from.value)} to ${fmt(to.value)}. Use the arrow keys to read each year."></svg></div>`;
  }).join('');
  CHARTS.forEach(drawChart);
}

function drawChart([key, , fmt]) {
  const svg = $(`chart-${key}`), tip = $(`tip-${key}`);
  const pts = Object.entries(WORLD[key]).map(([y, v]) => [+y, v]);
  const w = svg.clientWidth, h = 170, top = 10, bottom = 142;
  const x0 = pts[0][0], x1 = pts.at(-1)[0];
  const lo = Math.min(...pts.map(p => p[1])), hi = Math.max(...pts.map(p => p[1]));
  const X = y => 8 + (y - x0) / (x1 - x0) * (w - 16), Y = v => bottom - (v - lo) / (hi - lo) * (bottom - top);
  const line = list => list.length ? 'M' + list.map(p => `${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('L') : '';
  const from = valueAt(WORLD[key], birth.getFullYear());
  const to = pts.at(-1), late = from.year !== birth.getFullYear();
  const rest = from.year === to[0] ? `Latest figure: ${to[0]}`
    : `${late ? `${from.year}, the earliest figure,` : `${from.year}, your birth year,`} to ${to[0]}`;
  svg.innerHTML = `<path d="M8 ${bottom}H${w - 8}" stroke="var(--line)"/>
    <path d="${line(pts.filter(p => p[0] <= from.year))}" fill="none" stroke="var(--line)" stroke-width="2"/>
    <path d="${line(pts.filter(p => p[0] >= from.year))}" fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="${X(from.year)}" cy="${Y(from.value)}" r="5" fill="var(--red)"/>
    <g class="at" visibility="hidden"><path d="M0 ${top}V${bottom}" stroke="var(--ink)"/><circle r="5" fill="var(--ink)"/></g>
    <text x="8" y="162">${x0}</text><text x="${w - 8}" y="162" text-anchor="end">${x1}</text>`;
  tip.textContent = rest;
  const at = svg.querySelector('.at');
  let i = pts.length - 1;
  const show = n => {
    i = Math.max(0, Math.min(pts.length - 1, n));
    const [y, v] = pts[i];
    at.setAttribute('visibility', 'visible');
    at.setAttribute('transform', `translate(${X(y)} 0)`);
    at.querySelector('circle').setAttribute('cy', Y(v));
    const age = y - birth.getFullYear();
    tip.textContent = `${y}: ${fmt(v)}${age > 0 ? `, the year you turned ${age}` : age === 0 ? ', the year you were born' : ''}`;
  };
  const hide = () => { at.setAttribute('visibility', 'hidden'); tip.textContent = rest; };
  svg.onpointermove = svg.onpointerdown = e =>
    show(Math.round((e.clientX - svg.getBoundingClientRect().left - 8) / (w - 16) * (pts.length - 1)));
  svg.onpointerleave = svg.onblur = hide;
  svg.onfocus = () => show(i);
  svg.onkeydown = e => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step) { e.preventDefault(); show(i + step); }
  };
}

function drawTable() {
  const years = Object.keys(WORLD.population).filter(y => y >= birth.getFullYear());
  if (!years.length) years.push(Object.keys(WORLD.population).at(-1));
  $('table').innerHTML = `<thead><tr><th>Year</th><th>People</th><th>Internet</th><th>Life exp.</th><th>CO₂</th></tr></thead><tbody>${
    years.map(y => `<tr><td>${y}</td>${CHARTS.map(([k, , f]) => `<td>${WORLD[k][y] === undefined ? 'No data' : f(WORLD[k][y])}</td>`).join('')}</tr>`).join('')}</tbody>`;
}

function drawDates(now) {
  const all = milestones(birth);
  const next = all.findIndex(m => daysBetween(now, m.date) >= 0);
  const start = next < 0 ? all.length - 5 : Math.max(0, Math.min(next - 2, all.length - 5));
  $('milestones').innerHTML = all.slice(start, start + 5).map(m => {
    const left = daysBetween(now, m.date), isNext = m === all[next];
    return `<li class="${isNext ? 'next' : left < 0 ? 'past' : ''}"><span>${m.label}</span><span>${niceDate(m.date)}${
      isNext ? `<br>${left === 0 ? 'Today!' : `${plural(left, 'day')} to go`}` : ''}</span></li>`;
  }).join('');
  $('planets').innerHTML = planetAges(birth, now).map(p =>
    `<li><span>${p.name}<b>${p.age.toFixed(1)}</b></span><span>Next birthday<br>${niceDate(p.next)}</span></li>`).join('');
}

async function drawCard(s) {
  try { await Promise.all([document.fonts.load('900 60px "Red Hat Display"'), document.fonts.load('600 30px "Red Hat Text"')]); } catch {}
  const c = document.createElement('canvas'); c.width = 1200; c.height = 630;
  const g = c.getContext('2d');
  g.fillStyle = '#a9d6f7'; g.fillRect(0, 0, 1200, 630);
  g.save(); g.translate(880, 315);
  g.fillStyle = '#d0361d'; g.beginPath(); g.arc(0, 0, 76, 0, 7); g.fill();
  const pts = spiralPoints(s.laps, 95, 280);
  g.strokeStyle = '#12203a'; g.lineWidth = spiralWidth(s.laps); g.lineJoin = 'round';
  g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.stroke();
  g.fillStyle = '#a9d6f7'; g.beginPath(); g.arc(...pts.at(-1), 14, 0, 7); g.fill();
  g.fillStyle = '#d0361d'; g.beginPath(); g.arc(...pts.at(-1), 10, 0, 7); g.fill();
  g.restore();
  g.fillStyle = '#12203a';
  g.font = '900 30px "Red Hat Display",sans-serif'; g.fillText('My life in data', 60, 90);
  [[plural(s.days, 'day'), 'on Earth'], [`${compact(s.km)} km`, 'around the sun'], [compact(s.heartbeats), 'heartbeats, give or take']].forEach(([a, b], i) => {
    g.font = '900 56px "Red Hat Display",sans-serif'; g.fillText(a, 60, 210 + i * 145);
    g.font = '600 27px "Red Hat Text",sans-serif'; g.fillText(b, 60, 250 + i * 145);
  });
  $('card').src = c.toDataURL('image/png');
  $('card').alt = `Share card: ${summary(s)}`;
}
const summary = s => `${plural(s.days, 'day')} on Earth, ${compact(s.km)} km around the sun and about ${compact(s.heartbeats)} heartbeats.`;

function tick() {
  const s = lifeStats(birth, new Date());
  const t = calm.matches ? 1 : Math.min(1, (performance.now() - startedAt) / 1800);
  const ease = 1 - (1 - t) ** 3; // counts climb from zero, then run live
  const eased = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v * ease]));
  for (const [id, , fmt] of COUNTS) $(`count-${id}`).textContent = fmt(eased);
}

function render(date) {
  birth = date;
  const now = new Date(), s = lifeStats(birth, now);
  startedAt = performance.now();
  $('headline').textContent = `${isExample ? 'This life has' : 'You’ve'} travelled ${compact(s.km)} km around the sun`;
  $('note').className = '';
  $('note').textContent = isExample ? 'Showing an example life, born 15 June 2000. Your date stays in this browser tab.'
    : `Born on a ${birth.toLocaleDateString('en', { weekday: 'long' })}, ${plural(s.days, 'day')} ago. Your date stays in this browser tab.`;
  $('copied').textContent = '';
  drawSpiral(s); drawStars(s); drawCharts(); drawTable(); drawDates(now); drawCard(s); tick();
}

$('counts').innerHTML = COUNTS.map(([id, label]) => `<div><dt>${label}</dt><dd class="big" id="count-${id}"></dd></div>`).join('');
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const date = parseDate($('dob').value), error = validate(date, new Date());
  $('dob').setAttribute('aria-invalid', !!error);
  if (error) { $('note').textContent = error; $('note').className = 'error'; $('dob').focus(); return; }
  isExample = false;
  render(date);
});
$('copy').addEventListener('click', async () => {
  const text = `My life in data: ${summary(lifeStats(birth, new Date()))}`;
  try { await navigator.clipboard.writeText(text); $('copied').textContent = 'Copied.'; }
  catch { $('copied').textContent = text; }
});
let width = 0;
const chartSize = new ResizeObserver(([box]) => {
  if (birth && box.contentRect.width !== width) { width = box.contentRect.width; CHARTS.forEach(drawChart); }
});
chartSize.observe($('charts'));

render(parseDate(EXAMPLE));
setInterval(tick, calm.matches ? 1000 : 60);
}
