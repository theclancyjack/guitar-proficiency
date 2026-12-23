const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../js/scheduler.js');

const NOW = 1_700_000_000_000;

test('three Goods graduate a new card to tomorrow', () => {
  let c = S.review(null, S.GOOD, NOW);
  assert.equal(c.due - NOW, 5 * S.MINUTE);
  c = S.review(c, S.GOOD, NOW);
  assert.equal(c.due - NOW, 10 * S.MINUTE);
  c = S.review(c, S.GOOD, NOW);
  assert.equal(c.due, S.dayStart(S.dayNumber(NOW) + 1));
  assert.ok(S.review(c, S.GOOD, NOW).days > c.days);
});

test('a practice day runs from 4 am to 4 am', () => {
  const at = (...when) => new Date(2026, 11, ...when).getTime();
  const evening = S.dayNumber(at(22, 21, 0));
  assert.equal(S.dayNumber(at(23, 3, 59)), evening);
  assert.equal(S.dayNumber(at(23, 4, 0)), evening + 1);
  assert.equal(S.dayStart(evening + 1), at(23, 4));
  // Learned late at night, due from the next morning.
  const learned = [1, 2, 3].reduce((c) => S.review(c, S.GOOD, at(22, 23, 30)), null);
  assert.equal(learned.due, at(23, 4));
});

test('days stay whole when the clocks change', () => {
  for (let day = 20000; day < 21000; day++) assert.equal(S.dayNumber(S.dayStart(day)), day);
});

test('stages follow the gap between reviews', () => {
  const card = (days) => ({ ease: 2.5, days, step: 3, due: 0, reps: 5, lapses: 0, answers: [] });
  assert.deepEqual([null, card(0), card(20), card(21)].map(S.stage), ['new', 'learning', 'young', 'mature']);
});

test('Again sends a known card back to one minute and counts a lapse', () => {
  const known = { ease: 2.5, days: 6, step: 3, due: 0, reps: 5, lapses: 0, answers: [] };
  const c = S.review(known, S.AGAIN, NOW);
  assert.deepEqual([c.days, c.step, c.lapses, c.due - NOW], [0, 0, 1, S.MINUTE]);
  assert.equal(known.days, 6, 'the original card is untouched');
});

test('better ratings never come back sooner', () => {
  const cards = [null, { ease: 2.5, days: 0, step: 2, due: 0, reps: 2, lapses: 0, answers: [] }, { ease: 1.3, days: 4, step: 3, due: 0, reps: 5, lapses: 0, answers: [] }];
  for (const card of cards) {
    const due = [1, 2, 3, 4].map((r) => S.review(card, r, NOW).due);
    assert.deepEqual(due, due.slice().sort((a, b) => a - b));
  }
});

test('a session meets all seven modes and never asks one twice running', () => {
  const cards = {};
  let last = -1, now = NOW;
  const seen = [];
  for (let i = 0; i < 300; i++) {
    const { index, kind } = S.next(cards, 7, last, now);
    assert.notEqual(index, last);
    if (kind !== 'extra') cards[index] = S.review(cards[index], S.GOOD, now);
    cards[index] = S.record(cards[index], S.GOOD, 4000);
    seen.push(index);
    last = index;
    now += 10_000;
  }
  assert.equal(new Set(seen.slice(0, 40)).size, 7);
});

test('extra practice leans toward the weakest mode', () => {
  const card = (ok) => ({ ease: 2.5, days: 9, step: 3, due: NOW * 2, reps: 9, lapses: 0, answers: Array(10).fill({ ok, ms: 4000 }) });
  const cards = Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((i) => [i, card(i !== 4)]));
  const hits = Array(7).fill(0);
  for (let i = 0; i < 2000; i++) hits[S.next(cards, 7, 0, NOW).index]++;
  assert.equal(hits[0], 0);
  assert.ok(hits[4] > 2 * Math.max(hits[1], hits[2], hits[3], hits[5], hits[6]));
});

test('accuracy, typical time and the slowest mode', () => {
  let a = null, b = null;
  for (const ms of [2000, 3000, 90000]) a = S.record(a, S.GOOD, ms);
  for (const ms of [5000, 6000, 7000]) b = S.record(b, ms === 6000 ? S.AGAIN : S.HARD, ms);
  assert.equal(S.typicalTime(a), 3000);
  assert.equal(S.accuracy(b), 2 / 3);
  assert.equal(S.slowest({ 0: a, 3: b }, 7), 3);
  assert.equal(S.slowest({ 0: a }, 7), null);
});

test('twelve keys come up once each before any repeats', () => {
  let bag = [], last = null;
  for (let round = 0; round < 50; round++) {
    const keys = [];
    for (let i = 0; i < 12; i++) {
      const drawn = S.nextKey(bag, last);
      assert.notEqual(drawn.key, last);
      ({ bag } = drawn);
      last = drawn.key;
      keys.push(last);
    }
    assert.equal(new Set(keys).size, 12);
  }
});
