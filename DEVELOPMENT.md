# Development

Plain HTML, CSS and JavaScript, with no build step and no packages. The [demo](https://theclancyjack.github.io/guitar-proficiency/) is this repository served by GitHub Pages, so a push to `main` updates it.

## Running it

Open `index.html`, or serve the folder:

```sh
npm start        # python3 -m http.server 8000
```

Links can open a level or page directly: `index.html#drill-3`, `index.html#exam-5` or `index.html#progress`.

## How it works

| File | What it does |
|---|---|
| `js/theory.js` | Spelling, modes, chords, neck positions and voice leading. Pure functions, no DOM. |
| `js/exam.js` | The eight levels as data, and the generator that draws random calls. |
| `js/scheduler.js` | Spaced repetition for seven cards, plus accuracy and speed. |
| `js/journal.js` | The learning record: daily totals, streaks, forecast, trends, and reading and writing backups. |
| `js/dom.js` | Two helpers that build HTML and SVG elements. |
| `js/fretboard.js` | Draws the neck as SVG. |
| `js/charts.js` | The calendar, bar and line charts, readable by pointer, touch or arrow keys. |
| `js/progress.js` | The progress page. |
| `js/i18n.js` | Interface text in both languages. |
| `js/app.js` | State, storage and the page itself. |

**Spelling comes from formulas.** Each scale and chord is written once, as text like `1 2 ♭3 ♯4 5 6 ♭7`. The code gives every degree its own letter name first and works out the accidental second, so G♯ harmonic minor gets an F♯♯ and not a G. When a root has two names, the one with fewer accidentals wins.

**The schedule is a small take on SM-2.** Again brings a mode back in a minute. Three Goods, each in a different key, move it to the next day, and the gaps grow from there. Days turn over at 4 am local time, and a review opens at the start of its day. When nothing is due, extra practice leans toward the modes you miss or take longest on without changing the schedule. Keys come from a shuffled bag of twelve, so all of them turn up.

**The record is two entries in local storage.** One holds settings, cards and exam results. The other holds a total for every day, kept for good, and the last 5,000 answers. A backup is both in one JSON file, and restoring one keeps only fields of the expected shape.

**Triads are voice-led by search.** For cycles and the level 8 sequences the code tries every inversion and octave, and keeps the path where the three voices move least.

## Tests

```sh
npm test
```

They need Node 22 or newer and no packages. They check, among other things, that all 28 mode names match their formulas, that a mode and its parent scale share the same notes in all twelve keys, that diatonic cycles keep the common tones they should, that each level draws only what the level sheet asks for, that streaks and due dates hold across the 4 am line and daylight saving, and that a damaged or unrelated backup file cannot get in.
