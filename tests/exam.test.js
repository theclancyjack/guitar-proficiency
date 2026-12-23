const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/theory.js');
const E = require('../js/exam.js');

// Small seeded generator so a failure can be replayed.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const exams = (level, n = 200) => Array.from({ length: n }, (_, i) => E.createExam(level, seeded(i + level * 1000)));

test('points add up to 100', () => {
  assert.equal(E.ITEMS.reduce((sum, i) => sum + i.points, 0), 100);
});

test('every level draws the right number of calls', () => {
  const counts = {
    1: [2, 1, 3, 2, 4, 3, 0, 1], 2: [2, 1, 4, 2, 4, 3, 0, 1], 3: [2, 1, 2, 2, 4, 3, 0, 1], 4: [2, 2, 2, 2, 4, 3, 0, 1],
    5: [2, 1, 2, 2, 3, 3, 0, 1], 6: [2, 1, 2, 2, 3, 3, 0, 1], 7: [2, 1, 2, 2, 3, 3, 0, 1], 8: [2, 2, 2, 2, 3, 3, 0, 1],
  };
  for (const level of E.LEVELS) {
    for (const exam of exams(level, 20)) {
      assert.deepEqual(E.ITEMS.map((i) => exam.calls[i.id].length), counts[level], `level ${level}`);
    }
  }
});

test('levels 1-4 stay in seven keys, levels 5-8 reach all twelve', () => {
  for (const level of E.LEVELS) {
    const roots = new Set(exams(level).flatMap((e) => e.calls.mainScale.map((c) => c.root)));
    if (level <= 4) assert.deepEqual([...roots].sort(), ['A', 'B♭', 'C', 'D', 'E♭', 'F', 'G']);
    else assert.equal(new Set([...roots].map((r) => T.pitchClass(T.note(r)))).size, 12);
  }
});

test('calls inside one item never repeat', () => {
  for (const level of E.LEVELS) {
    for (const exam of exams(level)) {
      for (const calls of Object.values(exam.calls)) {
        assert.equal(new Set(calls.map((c) => JSON.stringify(c))).size, calls.length);
      }
    }
  }
});

test('level 8 mixes two triads of each quality without neighbours repeating', () => {
  for (const exam of exams(8)) {
    for (const { chords } of exam.calls.triads) {
      const q = chords.map((c) => c.quality);
      for (const quality of Object.keys(T.TRIADS)) assert.equal(q.filter((x) => x === quality).length, 2);
      assert.ok(q.every((x, i) => !i || x !== q[i - 1]));
      assert.equal(T.voiceLead(chords.map((c) => ({ root: T.note(c.root), quality: c.quality })), exam.calls.triads[0]).length, 8);
    }
  }
});

test('string-set triads always fit on the neck, and every inversion still comes up', () => {
  const calls = exams(2).flatMap((e) => e.calls.triads);
  for (const c of calls) {
    const frets = T.closeTriads(T.note(c.root), c.quality, c.strings, c.inversion).flatMap((v) => v.frets);
    assert.ok(Math.min(...frets) >= 0 && Math.max(...frets) <= 19, JSON.stringify(c));
  }
  assert.deepEqual([...new Set(calls.map((c) => c.inversion))].sort(), [0, 1, 2]);
});

test('an exam survives being saved and restored', () => {
  const exam = E.createExam(5, seeded(1));
  assert.deepEqual(JSON.parse(JSON.stringify(exam)), exam);
});

// One row per level, copied from the level sheet: scales, octaves, arpeggio octaves, lists.
test('every level matches the level sheet', () => {
  const A7 = ['Maj7', 'min7', '7', 'min7♭5', '7sus4', '7♯5', 'dim7'];
  const A = [...A7, 'Maj6', 'min6', 'min9', '9', '7♭9', '7♯9', '13'];
  const B6 = ['min(Maj7)', 'Maj7♯5', 'Maj7♭5', 'min7♯5', '7♭5', 'dim(Maj7)'];
  const B = [...B6, 'Maj9', 'Maj6/9', 'min9(Maj7)', '7(♭9 ♭13)', '13(♭9)', '9(♭13)'];
  const all = ['augmented', 'diminished', 'major', 'minor'];
  const sheet = {
    1: ['major', ['chromatic'], 2, ['triad'], all, 1, false, all, A, 'one', A7, 1],
    2: ['melodicMinor', ['wholeTone'], 2, ['stringSet'], all, 2, false, all, B, 'one', B6, 1],
    3: ['harmonicMinor', ['diminished'], 2, ['spread'], all, 1, true, ['major', 'minor'], A, 'two', A7, 1],
    4: ['harmonicMajor', ['majorPentatonic', 'minorPentatonic'], 2, ['spread'], all, 2, true, ['augmented', 'diminished'], B, 'two', B6, 1],
    5: ['major', ['chromatic'], 3, ['cycle'], ['major'], 3, true, null, A7, 'all', A7, 2],
    6: ['melodicMinor', ['wholeTone'], 3, ['cycle'], ['minor'], 3, true, null, B6, 'all', B6, 2],
    7: ['harmonicMinor', ['diminished'], 3, ['cycle'], ['augmented'], 3, true, null, A7, 'all', A7, 3],
    8: ['harmonicMajor', ['majorPentatonic', 'minorPentatonic'], 3, ['voiceLead'], ['diminished'], 3, true, null, B6, 'all', B6, 3],
  };
  const unique = (list) => [...new Set(list)].sort();
  for (const level of E.LEVELS) {
    const [scale, second, octaves, triadType, arpQualities, arpOctaves, anyTone, triadQualities, chords, voicing, chordArps, chordArpOctaves] = sheet[level];
    const calls = (id) => exams(level).flatMap((e) => e.calls[id]);
    const at = `level ${level}`;
    assert.deepEqual(unique(calls('mainScale').map((c) => c.scale)), [scale], at);
    assert.equal(unique(calls('mainScale').map((c) => c.degree)).length, 7, at);
    assert.deepEqual(unique(calls('secondScale').map((c) => c.scale)), second, at);
    assert.ok(calls('secondScale').every((c) => c.degree === 0), at);
    assert.equal(unique(calls('secondScale').map((c) => c.root)).length >= (level <= 4 ? 7 : 12), true, at);
    assert.deepEqual(unique([...calls('mainScale'), ...calls('secondScale')].map((c) => c.octaves)), [octaves], at);
    assert.deepEqual(unique(calls('triads').map((c) => c.type)), triadType, at);
    if (triadQualities) assert.deepEqual(unique(calls('triads').map((c) => c.quality)), triadQualities, at);
    assert.deepEqual(unique(calls('triads').map((c) => c.inversion)), level === 1 ? [0] : [0, 1, 2], at);
    assert.deepEqual(unique(calls('triadArpeggios').map((c) => c.quality)), arpQualities, at);
    assert.deepEqual(unique(calls('triadArpeggios').map((c) => c.octaves)), [arpOctaves], at);
    assert.deepEqual(unique(calls('triadArpeggios').map((c) => c.tone)), anyTone ? [0, 1, 2] : [0], at);
    assert.deepEqual(unique(calls('chords').map((c) => c.symbol)), chords.slice().sort(), at);
    assert.deepEqual(unique(calls('chords').map((c) => c.voicing)), [voicing], at);
    assert.equal(calls('chords').every((c) => (c.root === null) === (level === 5 || level === 6)), true, at);
    assert.deepEqual(unique(calls('chordArpeggios').map((c) => c.symbol)), chordArps.slice().sort(), at);
    assert.deepEqual(unique(calls('chordArpeggios').map((c) => c.octaves)), [chordArpOctaves], at);
    assert.deepEqual(unique(calls('chordArpeggios').map((c) => c.tone)), anyTone ? [0, 1, 2, 3] : [0], at);
  }
  for (const level of [5, 6, 7]) {
    const cycles = exams(level).flatMap((e) => e.calls.triads);
    for (const spread of [false, true]) {
      assert.deepEqual(unique(cycles.filter((c) => c.spread === spread).map((c) => c.interval)), [2, 3, 4, 5, 6, 7]);
    }
  }
});
