// The eight exam levels as data, and the calls the exam and the drill draw from them.
// What each level covers follows the guitar department's level sheet dated 09/17/03.
// The sheet gives no points or number of calls; those follow the mock exam credited in the README.
// Every call is plain JSON so an exam in progress can be saved and restored.
(function (global) {
  'use strict';
  const T = typeof module !== 'undefined' ? require('./theory.js') : global.GP.theory;

  const KEYS_7_NAMES = { 0: 'C', 2: 'D', 3: 'E♭', 5: 'F', 7: 'G', 9: 'A', 10: 'B♭' };
  const KEYS_7 = [0, 5, 10, 3, 7, 2, 9]; // in the order of the sheet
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

  // The same number always gives the same draw, so a drill question can be rebuilt from its history.
  function seeded(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- what each level asks ----------
  // Every item is a deck. A card is one thing to know, a variant is one way to ask for it, and the
  // key supplies the root. Together they make a call. The exam and the drill both draw from here.
  const TONES = (count) => Array.from({ length: count }, (_, tone) => ({ tone }));
  const INVERSIONS = [0, 1, 2].map((inversion) => ({ inversion }));
  const CHROMATIC_LINES = 300; // different chord orders for the level 8 triads
  const cross = (a, b) => a.flatMap((x) => b.map((y) => ({ ...x, ...y })));

  const DECKS = {
    mainScale: (level) => ({
      cards: [0, 1, 2, 3, 4, 5, 6].map((degree) => ({ type: 'scale', scale: scaleOf(level), octaves: scaleOctaves(level), degree })),
    }),
    secondScale: (level) => ({
      cards: secondScales(level).map((scale) => ({ type: 'scale', scale, octaves: scaleOctaves(level), degree: 0 })),
    }),
    triads(level) {
      if (level === 1) return { cards: triadQualities(level).map((quality) => ({ type: 'triad', quality, inversion: 0 })) };
      if (level === 2) {
        return {
          cards: triadQualities(level).map((quality) => ({ type: 'stringSet', quality })),
          variants: cross(STRING_SETS.map((strings) => ({ strings })), INVERSIONS),
        };
      }
      if (level <= 4) return { cards: triadQualities(level).map((quality) => ({ type: 'spread', quality })), variants: INVERSIONS };
      if (level <= 7) {
        return {
          cards: [2, 3, 4, 5, 6, 7].map((interval) => ({ type: 'cycle', scale: scaleOf(level), root: 'C', interval })),
          variants: cross([{ spread: false }, { spread: true }], INVERSIONS),
        };
      }
      return {
        cards: [false, true].map((spread) => ({ type: 'voiceLead', spread })),
        variants: Array.from({ length: CHROMATIC_LINES }, (_, seed) => ({ inversion: seed % 3, seed })),
      };
    },
    triadArpeggios(level) {
      const octaves = triadOctaves(level);
      const qualities = arpeggioQualities(level).map((quality) => ({ type: 'triadArpeggio', quality, octaves }));
      // One quality from level 5 on, so there the starting tones are what is left to know.
      if (level >= 5) return { cards: cross(qualities, TONES(3)) };
      return { cards: qualities, variants: TONES(level <= 2 ? 1 : 3) };
    },
    chords: (level) => ({
      cards: chordsAsked(level).map(([symbol, formula]) => ({
        type: 'chord', symbol, formula, voicing: level <= 2 ? 'one' : level <= 4 ? 'two' : 'all',
      })),
    }),
    chordArpeggios: (level) => ({
      cards: arpeggiosAsked(level).map(([symbol, formula]) => ({ type: 'chordArpeggio', symbol, formula, octaves: chordOctaves(level) })),
      variants: TONES(level <= 2 ? 1 : 4),
    }),
  };

  const secondScales = (level) => SECOND_SCALE[(level - 1) % 4];
  const scaleOctaves = (level) => (level <= 4 ? 2 : 3);
  const triadQualities = (level) => ({ 3: ['major', 'minor'], 4: ['augmented', 'diminished'] }[level] || QUALITIES);
  const triadOctaves = (level) => [1, 2, 1, 2, 3, 3, 3, 3][level - 1];
  const arpeggioQualities = (level) => (level <= 4 ? QUALITIES : [['major', 'minor', 'augmented', 'diminished'][level - 5]]);
  const chordOctaves = (level) => [1, 1, 1, 1, 2, 2, 3, 3][level - 1];
  const listOf = (level) => (level % 2 ? 'A' : 'B');
  const arpeggiosAsked = (level) => T.CHORDS[listOf(level)].slice(0, T.ARPEGGIO_COUNT[listOf(level)]);
  const chordsAsked = (level) => (level <= 4 ? T.CHORDS[listOf(level)] : arpeggiosAsked(level));
  // Levels 5 and 6 let the student choose the key, so the call names only the chord.
  const studentKey = (item, level) => item === 'chords' && (level === 5 || level === 6);

  const deck = (level, item) => ({ variants: [{}], ...DECKS[item](level) });

  function callFor(level, item, card, variant, pc) {
    const { cards, variants } = deck(level, item);
    const call = { ...cards[card], ...variants[variant] };
    if (call.type === 'voiceLead') call.chords = mixedTriads(level, seeded(call.seed));
    else if (studentKey(item, level)) call.root = null;
    else call.root ||= rootName(level, pc, call.formula || T.TRIADS[call.quality] || T.SCALES[call.scale] || '1');
    return call;
  }

  // Which variants can be asked in a key: an octave above some inversions runs off the neck.
  function playable(level, item, card, pc) {
    const { cards, variants } = deck(level, item);
    const all = variants.map((_, i) => i);
    if (cards[card].type !== 'stringSet') return all;
    return all.filter((variant) => {
      const call = callFor(level, item, card, variant, pc);
      const voicings = T.closeTriads(T.note(call.root), call.quality, call.strings, call.inversion);
      return Math.max(...voicings.flatMap((v) => v.frets)) <= HIGHEST_FRET;
    });
  }

  // Eight triads, two of each quality, never the same quality or root twice running.
  function mixedTriads(level, rng) {
    let qualities;
    do qualities = shuffle([...QUALITIES, ...QUALITIES], rng);
    while (qualities.some((q, i) => i && q === qualities[i - 1]));
    return draw(KEYS_12, 8, rng).map((pc, i) => ({ root: rootName(level, pc, T.TRIADS[qualities[i]]), quality: qualities[i] }));
  }

  // ---------- the mock exam ----------
  // Points add up to 100 at every level. `calls` is how many of each deck's cards are drawn.
  const ITEMS = [
    { id: 'mainScale', section: 'scales', points: 15, calls: () => 2 },
    { id: 'secondScale', section: 'scales', points: 5, calls: (level) => secondScales(level).length },
    { id: 'triads', section: 'triads', points: 15, calls: (level) => ({ 1: 3, 2: 4 }[level] || 2) },
    { id: 'triadArpeggios', section: 'triads', points: 10, calls: () => 2 },
    { id: 'chords', section: 'chords', points: 15, calls: (level) => (level <= 4 ? 4 : 3) },
    { id: 'chordArpeggios', section: 'chords', points: 10, calls: () => 3 },
    { id: 'piece', section: 'performance', points: 20 },
    { id: 'reading', section: 'performance', points: 10 },
  ];

  // Four string sets take one call each, and a pair of cycles is one close and one spread.
  function suitsTurn(item, level, variant, turn) {
    const { strings, spread } = deck(level, item).variants[variant];
    if (strings) return strings === STRING_SETS[turn];
    return spread === undefined || spread === (turn === 1);
  }

  function newCalls(level, id, rng = Math.random) {
    if (id === 'piece') return [];
    if (id === 'reading') return [reading(level, rng)];
    const count = ITEMS.find((i) => i.id === id).calls(level);
    const keys = draw(keysOf(level), count, rng);
    return draw(deck(level, id).cards.map((_, i) => i), count, rng).map((card, turn) => {
      const choices = shuffle(playable(level, id, card, keys[turn]), rng);
      return callFor(level, id, card, choices.find((v) => suitsTurn(id, level, v, turn)), keys[turn]);
    });
  }

  function reading(level, rng) {
    const example = 1 + Math.floor(rng() * 3);
    return level <= 4 ? { type: 'reading', example } : { type: 'reading', example, book: 1 + Math.floor(rng() * 3) };
  }

  function createExam(level, rng = Math.random) {
    return { level, calls: Object.fromEntries(ITEMS.map((i) => [i.id, newCalls(level, i.id, rng)])) };
  }

  const api = {
    LEVELS, ITEMS, STRING_SETS, KEYS_7, KEYS_12,
    scaleOf, secondScales, scaleOctaves, triadQualities, triadOctaves, arpeggioQualities, chordOctaves, listOf, chordsAsked, arpeggiosAsked,
    keysOf, rootName, studentKey, deck, callFor, playable, createExam, newCalls,
  };
  global.GP = Object.assign(global.GP || {}, { exam: api });
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
