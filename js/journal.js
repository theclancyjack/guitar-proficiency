// The learning record: what was answered, when, and how it went.
(function (global) {
  'use strict';
  const S = typeof module !== 'undefined' ? require('./scheduler.js') : global.GP.scheduler;

  const KEEP = 5000; // single answers kept; the daily totals are kept for good
  const LONGEST = 60e3; // an answer counts for a minute at most, so a break does not inflate practice time

  // days: { [day]: [answers, remembered, ms, exams] }
  // log: [[at, deck, card, key, variant, rating, ms]], oldest first; drill.js explains the middle four
  const empty = () => ({ days: {}, log: [] });

  const dayOf = (journal, day) => (journal.days[day] ||= [0, 0, 0, 0]);

  function addAnswer(journal, { at, deck, index, key, variant, rating, ms }) {
    const day = dayOf(journal, S.dayNumber(at));
    day[0]++;
    if (rating > S.AGAIN) day[1]++;
    day[2] += Math.min(ms, LONGEST);
    journal.log.push([at, deck, index, key, variant, rating, ms]);
    if (journal.log.length > KEEP) journal.log.splice(0, journal.log.length - KEEP);
  }
  const addExam = (journal, at) => { dayOf(journal, S.dayNumber(at))[3]++; };

  function on(journal, day) {
    const [answers, remembered, ms, exams] = journal.days[day] || [0, 0, 0, 0];
    return { day, answers, remembered, ms, exams };
  }

  function totals(journal) {
    const days = Object.keys(journal.days);
    return days.reduce((sum, day) => {
      const { answers, ms } = on(journal, day);
      return { days: days.length, answers: sum.answers + answers, ms: sum.ms + ms };
    }, { days: 0, answers: 0, ms: 0 });
  }

  // A streak survives until a whole day passes without practice.
  function streaks(journal, today) {
    const days = Object.keys(journal.days).map(Number).sort((a, b) => a - b);
    let longest = 0, run = 0, last = null;
    for (const day of days) {
      run = day - 1 === last ? run + 1 : 1;
      longest = Math.max(longest, run);
      last = day;
    }
    return { current: last !== null && last >= today - 1 ? run : 0, longest };
  }

  // Cards that open on each of the next days. Overdue cards, and those still being learned, count today.
  function forecast(cards, today, length) {
    const counts = Array(length).fill(0);
    let later = 0;
    for (const card of cards) {
      if (S.stage(card) === 'new') continue;
      const wait = card.days ? Math.max(0, S.dayNumber(card.due) - today) : 0;
      if (wait < length) counts[wait]++;
      else later++;
    }
    return { counts, later };
  }

  // Typical time and share remembered, for each day practiced in the last `length` days.
  function trend(journal, today, length) {
    const byDay = new Map();
    for (const [at, , , , , rating, ms] of journal.log) {
      const day = S.dayNumber(at);
      if (day <= today - length || day > today) continue;
      if (!byDay.has(day)) byDay.set(day, []);
      byDay.get(day).push({ ok: rating > S.AGAIN, ms });
    }
    return [...byDay].sort(([a], [b]) => a - b).map(([day, answers]) => ({
      day,
      answers: answers.length,
      ms: S.median(answers.map((a) => a.ms)),
      remembered: answers.filter((a) => a.ok).length / answers.length,
    }));
  }

  // Called `scales` while the drill covered only modes.
  const savedDecks = (drill) => drill.decks || drill.scales || {};

  // ---------- backup ----------
  const APP = 'guitar-proficiency';
  const backup = (state, journal, at) => JSON.stringify({ app: APP, version: 1, savedAt: at, state, journal });

  // A backup is a file someone picked, so nothing in it is trusted: only known fields of the right shape survive.
  // `known` lists every deck with its number of cards and variants.
  const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  const isCount = (v) => Number.isFinite(v) && v >= 0;
  const inRange = (v, low, high) => Number.isInteger(v) && v >= low && v <= high;

  function cleanJournal(raw, known) {
    const journal = empty();
    if (!isObject(raw)) return journal;
    for (const [day, numbers] of Object.entries(isObject(raw.days) ? raw.days : {})) {
      if (/^\d{1,6}$/.test(day) && Array.isArray(numbers) && numbers.length === 4 && numbers.every(isCount)) journal.days[day] = numbers.slice();
    }
    journal.log = (Array.isArray(raw.log) ? raw.log : []).filter((row) => Array.isArray(row) && row.length === 7
      && isCount(row[0]) && typeof row[1] === 'string' && Object.hasOwn(known, row[1]) && inRange(row[2], 0, known[row[1]].cards - 1) && inRange(row[3], 0, 11)
      && inRange(row[4], 0, known[row[1]].variants - 1) && inRange(row[5], 1, 4) && isCount(row[6])).map((row) => row.slice()).slice(-KEEP);
    return journal;
  }

  function cleanDecks(raw, known) {
    const decks = {};
    for (const [id, { cards }] of Object.entries(known)) {
      if (!isObject(raw) || !isObject(raw[id])) continue;
      decks[id] = {};
      for (let i = 0; i < cards; i++) {
        const c = raw[id][i];
        if (!isObject(c) || !Array.isArray(c.answers) || ![c.ease, c.days, c.step, c.due, c.reps, c.lapses].every(isCount)) continue;
        const { ease, days, step, due, reps, lapses } = c;
        const answers = c.answers.filter((a) => isObject(a) && isCount(a.ms)).map((a) => ({ ok: Boolean(a.ok), ms: a.ms }));
        if (answers.length) decks[id][i] = { ease, days, step, due, reps, lapses, answers };
      }
    }
    return decks;
  }

  const cleanResults = (raw) => (Array.isArray(raw) ? raw : [])
    .filter((r) => isObject(r) && isCount(r.at) && inRange(r.level, 1, 8) && isCount(r.score) && r.score <= 100 && isCount(r.elapsed))
    .map(({ at, level, score, elapsed }) => ({ at, level, score, elapsed }));

  // Returns what can be restored, or null when the file is not one of ours.
  function readBackup(text, known) {
    let raw;
    try { raw = JSON.parse(text); } catch (error) { return null; }
    if (!isObject(raw) || raw.app !== APP || raw.version !== 1 || !isObject(raw.state)) return null;
    return {
      savedAt: isCount(raw.savedAt) ? raw.savedAt : null,
      decks: cleanDecks(isObject(raw.state.drill) ? savedDecks(raw.state.drill) : null, known),
      results: cleanResults(raw.state.results),
      piece: typeof raw.state.piece === 'string' ? raw.state.piece.slice(0, 200) : '',
      level: inRange(raw.state.level, 1, 8) ? raw.state.level : 1,
      journal: cleanJournal(raw.journal, known),
    };
  }

  const api = { empty, addAnswer, addExam, on, totals, streaks, forecast, trend, savedDecks, backup, readBackup, cleanJournal };
  global.GP = Object.assign(global.GP || {}, { journal: api });
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
