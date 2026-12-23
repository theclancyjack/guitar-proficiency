// Spaced repetition for a small deck: seven cards, one per mode. The key is never a card;
// it is drawn at random each time, so a mode is only "known" when it holds in any key.
(function (global) {
  'use strict';

  const MINUTE = 60e3;
  const DAY = 864e5;
  const LEARNING = [5 * MINUTE, 10 * MINUTE]; // waits after the first and second Good
  const HARD_FIRST = 3 * MINUTE; // Hard before any Good
  const HISTORY = 20; // answers kept per card, for accuracy and speed
  const AGAIN = 1, HARD = 2, GOOD = 3, EASY = 4;

  const newCard = () => ({ ease: 2.5, days: 0, step: 0, due: 0, reps: 0, lapses: 0, answers: [] });

  // Returns the card after a rating. Three Goods, each in a different key, move it to tomorrow.
  function review(card, rating, now) {
    const c = { ...(card || newCard()), reps: (card ? card.reps : 0) + 1 };
    const learning = c.days === 0;
    if (rating === AGAIN) {
      if (!learning) c.lapses++;
      return { ...c, days: 0, step: 0, ease: Math.max(1.3, c.ease - 0.2), due: now + MINUTE };
    }
    if (learning) {
      c.step += { [HARD]: 0, [GOOD]: 1, [EASY]: 2 }[rating];
      if (c.step <= LEARNING.length) return { ...c, due: now + (c.step ? LEARNING[c.step - 1] : HARD_FIRST) };
      c.days = rating === EASY ? 2 : 1;
      return { ...c, due: now + c.days * DAY };
    }
    const growth = { [HARD]: 1.2, [GOOD]: c.ease, [EASY]: c.ease * 1.3 }[rating];
    c.days = Math.max(c.days * growth, c.days + 1);
    c.ease = Math.max(1.3, c.ease + { [HARD]: -0.15, [GOOD]: 0, [EASY]: 0.15 }[rating]);
    return { ...c, due: now + c.days * DAY };
  }

  // Every answer counts toward accuracy and speed, scheduled or not.
  function record(card, rating, ms) {
    const c = card || newCard();
    return { ...c, answers: [...c.answers, { ok: rating > AGAIN, ms }].slice(-HISTORY) };
  }

  // What to ask next: due cards, then new ones, then cards still being learned,
  // then extra practice weighted toward the weakest. Never the same mode twice running.
  function next(cards, count, last, now, rng = Math.random) {
    const ids = Array.from({ length: count }, (_, i) => i).filter((i) => i !== last);
    const byDue = (a, b) => cards[a].due - cards[b].due;
    const due = ids.filter((i) => scheduled(cards[i]) && cards[i].due <= now).sort(byDue);
    if (due.length) return { index: due[0], kind: 'review' };
    const fresh = ids.filter((i) => !scheduled(cards[i]));
    if (fresh.length) return { index: fresh[Math.floor(rng() * fresh.length)], kind: 'new' };
    const learning = ids.filter((i) => cards[i].days === 0).sort(byDue);
    if (learning.length) return { index: learning[0], kind: 'review' };
    return { index: weighted(ids, cards, rng), kind: 'extra' };
  }
  const scheduled = (card) => Boolean(card && card.reps);

  function weighted(ids, cards, rng) {
    const slowest = Math.max(1, ...ids.map((i) => typicalTime(cards[i]) || 0));
    const weights = ids.map((i) => 0.5 + 3 * (1 - accuracy(cards[i])) + (typicalTime(cards[i]) || 0) / slowest);
    let left = rng() * weights.reduce((a, b) => a + b, 0);
    for (let k = 0; k < ids.length; k++) if ((left -= weights[k]) <= 0) return ids[k];
    return ids[ids.length - 1];
  }

  function accuracy(card) {
    if (!card || !card.answers.length) return null;
    return card.answers.filter((a) => a.ok).length / card.answers.length;
  }

  // Median of the last ten, so one coffee break does not skew it.
  function typicalTime(card) {
    const times = card ? card.answers.slice(-10).map((a) => a.ms).sort((a, b) => a - b) : [];
    if (!times.length) return null;
    const mid = times.length >> 1;
    return times.length % 2 ? times[mid] : (times[mid - 1] + times[mid]) / 2;
  }

  // The mode that takes longest, once at least two have three answers to compare.
  function slowest(cards, count) {
    const ready = Array.from({ length: count }, (_, i) => i).filter((i) => cards[i] && cards[i].answers.length >= 3);
    if (ready.length < 2) return null;
    return ready.reduce((a, b) => (typicalTime(cards[b]) > typicalTime(cards[a]) ? b : a));
  }

  // Keys come from a shuffled bag of twelve, and never repeat across the seam.
  function nextKey(bag, last, rng = Math.random) {
    let left = bag.slice();
    if (!left.length) {
      left = Array.from({ length: 12 }, (_, i) => i);
      for (let i = 11; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [left[i], left[j]] = [left[j], left[i]];
      }
      if (left[11] === last) left.reverse();
    }
    const key = left.pop();
    return { key, bag: left };
  }

  const api = { MINUTE, DAY, AGAIN, HARD, GOOD, EASY, review, record, next, nextKey, accuracy, typicalTime, slowest };
  global.GP = Object.assign(global.GP || {}, { scheduler: api });
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
