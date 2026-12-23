const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// These files are written for the page, so give them the names it has.
globalThis.window = globalThis;
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
for (const file of scripts) if (!file.endsWith('/app.js')) require(path.join(root, file));
const { i18n, calls, exam: E, drill: D } = globalThis.GP;
const languages = Object.values(i18n);

test('all eight languages load, English first', () => {
  assert.deepEqual(Object.keys(i18n), ['en', 'ja', 'es', 'fr', 'de', 'zh-Hans', 'zh-Hant', 'vi']);
  const files = fs.readdirSync(path.join(root, 'js/lang')).map((f) => f.replace('.js', ''));
  assert.deepEqual(files.sort(), Object.keys(i18n).sort());
});

test('every language says everything, in the same shape', () => {
  const shape = (value) => {
    if (Array.isArray(value)) return 'list';
    if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map((k) => [k, shape(value[k])]));
    return typeof value;
  };
  for (const t of languages) assert.deepEqual(shape(t), shape(i18n.en), t.lang);
  for (const t of languages) {
    for (const key of ['ratings', 'inversion']) assert.equal(t[key].length, i18n.en[key].length, `${t.lang} ${key}`);
    assert.ok(t.how.length >= i18n.en.how.length, t.lang);
  }
});

test('no text is used that the languages do not have', () => {
  const code = [html, ...scripts.filter((f) => !f.includes('lang/')).map((f) => fs.readFileSync(path.join(root, f), 'utf8'))].join('\n');
  const used = new Set([...code.matchAll(/(?:\bt\.|data-t=")([a-zA-Z]+)/g)].map((m) => m[1]));
  const known = new Set(Object.keys(i18n.en));
  const notText = new Set(['pc', 'label', 'note', 'semitones', 'acc']); // `t` is also a tone in theory.js
  assert.deepEqual([...used].filter((k) => !known.has(k) && !notText.has(k)), []);
  const unused = [...known].filter((k) => !used.has(k) && k !== 'name'); // read by the language buttons
  assert.deepEqual(unused.sort(), []);
});

const sound = (text, at) => {
  assert.equal(typeof text, 'string', at);
  assert.ok(text.trim() && !/undefined|NaN|null|\[object|function/.test(text), `${at}: ${text}`);
};

test('every requirement and every call reads well in every language', () => {
  for (const t of languages) {
    for (const level of E.LEVELS) {
      for (const { id } of E.ITEMS) {
        const at = `${t.lang} level ${level} ${id}`;
        sound(t.items[id], at);
        sound(calls.task(t, id, level), at);
        for (const call of E.newCalls(level, id)) for (const words of calls.words(t, call)) sound(words, at);
      }
      for (const { deck, item, index } of D.cardsIn(level, 'all')) {
        const at = `${t.lang} ${deck} ${index}`;
        sound(calls.cardName(t, item, level, index), at);
        const { mode, call } = D.describe({ deck, index, key: 0, variant: 0 });
        if (call) for (const words of calls.words(t, call)) sound(words, at);
        else sound(t.askDegree(index + 1, mode.parent, mode.scale), at);
      }
      for (const topic of D.TOPICS) sound(calls.topicName(t, topic, level), `${t.lang} ${topic}`);
    }
  }
});

test('requirements name the right scale, octaves and number of chords in every language', () => {
  for (const t of languages) {
    for (const level of E.LEVELS) {
      const at = `${t.lang} level ${level}`;
      const text = (id) => calls.task(t, id, level).toLowerCase();
      assert.ok(text('mainScale').includes(t.scaleWord(E.scaleOf(level))), at);
      for (const scale of E.secondScales(level)) assert.ok(text('secondScale').includes(t.scaleWord(scale)), at);
      if (level >= 5 && level <= 7) assert.ok(text('triads').includes(`c ${t.scaleWord(E.scaleOf(level))}`), at);
      const octaves = (n) => t.octaves(n).toLowerCase();
      assert.ok(text('mainScale').includes(octaves(level <= 4 ? 2 : 3)), at);
      assert.ok(text('triadArpeggios').includes(octaves([1, 2, 1, 2, 3, 3, 3, 3][level - 1])), at);
      assert.ok(text('chordArpeggios').includes(octaves([1, 1, 1, 1, 2, 2, 3, 3][level - 1])), at);
      assert.ok(text('chords').includes(String([14, 12, 14, 12, 7, 6, 7, 6][level - 1])), at);
      assert.ok(text('chordArpeggios').includes(String(level % 2 ? 7 : 6)), at);
    }
  }
});

test('numbers and counts work from zero up', () => {
  for (const t of languages) {
    for (const n of [0, 1, 2, 1234]) {
      const all = [
        t.streak(n), t.calendarIdle(n), t.calendarLabel(n), t.dayAnswers(n, t.percent(0.5), n), t.dayLine('x', null, n || 1), t.forecastIdle(n, n), t.forecastLine('x', n),
        t.pointLine('x', 'y', n), t.confirmRestore(null, n), t.confirmRestore('x', n), t.total(n), t.accuracy(n, n), t.gap(t.units.d(n)), t.in(t.units.mo(t.num(n, 1))),
        t.units.m(n), t.units.h(n), t.took(t.seconds(n)), t.summary({ answers: n, minutes: n, longest: n, allAnswers: n, allDays: n }),
        ...['review', 'new', 'extra'].map((kind) => t.drillStatus(kind, n, n, n)),
      ];
      for (const text of all) sound(text, t.lang);
    }
  }
});
