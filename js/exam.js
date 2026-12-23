// The eight exam levels as data, and a generator that draws random calls from them.
// What each level covers follows the guitar department's level sheet dated 09/17/03.
// The sheet gives no points or number of calls; those follow the mock exam credited in the README.
// Every call is plain JSON so an exam in progress can be saved and restored.
(function (global) {
  'use strict';
  const T = global.GP ? global.GP.theory : require('./theory.js');

  const KEYS_7_NAMES = { 0: 'C', 2: 'D', 3: 'E♭', 5: 'F', 7: 'G', 9: 'A', 10: 'B♭' };
  const KEYS_7 = Object.keys(KEYS_7_NAMES).map(Number);
  const KEYS_12 = Array.from({ length: 12 }, (_, i) => i);
  const HIGHEST_FRET = 19;
  const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8];
  const MAIN_SCALE = ['major', 'melodicMinor', 'harmonicMinor', 'harmonicMajor'];
  const SECOND_SCALE = [['chromatic'], ['wholeTone'], ['diminished'], ['majorPentatonic', 'minorPentatonic']];
  const STRING_SETS = [[3, 4, 5], [2, 3, 4], [1, 2, 3], [0, 1, 2]]; // ③②① down to ⑥⑤④
  const QUALITIES = ['major', 'minor', 'diminished', 'augmented'];

  const scaleOf = (level) => MAIN_SCALE[(level - 1) % 4];
  const keysOf = (level) => (level <= 4 ? KEYS_7 : KEYS_12);

  // ---------- random helpers ----------
  function shuffle(list, rng) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const draw = (list, n, rng) => shuffle(list, rng).slice(0, n);
  // Levels 1-4 name their seven keys with flats; the full twelve take the easier spelling.
  const rootName = (level, pc, formula) =>
    (level <= 4 ? KEYS_7_NAMES[pc] : T.noteName(T.rootFor(pc, formula)));

  // ---------- one builder per exam item ----------
  function mainScale(level, rng) {
    const scale = scaleOf(level);
    const octaves = level <= 4 ? 2 : 3;
    const degrees = draw([0, 1, 2, 3, 4, 5, 6], 2, rng);
    return draw(keysOf(level), 2, rng).map((pc, i) => ({
      type: 'scale', scale, octaves, root: rootName(level, pc, T.SCALES[scale]), degree: degrees[i],
    }));
  }

  function secondScale(level, rng) {
    const scales = SECOND_SCALE[(level - 1) % 4];
    const octaves = level <= 4 ? 2 : 3;
    return draw(keysOf(level), scales.length, rng).map((pc, i) => ({
      type: 'scale', scale: scales[i], octaves, degree: 0,
      root: scales[i] === 'chromatic' ? rootName(level, pc, '1') : rootName(level, pc, T.SCALES[scales[i]]),
    }));
  }

  function triads(level, rng) {
    const keys = keysOf(level);
    if (level === 1) {
      const qualities = draw(QUALITIES, 3, rng);
      return draw(keys, 3, rng).map((pc, i) => triadCall(level, 'triad', pc, qualities[i], { inversion: 0 }));
    }
    if (level === 2) {
      const qualities = shuffle(QUALITIES, rng);
      return draw(keys, 4, rng).map((pc, i) => {
        const call = triadCall(level, 'stringSet', pc, qualities[i], { strings: STRING_SETS[i] });
        const reachable = [0, 1, 2].filter((inversion) => topFret({ ...call, inversion }) <= HIGHEST_FRET);
        return { ...call, inversion: shuffle(reachable, rng)[0] };
      });
    }
    if (level <= 4) {
      const qualities = level === 3 ? ['major', 'minor'] : ['augmented', 'diminished'];
      return draw(keys, 2, rng).map((pc, i) => triadCall(level, 'spread', pc, qualities[i], {
        inversion: Math.floor(rng() * 3),
      }));
    }
    if (level <= 7) {
      return draw([2, 3, 4, 5, 6, 7], 2, rng).map((interval, i) => ({
        type: 'cycle', scale: scaleOf(level), root: 'C', interval, spread: i === 1, inversion: Math.floor(rng() * 3),
      }));
    }
    return [false, true].map((spread) => ({
      type: 'voiceLead', spread, inversion: Math.floor(rng() * 3), chords: mixedTriads(level, rng),
    }));
  }

  // An octave above some inversions runs off the neck, so those are never called.
  const topFret = ({ root, quality, strings, inversion }) =>
    Math.max(...T.closeTriads(T.note(root), quality, strings, inversion).flatMap((v) => v.frets));

  function triadCall(level, type, pc, quality, extra) {
    return { type, quality, root: rootName(level, pc, T.TRIADS[quality]), ...extra };
  }

  // Eight triads, two of each quality, never the same quality or root twice running.
  function mixedTriads(level, rng) {
    let qualities;
    do qualities = shuffle([...QUALITIES, ...QUALITIES], rng);
    while (qualities.some((q, i) => i && q === qualities[i - 1]));
    return draw(KEYS_12, 8, rng).map((pc, i) => ({ root: rootName(level, pc, T.TRIADS[qualities[i]]), quality: qualities[i] }));
  }

  function triadArpeggios(level, rng) {
    const octaves = [1, 2, 1, 2, 3, 3, 3, 3][level - 1];
    const anyTone = level >= 3;
    const only = { 5: 'major', 6: 'minor', 7: 'augmented', 8: 'diminished' }[level];
    const qualities = only ? [only, only] : draw(QUALITIES, 2, rng);
    return draw(keysOf(level), 2, rng).map((pc, i) => triadCall(level, 'triadArpeggio', pc, qualities[i], {
      octaves, tone: anyTone ? Math.floor(rng() * 3) : 0,
    }));
  }

  const listOf = (level) => (level % 2 ? 'A' : 'B');

  function chords(level, rng) {
    const list = listOf(level);
    // Levels 5 and 6 let the student choose the key, so the call names only the chord.
    const studentKey = level === 5 || level === 6;
    const pool = level <= 4 ? T.CHORDS[list] : T.CHORDS[list].slice(0, T.ARPEGGIO_COUNT[list]);
    const count = level <= 4 ? 4 : 3;
    const keys = draw(keysOf(level), count, rng);
    return draw(pool, count, rng).map(([symbol, formula], i) => ({
      type: 'chord', symbol, formula, root: studentKey ? null : rootName(level, keys[i], formula),
      voicing: level <= 2 ? 'one' : level <= 4 ? 'two' : 'all',
    }));
  }

  function chordArpeggios(level, rng) {
    const list = listOf(level);
    const octaves = [1, 1, 1, 1, 2, 2, 3, 3][level - 1];
    const anyTone = level >= 3;
    const keys = draw(keysOf(level), 3, rng);
    return draw(T.CHORDS[list].slice(0, T.ARPEGGIO_COUNT[list]), 3, rng).map(([symbol, formula], i) => ({
      type: 'chordArpeggio', symbol, formula, octaves,
      root: rootName(level, keys[i], formula), tone: anyTone ? Math.floor(rng() * 4) : 0,
    }));
  }

  function reading(level, rng) {
    const example = 1 + Math.floor(rng() * 3);
    return [level <= 4 ? { type: 'reading', example } : { type: 'reading', example, book: 1 + Math.floor(rng() * 3) }];
  }

  // Points add up to 100 at every level.
  const ITEMS = [
    { id: 'mainScale', section: 'scales', points: 15, build: mainScale },
    { id: 'secondScale', section: 'scales', points: 5, build: secondScale },
    { id: 'triads', section: 'triads', points: 15, build: triads },
    { id: 'triadArpeggios', section: 'triads', points: 10, build: triadArpeggios },
    { id: 'chords', section: 'chords', points: 15, build: chords },
    { id: 'chordArpeggios', section: 'chords', points: 10, build: chordArpeggios },
    { id: 'piece', section: 'performance', points: 20, build: () => [] },
    { id: 'reading', section: 'performance', points: 10, build: reading },
  ];

  function newCalls(level, itemId, rng = Math.random) {
    return ITEMS.find((i) => i.id === itemId).build(level, rng);
  }

  function createExam(level, rng = Math.random) {
    return { level, calls: Object.fromEntries(ITEMS.map((i) => [i.id, i.build(level, rng)])) };
  }

  const api = { LEVELS, ITEMS, STRING_SETS, scaleOf, listOf, createExam, newCalls };
  global.GP = Object.assign(global.GP || {}, { exam: api });
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
