# Guitar Proficiency

Practice for a guitar proficiency exam, levels 1 to 8. Drill the seven modes in random keys, then sit a mock exam that calls new scales, triads, chords and arpeggios every time.

![The mode drill showing an answer on the fretboard](docs/drill.png)

It runs in the browser with no account, no server and no build step. The interface is in English and Traditional Chinese, and follows your light or dark setting.

## Why it exists

At a proficiency exam someone says "Dorian ♯11, from C sharp" and you play it. Two things make that hard to practice alone: nobody is there to call things you did not expect, and it is easy to keep playing the modes you already know.

My first version was a flashcard deck with one card for every key, mode and question type, 168 in all. It was the wrong split. Once you know a mode in one key, the other eleven follow quickly, so most of those cards were busywork and the deck hid which mode was the slow one. This version has seven cards, one per mode. The key is only a random condition, and the app tracks how accurate and how fast you are on each mode.

## Using it

**Mode drill**

1. Pick your level. It sets the parent scale: major, melodic minor, harmonic minor or harmonic major.
2. Read the call, such as "C♯ Dorian ♯11" or "4th mode of G♯ harmonic minor". Play it.
3. Press Space to see the notes, the formula, the chord it goes with and the shape on the neck.
4. Rate yourself with 1 to 4. Space again means Good. S skips.

The table underneath shows accuracy, typical answer time and next review for each mode, and flags the slowest.

**Mock exam**

![A level 3 mock exam](docs/exam.png)

Every item draws its own calls. Play one, then open it to check the notes and see every place they fall on the neck. Score yourself out of 100, run the timer if you want pressure, and save the result to compare with the next one. You can redraw a single item or the whole exam, and print it for someone else to call.

## Running it

Download the repository and open `index.html`. That is all it needs.

To serve it locally instead:

```sh
npm start        # python3 -m http.server 8000
```

Links can open a level directly: `index.html#drill-3` or `index.html#exam-5`.

## How it works

| File | What it does |
|---|---|
| `js/theory.js` | Spelling, modes, chords, neck positions and voice leading. Pure functions, no DOM. |
| `js/exam.js` | The eight levels as data, and the generator that draws random calls. |
| `js/scheduler.js` | Spaced repetition for seven cards, plus accuracy and speed. |
| `js/fretboard.js` | Draws the neck as SVG. |
| `js/i18n.js` | Interface text in both languages. |
| `js/app.js` | State, storage and the page itself. |

**Spelling comes from formulas.** Each scale and chord is written once, as text like `1 2 ♭3 ♯4 5 6 ♭7`. The code gives every degree its own letter name first and works out the accidental second, so G♯ harmonic minor gets an F♯♯ and not a G. When a root has two names, the one with fewer accidentals wins.

**The schedule is a small take on SM-2.** Again brings a mode back in a minute. Three Goods, each in a different key, move it to the next day, and the gaps grow from there. When nothing is due, extra practice leans toward the modes you miss or take longest on without changing the schedule. Keys come from a shuffled bag of twelve, so all of them turn up.

**Triads are voice-led by search.** For cycles and the level 8 sequences the code tries every inversion and octave, and keeps the path where the three voices move least.

## Tests

```sh
npm test
```

They need Node 22 or newer and no packages. They check, among other things, that all 28 mode names match their formulas, that a mode and its parent scale share the same notes in all twelve keys, that diatonic cycles keep the common tones they should, and that each level draws only what the level sheet asks for.

## Where the content comes from

- What each level covers, including keys, octaves and minimum tempos, follows a guitar department level sheet dated September 17, 2003. Requirements change, so check the current ones before you test.
- The points and the number of calls per item follow [Berklee Guitar Proficiency Final, Mock Exam](https://claude.ai/artifact/2fq5cFuYVF1ZRn8rno2k2x), a page by another author. No code or text was copied from it.
- Mode names vary between teachers, above all for harmonic major. The formula next to each name is the reference.

The neck maps show where the notes are. Fingerings are up to you, and so are the voicings for four-part chords.

This is an unofficial study tool. It is not affiliated with or endorsed by Berklee College of Music.

## Privacy

Progress is kept in your browser's local storage. The page makes no network requests beyond its own files.

## Credits

Made by [Clancy Lin](https://theclancyjack.art) with Claude Code. The layout started from [Taste Skill](https://github.com/Leonxlnx/taste-skill) by Leonxlnx.

Text is set in [Instrument Sans](https://github.com/Instrument/instrument-sans). The ♭ ♮ ♯ and Δ signs come from [Noto](https://github.com/notofonts), resized to match. Both are under the SIL Open Font License, included in `fonts/`.

Code is released under the [MIT License](LICENSE).
