const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/theory.js');
const E = require('../js/exam.js');
const S = require('../js/scheduler.js');
const D = require('../js/drill.js');

// Asks many questions in a row, marking each one Easy so that every card gets its turn.
function run(level, topic, times, askModes = 'both') {
  const draws = { bag: [], lastKey: null };
  const decks = {};
  const asked = [];
  let last = null;
  for (let i = 0; i < times; i++) {
    const now = Date.UTC(2026, 0, 1) + i * 60e3;
    last = D.next({ level, topic, decks, last, draws, askModes, now });
    (decks[last.deck] ||= {})[last.index] = S.review((decks[last.deck] || {})[last.index], S.EASY, now);
    decks[last.deck][last.index] = S.record(decks[last.deck][last.index], S.EASY, 1000);
    asked.push({ ...last, ...D.describe(last) });
  }
  return asked;
}

test('every item of the exam with a right answer has a deck', () => {
  assert.deepEqual(D.ITEMS, E.ITEMS.map((i) => i.id).filter((id) => !['piece', 'reading'].includes(id)));
  const sizes = {
    1: [7, 1, 4, 4, 14, 7], 2: [7, 1, 4, 4, 12, 6], 3: [7, 1, 2, 4, 14, 7], 4: [7, 2, 2, 4, 12, 6],
    5: [7, 1, 6, 3, 7, 7], 6: [7, 1, 6, 3, 6, 6], 7: [7, 1, 6, 3, 7, 7], 8: [7, 2, 2, 3, 6, 6],
  };
  for (const level of E.LEVELS) assert.deepEqual(D.ITEMS.map((item) => D.cardsIn(level, item).length), sizes[level], `level ${level}`);
});

test('mixing everything reaches every card of the level', () => {
  for (const level of E.LEVELS) {
    const cards = D.cardsIn(level, 'all');
    const seen = new Set(run(level, 'all', cards.length * 3).map((q) => `${q.deck} ${q.index}`));
    assert.equal(seen.size, cards.length, `level ${level}`);
  }
});

test('a topic never strays from its item or its level', () => {
  for (const level of E.LEVELS) {
    for (const item of D.ITEMS) {
      for (const q of run(level, item, 60)) {
        assert.equal(q.item, item);
        assert.equal(q.deck, D.deckId(level, item));
        assert.ok(q.index < D.DECKS[q.deck].cards && q.variant < D.DECKS[q.deck].variants);
        if (q.call) assert.equal(q.level, level);
      }
    }
  }
});

test('keys stay on the level sheet and all of them come up', () => {
  for (const level of E.LEVELS) {
    for (const item of ['secondScale', 'triadArpeggios', 'chordArpeggios']) {
      const roots = new Set(run(level, item, 200).map((q) => T.pitchClass(T.note(q.call.root))));
      assert.deepEqual([...roots].sort((a, b) => a - b), E.keysOf(level).slice().sort((a, b) => a - b), `level ${level} ${item}`);
    }
  }
  assert.ok(run(5, 'chords', 30).every((q) => q.call.root === null));
});

test('drill questions are calls the exam could make', () => {
  const shape = (call) => JSON.stringify(Object.keys(call).sort());
  for (const level of E.LEVELS) {
    for (const item of D.ITEMS.slice(1)) {
      const exam = new Set(Array.from({ length: 30 }, () => E.newCalls(level, item)).flat().map(shape));
      for (const q of run(level, item, 30)) assert.ok(exam.has(shape(q.call)), `level ${level} ${item}`);
    }
  }
});

test('triads on string sets always fit on the neck', () => {
  for (const { call } of run(2, 'triads', 400)) {
    const frets = T.closeTriads(T.note(call.root), call.quality, call.strings, call.inversion).flatMap((v) => v.frets);
    assert.ok(Math.min(...frets) >= 0 && Math.max(...frets) <= 19, JSON.stringify(call));
  }
});

test('a question can be rebuilt from what the history keeps', () => {
  for (const level of E.LEVELS) {
    for (const q of run(level, 'all', 60)) {
      const { deck, index, key, variant } = JSON.parse(JSON.stringify(q));
      const again = D.describe({ deck, index, key, variant });
      assert.deepEqual(again.call || again.mode, q.call || q.mode);
    }
  }
});

test('modes can be asked by name, by degree, or both ways', () => {
  assert.ok(run(1, 'mainScale', 30, 'name').every((q) => !q.byDegree));
  assert.ok(run(1, 'mainScale', 30, 'number').every((q) => q.byDegree));
  assert.equal(new Set(run(1, 'mainScale', 60, 'both').map((q) => q.byDegree)).size, 2);
});
