// What the drill asks: every item of the exam that has a right answer, one small deck per item.
// Modes are shared by the two levels that use the same scale. Every other deck belongs to one level.
(function (global) {
  'use strict';
  const node = typeof module !== 'undefined';
  const T = node ? require('./theory.js') : global.GP.theory;
  const E = node ? require('./exam.js') : global.GP.exam;
  const S = node ? require('./scheduler.js') : global.GP.scheduler;

  const ITEMS = ['mainScale', 'secondScale', 'triads', 'triadArpeggios', 'chords', 'chordArpeggios'];
  const TOPICS = ['all', ...ITEMS];
  const BY_NAME = 0, BY_DEGREE = 1; // the two ways to ask for a mode: "D Dorian", "2nd mode of C major"

  const deckId = (level, item) => (item === 'mainScale' ? E.scaleOf(level) : `${item}-${level}`);

  // Every deck there can be, with its size: what a saved card or answer has to fit.
  const DECKS = {};
  for (const level of E.LEVELS) {
    for (const item of ITEMS) {
      const { cards, variants } = E.deck(level, item);
      DECKS[deckId(level, item)] ||= { level, item, cards: cards.length, variants: item === 'mainScale' ? 2 : variants.length };
    }
  }

  // The cards a topic covers, as places in the saved decks.
  const cardsIn = (level, topic) => (topic === 'all' ? ITEMS : [topic]).flatMap((item) =>
    Array.from({ length: DECKS[deckId(level, item)].cards }, (_, index) => ({ deck: deckId(level, item), item, index })));

  // Modes are asked in all twelve keys at every level; the rest keeps to the keys on the level sheet.
  // Null when the key is fixed, or left to the student.
  function keysFor(level, item) {
    if (item === 'mainScale') return E.KEYS_12;
    if (E.studentKey(item, level) || (item === 'triads' && level >= 5)) return null;
    return E.keysOf(level);
  }

  function variantsFor(level, item, index, key, askModes) {
    if (item !== 'mainScale') return E.playable(level, item, index, key);
    return { name: [BY_NAME], number: [BY_DEGREE] }[askModes] || [BY_NAME, BY_DEGREE];
  }

  // Draws the next question. `draws` holds the bag of keys and the last one used, and is updated.
  function next({ level, topic, decks, last, draws, askModes, now, rng = Math.random }) {
    const cards = cardsIn(level, topic);
    const saved = cards.map(({ deck, index }) => (decks[deck] || {})[index]);
    const before = last ? cards.findIndex((c) => c.deck === last.deck && c.index === last.index) : -1;
    const { index: at, kind } = S.next(saved, cards.length, before, now, rng);
    const { deck, item, index } = cards[at];
    const keys = keysFor(level, item);
    let key = 0;
    if (keys) {
      const drawn = S.nextKey(draws.bag, draws.lastKey, keys, rng);
      key = draws.lastKey = drawn.key;
      draws.bag = drawn.bag;
    }
    const variants = variantsFor(level, item, index, key, askModes);
    return { deck, index, key, variant: variants[Math.floor(rng() * variants.length)], kind };
  }

  // Everything about a question follows from these four, so the history can show it again.
  function describe({ deck, index, key, variant }) {
    const { level, item } = DECKS[deck];
    if (item === 'mainScale') {
      const mode = variant === BY_DEGREE ? T.modeOfParent(deck, index, key) : T.modeOnRoot(deck, index, key);
      return { level, item, mode, byDegree: variant === BY_DEGREE };
    }
    return { level, item, call: E.callFor(level, item, index, variant, key) };
  }

  const api = { ITEMS, TOPICS, DECKS, BY_NAME, BY_DEGREE, deckId, cardsIn, next, describe };
  global.GP = Object.assign(global.GP || {}, { drill: api });
  if (node) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
