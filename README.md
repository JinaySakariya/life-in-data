# Your life in data

**Live page:** https://jinaysakariya.github.io/life-in-data/

Enter a birthday and see a life as data: a spiral with one turn per year, live counts of heartbeats and distance travelled, starlight as old as you are, your age on other planets, and how the world has changed since you were born.

## Run it

Open `index.html` in a browser. There is nothing to install.

- Run the tests (Node 20+): `node --test`
- Refresh the world data: `node scripts/fetch-data.mjs`

## How it works

| File | Job |
|---|---|
| `calc.js` | Pure date and life calculations, covered by tests |
| `app.js` | Draws the spiral, charts, counters and share card |
| `data.js` | Generated world data |
| `scripts/fetch-data.mjs` | Downloads that data from the World Bank and NOAA |

## Decisions

- **Private by design.** The birthday is never sent to a server. The share card shows totals, not the date.
- **Data is downloaded ahead of time,** so the page is fast and works if the sources are down.
- **No framework or chart library.** The charts are hand-drawn SVG with mouse, touch and keyboard support.
- **Honest gaps.** Internet figures start in 2005 and the others around 1960. For earlier birthdays, the page names the year it uses.

## Sources

World Bank Open Data (CC BY 4.0) and NOAA Global Monitoring Laboratory. Heartbeats, breaths and sleep are estimates based on averages, listed on the page.
