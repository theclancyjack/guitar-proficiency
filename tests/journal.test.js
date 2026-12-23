const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../js/scheduler.js');
const J = require('../js/journal.js');

const { DECKS } = require('../js/drill.js');

const TODAY = 20800;
const noon = (day) => S.dayStart(day) + 8 * 3600e3;
const answer = (day, more = {}) => ({ at: noon(day), deck: 'major', index: 1, key: 2, variant: 0, rating: S.GOOD, ms: 4000, ...more });
const card = (days, wait, more = {}) => ({ ease: 2.5, days, step: 3, due: S.dayStart(TODAY + wait), reps: 5, lapses: 0, answers: [{ ok: true, ms: 1000 }], ...more });

test('a day adds up answers, remembered ones, time and exams', () => {
  const j = J.empty();
  J.addAnswer(j, answer(TODAY));
  J.addAnswer(j, answer(TODAY, { rating: S.AGAIN, ms: 600e3 }));
  J.addExam(j, noon(TODAY));
  assert.deepEqual(J.on(j, TODAY), { day: TODAY, answers: 2, remembered: 1, ms: 64000, exams: 1 });
  assert.deepEqual(J.on(j, TODAY - 1), { day: TODAY - 1, answers: 0, remembered: 0, ms: 0, exams: 0 });
  assert.deepEqual(J.totals(j), { days: 1, answers: 2, ms: 64000 });
});

test('streaks count back from today or yesterday', () => {
  const j = J.empty();
  assert.deepEqual(J.streaks(j, TODAY), { current: 0, longest: 0 });
  for (const back of [9, 8, 7, 6, 2, 1]) J.addAnswer(j, answer(TODAY - back));
  assert.deepEqual(J.streaks(j, TODAY), { current: 2, longest: 4 });
  J.addExam(j, noon(TODAY));
  assert.deepEqual(J.streaks(j, TODAY), { current: 3, longest: 4 });
  assert.deepEqual(J.streaks(j, TODAY + 2), { current: 0, longest: 4 });
});

test('the forecast puts overdue and unfinished cards on today', () => {
  const cards = [card(3, -2), card(0, 0), card(1, 1), card(9, 9), card(30, 30), null];
  const { counts, later } = J.forecast(cards, TODAY, 14);
  assert.equal(counts.length, 14);
  assert.deepEqual([counts[0], counts[1], counts[9], later], [2, 1, 1, 1]);
});

test('the trend has one point for each day practiced', () => {
  const j = J.empty();
  for (const ms of [2000, 4000, 9000]) J.addAnswer(j, answer(TODAY - 3, { ms }));
  J.addAnswer(j, answer(TODAY, { rating: S.AGAIN }));
  J.addAnswer(j, answer(TODAY - 40));
  j.log.sort((a, b) => a[0] - b[0]);
  assert.deepEqual(J.trend(j, TODAY, 30), [
    { day: TODAY - 3, answers: 3, ms: 4000, remembered: 1 },
    { day: TODAY, answers: 1, ms: 4000, remembered: 0 },
  ]);
});

test('old single answers drop off but the daily totals stay', () => {
  const j = J.empty();
  for (let i = 0; i < 5100; i++) J.addAnswer(j, answer(TODAY - 5100 + i));
  assert.equal(j.log.length, 5000);
  assert.equal(J.totals(j).answers, 5100);
});

test('a backup comes back the way it was saved', () => {
  const journal = J.empty();
  J.addAnswer(journal, answer(TODAY));
  J.addAnswer(journal, answer(TODAY, { deck: 'triads-2', index: 3, variant: 11 }));
  const results = [{ at: 5, level: 3, score: 82.5, elapsed: 60000 }];
  const state = { level: 3, piece: 'A tune', results, drill: { decks: { major: { 1: card(3, 3) }, 'chords-1': { 13: card(9, 4) } } } };
  const back = J.readBackup(J.backup(state, journal, 99), DECKS);
  assert.deepEqual(back, { savedAt: 99, decks: state.drill.decks, results, piece: 'A tune', level: 3, journal });
});

test('damaged or foreign files never get through', () => {
  for (const text of ['', 'not json', 'null', '[]', '{}', '{"app":"other","version":1,"state":{}}']) assert.equal(J.readBackup(text, DECKS), null);
  const messy = JSON.stringify({
    app: 'guitar-proficiency', version: 1, savedAt: 'x',
    state: { level: 99, piece: 7, results: [{ at: 1, level: 3, score: 900, elapsed: 0 }, null], drill: { scales: { major: { 1: { ease: 'x', answers: [] }, 9: card(1, 1) }, other: {} } } },
    journal: { days: { 20800: [1, 1, 'x', 0], bad: [1, 1, 1, 1], 20801: [2, 1, 5, 0] }, log: [[1, 'other', 0, 0, 0, 3, 5], [1, 'major', 7, 0, 0, 3, 5], [1, 'major', 0, 0, 2, 3, 5], [1, 'chords-1', 14, 0, 0, 3, 5], [1, ['major'], 0, 0, 0, 3, 5], [1, 'toString', 0, 0, 0, 3, 5], [1, 'major', 6, 11, 1, 4, 5]] },
  });
  assert.deepEqual(J.readBackup(messy, DECKS), {
    savedAt: null, decks: { major: {} }, results: [], piece: '', level: 1,
    journal: { days: { 20801: [2, 1, 5, 0] }, log: [[1, 'major', 6, 11, 1, 4, 5]] },
  });
});

test('progress saved while the drill covered only modes still opens', () => {
  const scales = { major: { 1: card(3, 3) } };
  assert.deepEqual(J.savedDecks({ scales }), scales);
  const old = JSON.stringify({ app: 'guitar-proficiency', version: 1, savedAt: 9, state: { drill: { scales } }, journal: { days: { 20800: [1, 1, 4000, 0] }, log: [[1, 'major', 1, 2, 1, 3, 4000]] } });
  const back = J.readBackup(old, DECKS);
  assert.deepEqual(back.decks, scales);
  assert.equal(back.journal.log.length, 1);
});
