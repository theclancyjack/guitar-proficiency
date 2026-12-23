// Pure music theory: spelling, scales, modes, chords, neck positions, voice leading.
// No DOM. Loads as a plain script in the browser and with require() in Node.
(function (global) {
  'use strict';

  const LETTERS = 'CDEFGAB';
  const NATURAL = [0, 2, 4, 5, 7, 9, 11];
  const mod = (n, m) => ((n % m) + m) % m;

  // ---------- notes ----------
  // A note is { letter: 0-6, acc: semitones away from the natural letter }.
  const accidental = (n) => (n < 0 ? '♭'.repeat(-n) : '♯'.repeat(n));
  const signed = (n) => mod(n + 6, 12) - 6;

  function note(name) {
    const letter = LETTERS.indexOf(name[0]);
    if (letter < 0) throw new Error('Unknown note: ' + name);
    let acc = 0;
    for (const c of name.slice(1)) acc += c === '♯' ? 1 : c === '♭' ? -1 : NaN;
    if (Number.isNaN(acc)) throw new Error('Unknown note: ' + name);
    return { letter, acc };
  }
  const noteName = (n) => LETTERS[n.letter] + accidental(n.acc);
  const pitchClass = (n) => mod(NATURAL[n.letter] + n.acc, 12);

  // ---------- formulas ----------
  // "1 2 ♭3 ♯4" is the one source for every scale and chord in the app.
  function parseFormula(text) {
    return text.split(' ').map((label) => {
      const degree = parseInt(label.replace(/[♭♯]/g, ''), 10);
      const alter = (label.match(/♯/g) || []).length - (label.match(/♭/g) || []).length;
      const semitones = NATURAL[(degree - 1) % 7] + 12 * Math.floor((degree - 1) / 7) + alter;
      return { label, degree, semitones };
    });
  }

  function spell(root, formula) {
    return parseFormula(formula).map(({ label, degree, semitones }) => {
      const letter = (root.letter + degree - 1) % 7;
      const acc = signed(pitchClass(root) + semitones - NATURAL[letter]);
      const n = { letter, acc };
      return { label, semitones, note: n, name: noteName(n), pc: pitchClass(n) };
    });
  }

  // Fewer accidentals reads easier; double accidentals cost extra.
  const spellingCost = (tones) =>
    tones.reduce((sum, t) => sum + Math.abs(t.note.acc) + (Math.abs(t.note.acc) > 1 ? 3 : 0), 0);

  function namesFor(pc) {
    const all = [];
    for (let letter = 0; letter < 7; letter++) {
      const acc = signed(pc - NATURAL[letter]);
      if (Math.abs(acc) <= 1) all.push({ letter, acc });
    }
    const natural = all.filter((n) => n.acc === 0);
    return natural.length ? natural : all;
  }

  // The most readable name for a root, given what will be built on it.
  function rootFor(pc, formula) {
    return namesFor(pc)
      .map((n) => ({ n, cost: spellingCost(spell(n, formula)) }))
      .sort((a, b) => a.cost - b.cost || a.n.acc - b.n.acc)[0].n;
  }

  // ---------- scales and modes ----------
  const SCALES = {
    major: '1 2 3 4 5 6 7',
    melodicMinor: '1 2 ♭3 4 5 6 7',
    harmonicMinor: '1 2 ♭3 4 5 ♭6 7',
    harmonicMajor: '1 2 3 4 5 ♭6 7',
    wholeTone: '1 2 3 ♯4 ♯5 ♭7',
    diminished: '1 2 ♭3 4 ♭5 ♭6 6 7',
    majorPentatonic: '1 2 3 5 6',
    minorPentatonic: '1 2 ♭3 5 6',
  };

  const MODES = {
    major: [
      ['Ionian', 'Δ7'], ['Dorian', '−7'], ['Phrygian', '−7'], ['Lydian', 'Δ7'],
      ['Mixolydian', '7'], ['Aeolian', '−7'], ['Locrian', '−7♭5'],
    ],
    melodicMinor: [
      ['Melodic Minor', '−Δ7'], ['Dorian ♭9', '−7'], ['Lydian ♯5', 'Δ7♯5'], ['Lydian ♭7', '7'],
      ['Mixolydian ♭13', '7'], ['Locrian ♮9', '−7♭5'], ['Altered', '−7♭5'],
    ],
    harmonicMinor: [
      ['Harmonic Minor', '−Δ7'], ['Locrian ♮13', '−7♭5'], ['Ionian ♯5', 'Δ7♯5'], ['Dorian ♯11', '−7'],
      ['Mixolydian ♭9 ♭13', '7'], ['Lydian ♯9', 'Δ7'], ['Altered ♭♭7', '°7'],
    ],
    harmonicMajor: [
      ['Harmonic Major', 'Δ7'], ['Dorian ♭5', '−7♭5'], ['Phrygian ♭4', '−7'], ['Lydian ♭3', '−Δ7'],
      ['Mixolydian ♭9', '7'], ['Lydian ♯9 ♯5', 'Δ7♯5'], ['Locrian ♭♭7', '°7'],
    ],
  };

  const rotate = (list, by) => list.slice(by).concat(list.slice(0, by));

  // Interval formula of the nth mode (index 0-6), measured from its own root.
  function modeFormula(scale, index) {
    const steps = parseFormula(SCALES[scale]).map((s) => s.semitones);
    return rotate(steps, index)
      .map((s, i) => accidental(signed(mod(s - steps[index], 12) - NATURAL[i])) + (i + 1))
      .join(' ');
  }

  // One drill question: a mode on a given root, with its parent scale spelled.
  function modeOnRoot(scale, index, rootPc) {
    const formula = modeFormula(scale, index);
    const root = rootFor(rootPc, formula);
    return describeMode(scale, index, root);
  }

  // The same, asked from the parent scale: "4th mode of G harmonic minor".
  function modeOfParent(scale, index, parentPc) {
    const parent = rootFor(parentPc, SCALES[scale]);
    return describeMode(scale, index, spell(parent, SCALES[scale])[index].note);
  }

  function describeMode(scale, index, root) {
    const formula = modeFormula(scale, index);
    const tones = spell(root, formula);
    const [name, chord] = MODES[scale][index];
    return { scale, index, name, chord, formula, root: noteName(root), parent: tones[(7 - index) % 7].name, tones };
  }

  // ---------- chords ----------
  const TRIADS = { major: '1 3 5', minor: '1 ♭3 5', diminished: '1 ♭3 ♭5', augmented: '1 3 ♯5' };

  // [symbol, formula]; the first seven of A and six of B are also played as arpeggios.
  const CHORDS = {
    A: [
      ['Maj7', '1 3 5 7'], ['min7', '1 ♭3 5 ♭7'], ['7', '1 3 5 ♭7'], ['min7♭5', '1 ♭3 ♭5 ♭7'],
      ['7sus4', '1 4 5 ♭7'], ['7♯5', '1 3 ♯5 ♭7'], ['dim7', '1 ♭3 ♭5 ♭♭7'], ['Maj6', '1 3 5 6'],
      ['min6', '1 ♭3 5 6'], ['min9', '1 ♭3 5 ♭7 9'], ['9', '1 3 5 ♭7 9'], ['7♭9', '1 3 5 ♭7 ♭9'],
      ['7♯9', '1 3 5 ♭7 ♯9'], ['13', '1 3 5 ♭7 9 13'],
    ],
    B: [
      ['min(Maj7)', '1 ♭3 5 7'], ['Maj7♯5', '1 3 ♯5 7'], ['Maj7♭5', '1 3 ♭5 7'], ['min7♯5', '1 ♭3 ♯5 ♭7'],
      ['7♭5', '1 3 ♭5 ♭7'], ['dim(Maj7)', '1 ♭3 ♭5 7'], ['Maj9', '1 3 5 7 9'], ['Maj6/9', '1 3 5 6 9'],
      ['min9(Maj7)', '1 ♭3 5 7 9'], ['7(♭9 ♭13)', '1 3 5 ♭7 ♭9 ♭13'], ['13(♭9)', '1 3 5 ♭7 ♭9 13'],
      ['9(♭13)', '1 3 5 ♭7 9 ♭13'],
    ],
  };
  const ARPEGGIO_COUNT = { A: 7, B: 6 };

  // ---------- the neck ----------
  const TUNING = [40, 45, 50, 55, 59, 64]; // MIDI, 6th string first
  const LAST_FRET = 15;

  // Every place the given tones appear between two frets.
  function neckMap(tones, from = 0, to = LAST_FRET, strings = [0, 1, 2, 3, 4, 5]) {
    const dots = [];
    for (const string of strings) {
      for (let fret = from; fret <= to; fret++) {
        const tone = tones.find((t) => t.pc === mod(TUNING[string] + fret, 12));
        if (tone) dots.push({ string, fret, label: tone.label, name: tone.name, root: tone.label === '1' });
      }
    }
    return dots;
  }

  // One position: root on the 6th string under the index finger, five frets wide.
  function modePosition(tones) {
    const first = mod(tones[0].pc - TUNING[0], 12) || 12;
    const start = TUNING[0] + first;
    const dots = [];
    for (let pitch = start; pitch <= TUNING[5] + first + 4; pitch++) {
      const tone = tones.find((t) => t.pc === mod(pitch, 12));
      if (!tone) continue;
      let string = 5;
      while (string > 0 && pitch - TUNING[string] < first) string--;
      dots.push({ string, fret: pitch - TUNING[string], label: tone.label, name: tone.name, root: tone.label === '1' });
    }
    return { from: first, to: first + 4, dots };
  }

  // ---------- triad voicings ----------
  const INVERSIONS = ['root', 'first', 'second'];

  // Close triads on three neighbouring strings: the lowest playable voicing in the
  // given inversion, then up through every inversion to the octave (four voicings).
  function closeTriads(root, quality, strings, inversion) {
    const tones = spell(root, TRIADS[quality]);
    const found = [];
    for (let low = TUNING[strings[0]]; found.length < 4; low++) {
      const at = tones.findIndex((t) => t.pc === mod(low, 12));
      if (at < 0 || (!found.length && at !== inversion)) continue;
      const voices = rotate(tones, at);
      const pitches = [low];
      for (const v of voices.slice(1)) pitches.push(pitches[pitches.length - 1] + mod(v.pc - pitches[pitches.length - 1], 12));
      const frets = pitches.map((p, i) => p - TUNING[strings[i]]);
      if (frets.every((f) => f >= 0)) found.push({ inversion: at, voices, pitches, frets, strings });
    }
    return found;
  }

  // Voices low to high. A spread triad is a close one with the middle voice up an octave.
  function triadShapes(tones, spread) {
    const shapes = [];
    for (let inversion = 0; inversion < 3; inversion++) {
      const [a, b, c] = rotate(tones, inversion);
      for (let low = 40 + mod(a.pc - 40, 12); low <= 76; low += 12) {
        const mid = low + mod(b.pc - low, 12);
        const top = mid + mod(c.pc - mid, 12);
        const shape = spread
          ? { inversion, voices: [a, c, b], pitches: [low, top, mid + 12] }
          : { inversion, voices: [a, b, c], pitches: [low, mid, top] };
        if (shape.pitches[2] <= TUNING[5] + 19) shapes.push(shape);
      }
    }
    return shapes;
  }

  // How often a line changes direction; fewer is smoother.
  function turns(line) {
    const total = (shape) => shape.pitches.reduce((a, b) => a + b, 0);
    const directions = line.slice(1).map((shape, i) => Math.sign(total(shape) - total(line[i])));
    return directions.filter((d, i) => i && d !== directions[i - 1]).length;
  }

  const distance = (a, b) => a.reduce((sum, p, i) => sum + Math.abs(p - b[i]), 0);

  // Connect triads by moving each voice as little as possible. Every playable
  // starting octave is tried; the one that keeps the whole line smoothest wins.
  function voiceLead(chords, { spread, inversion }) {
    const middle = 57;
    const shapesOf = chords.map(({ root, quality }) => triadShapes(spell(root, TRIADS[quality]), spread));
    const lines = shapesOf[0].filter((s) => s.inversion === inversion).map((start) => {
      const line = [start];
      let moved = 0;
      for (const shapes of shapesOf.slice(1)) {
        const last = line[line.length - 1];
        const next = shapes.reduce((best, s) =>
          distance(s.pitches, last.pitches) < distance(best.pitches, last.pitches) ? s : best);
        moved += distance(next.pitches, last.pitches);
        line.push(next);
      }
      return { line, moved, turns: turns(line), offCentre: Math.abs(line[0].pitches[1] - middle) };
    });
    const { line } = lines.sort((a, b) => a.moved - b.moved || a.turns - b.turns || a.offCentre - b.offCentre)[0];
    return line.map((s, i) => ({ ...s, root: noteName(chords[i].root), quality: chords[i].quality }));
  }

  function triadQuality(tones) {
    const shape = [mod(tones[1].pc - tones[0].pc, 12), mod(tones[2].pc - tones[0].pc, 12)].join();
    return { '4,7': 'major', '3,7': 'minor', '3,6': 'diminished', '4,8': 'augmented' }[shape];
  }

  // Eight diatonic triads whose roots move up by the cycle interval, ending where they began.
  function cycle(rootName, scale, interval) {
    const tones = spell(note(rootName), SCALES[scale]);
    return Array.from({ length: 8 }, (_, i) => {
      const at = (i * (interval - 1)) % 7;
      const triad = [0, 2, 4].map((step) => tones[(at + step) % 7]);
      return { root: triad[0].note, quality: triadQuality(triad) };
    });
  }

  const api = {
    SCALES, MODES, TRIADS, CHORDS, ARPEGGIO_COUNT, TUNING, LAST_FRET, INVERSIONS,
    note, noteName, pitchClass, spell, rootFor, modeFormula, modeOnRoot, modeOfParent,
    neckMap, modePosition, closeTriads, voiceLead, cycle, mod,
  };
  global.GP = Object.assign(global.GP || {}, { theory: api });
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
