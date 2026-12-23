// The progress page: streak, calendar, how well each card sticks, trends, history and backups.
(function (global) {
  'use strict';
  const { drill: D, scheduler: S, journal: J, calls, charts } = global.GP;
  const { el, svg } = global.GP.dom;

  const YEAR = 53 * 7;
  const AHEAD = 14; // days in the forecast
  const RECENT = 30; // days in the trends
  const LEVELS = [1, 10, 25, 50]; // answers in a day, for the calendar shades
  const STAGES = ['new', 'learning', 'young', 'mature'];

  const minutes = (ms) => (ms ? Math.max(1, Math.round(ms / S.MINUTE)) : 0);

  // Days are plain dates, so format them as UTC to keep the time zone out of it.
  function dates(t) {
    const format = (options) => {
      const f = new Intl.DateTimeFormat(t.locale, { ...options, timeZone: 'UTC' });
      return (day) => f.format(day * S.DAY);
    };
    return {
      short: format({ month: 'short', day: 'numeric' }),
      long: format({ weekday: 'short', month: 'short', day: 'numeric' }),
      month: format({ month: 'short' }),
      weekday: format({ weekday: 'short' }),
      moment: ((f) => (at) => f.format(at))(new Intl.DateTimeFormat(t.locale, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })),
      weekdayOf: (day) => new Date(day * S.DAY).getUTCDay(),
      dayOfMonth: (day) => new Date(day * S.DAY).getUTCDate(),
    };
  }

  const captionLine = () => el('p', { class: 'caption', 'aria-live': 'polite' });
  const swatch = (className) => svg('svg', { viewBox: '0 0 13 13', class: 'swatch', 'aria-hidden': 'true' }, svg('rect', { width: 13, height: 13, rx: 3, class: className }));

  function summary({ t, journal, today, startDrill }) {
    const all = J.totals(journal);
    if (!all.days) {
      return [
        el('p', { class: 'prompt' }, t.nothingYet),
        el('p', { class: 'lead' }, t.nothingYetMore),
        el('div', { class: 'row' }, el('button', { type: 'button', class: 'primary', onclick: startDrill }, t.startDrill)),
      ];
    }
    const { current, longest } = J.streaks(journal, today);
    const now = J.on(journal, today);
    return [
      el('p', { class: 'prompt' }, current ? t.streak(current) : t.noStreak),
      el('p', { class: 'lead' }, t.summary({ answers: now.answers, minutes: minutes(now.ms), longest, allAnswers: all.answers, allDays: all.days })),
    ];
  }

  function dayText(t, d, date) {
    if (!d.answers && !d.exams) return t.dayEmpty(date);
    return t.dayLine(date, d.answers ? t.dayAnswers(d.answers, t.percent(d.remembered / d.answers), minutes(d.ms)) : null, d.exams);
  }

  function calendar({ t, journal, today, date }) {
    const first = today - YEAR + 7 - date.weekdayOf(today); // a Sunday
    const days = Array.from({ length: today - first + 1 }, (_, i) => J.on(journal, first + i));
    const level = (d) => Math.max(LEVELS.filter((n) => d.answers >= n).length, d.exams ? 1 : 0);
    const months = days.flatMap((d, i) => (date.dayOfMonth(d.day) === 1 && i < days.length - 14 ? [[i, date.month(d.day)]] : []));
    const caption = captionLine();
    const practiced = days.filter((d) => d.answers || d.exams).length;
    const chart = charts.calendar({
      days: days.map((d) => ({ level: level(d) })), firstRow: 0, months, caption,
      weekdays: [1, 3, 5].map((r) => [r, date.weekday(first + r)]),
      label: t.calendarLabel(practiced),
      say: (i) => (i === null ? t.calendarIdle(practiced) : dayText(t, days[i], date.long(days[i].day))),
    });
    return el('section', { class: 'block' },
      el('h2', {}, t.calendarTitle), caption,
      el('div', { class: 'scroll-x', 'data-end': true }, chart),
      el('ul', { class: 'legend' }, ...LEVELS.map((n, i) => el('li', {}, swatch(`day level-${i + 1}`),
        LEVELS[i + 1] ? t.fromTo(n, LEVELS[i + 1] - 1) : t.orMore(n))), el('li', {}, t.answersADay)));
  }

  function cardMap({ t, decks, level }) {
    const wait = (card) => (card.days < 30 ? t.units.d(Math.round(card.days)) : t.units.mo(t.num(card.days / 30, 1)));
    const cell = ({ deck, item, index }) => {
      const card = (decks[deck] || {})[index];
      const stage = S.stage(card);
      return el('li', { class: `card stage-${stage}` }, el('strong', {}, calls.cardName(t, item, level, index)),
        el('span', {}, stage === 'young' || stage === 'mature' ? t.gap(wait(card)) : t.stages[stage]));
    };
    return el('section', { class: 'block' },
      el('h2', {}, t.cardsTitle(level)), el('p', { class: 'caption' }, t.cardsNote),
      el('ul', { class: 'legend' }, ...STAGES.map((s) => el('li', {}, swatch(`stage-${s}`), t.stageLegend[s]))),
      ...D.ITEMS.map((item) => el('div', { class: 'card-row' },
        el('h3', {}, calls.topicName(t, item, level)),
        el('ol', {}, ...D.cardsIn(level, item).map(cell)))));
  }

  function trends({ t, journal, decks, today, date }) {
    const figure = (title, build) => {
      const caption = captionLine();
      return el('div', { class: 'figure' }, el('h2', {}, title), caption, build(caption));
    };
    const { counts, later } = J.forecast(Object.values(decks).flatMap(Object.values), today, AHEAD);
    const total = counts.reduce((a, b) => a + b, 0);
    const dayName = (i) => (i ? date.short(today + i) : t.today);
    const points = J.trend(journal, today, RECENT);
    const x = (p) => (p.day - today + RECENT - 1) / (RECENT - 1);
    const ends = [date.short(today - RECENT + 1), t.today];
    const lineOf = (title, idle, value, top, format, say) => figure(title, (caption) => {
      if (!points.length) { caption.textContent = t.trendEmpty; return null; }
      return charts.line({
        points: points.map((p) => ({ x: x(p), value: value(p) })), top, format, ends, caption, label: `${title}. ${idle}`,
        say: (i) => (i === null ? idle : t.pointLine(points[i].day === today ? t.today : date.long(points[i].day), say(points[i]), points[i].answers)),
      });
    });
    return el('section', { class: 'figures' },
      figure(t.forecastTitle, (caption) => charts.bars({
        counts, caption, ticks: [[0, dayName(0)], [6, dayName(6)], [AHEAD - 1, dayName(AHEAD - 1)]], label: `${t.forecastTitle}. ${t.forecastIdle(total, later)}`,
        say: (i) => (i === null ? t.forecastIdle(total, later) : t.forecastLine(i ? date.long(today + i) : t.today, counts[i])),
      })),
      lineOf(t.timeTitle, t.timeIdle, (p) => p.ms / 1000, null, (v) => t.seconds(t.num(v, v % 1 ? 1 : 0)), (p) => t.seconds(t.num(p.ms / 1000, 1))),
      lineOf(t.rememberedTitle, t.rememberedIdle, (p) => p.remembered, 1, t.percent, (p) => t.percent(p.remembered)));
  }

  const table = (heads, rows, className) => el('table', { class: className },
    el('thead', {}, el('tr', {}, ...heads.map((h) => el('th', { scope: 'col' }, h)))),
    el('tbody', {}, ...rows.map((cells) => el('tr', {}, ...cells.map((c) => el('td', {}, c))))));

  function dayTable({ t, journal, date }) {
    const days = Object.keys(journal.days).map(Number).sort((a, b) => b - a).slice(0, 60).map((day) => J.on(journal, day));
    return el('details', {}, el('summary', {}, t.byDay),
      table([t.colDate, t.colAnswers, t.rememberedTitle, t.colPractice, t.exam], days.map((d) => [
        date.long(d.day), String(d.answers), d.answers ? t.percent(d.remembered / d.answers) : '', d.ms ? t.units.m(minutes(d.ms)) : '', d.exams ? String(d.exams) : '',
      ]), 'even'));
  }

  function history({ t, state, journal, date, clockText }) {
    const answers = journal.log.map(([at, deck, index, key, variant, rating, ms]) => ({
      at,
      cells() {
        const { mode, call, item, level } = D.describe({ deck, index, key, variant });
        const asked = mode ? [`${mode.root} ${mode.name}`] : [...calls.words(t, call), calls.topicName(t, item, level)];
        const question = [asked[0], ...(asked.length > 1 ? [el('small', {}, asked.slice(1).join(t.comma))] : [])];
        return [date.moment(at), question, t.ratings[rating - 1], t.seconds(t.num(ms / 1000, 1))];
      },
    }));
    const exams = state.results.map((r) => ({
      at: r.at, cells: () => [date.moment(r.at), t.examTitle(r.level), t.total(r.score), r.elapsed ? clockText(r.elapsed) : ''],
    }));
    const entries = [...answers, ...exams].sort((a, b) => b.at - a.at);
    const node = table([t.colWhen, t.colAsked, t.colRating, t.colTook], [], 'history');
    const body = node.querySelector('tbody');
    const more = el('button', { type: 'button' }, t.showMore);
    let shown = 0;
    const add = (count) => {
      body.append(...entries.slice(shown, shown + count).map((e) => el('tr', {}, ...e.cells().map((c) => el('td', {}, ...[c].flat())))));
      shown += count;
      more.hidden = shown >= entries.length;
    };
    more.addEventListener('click', () => add(50));
    add(10);
    return el('section', { class: 'block' }, el('h2', {}, t.historyTitle), node, el('div', { class: 'row' }, more));
  }

  // ---------- backup ----------
  function dataBlock({ t, state, journal, date, embedded, confirmTwice, restore, erase, notice }) {
    const status = el('p', { role: 'status' }, notice || '');
    const question = el('div', { class: 'row', hidden: true });
    const picker = el('input', { type: 'file', accept: '.json,application/json', hidden: true, tabindex: -1 });
    const erasing = el('button', { type: 'button', class: 'plain' }, t.eraseAll);

    function download() {
      const url = URL.createObjectURL(new Blob([J.backup(state, journal, Date.now())], { type: 'application/json' }));
      el('a', { href: url, download: `guitar-proficiency-${new Date().toLocaleDateString('en-CA')}.json` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60e3);
      status.textContent = t.downloaded;
    }
    picker.addEventListener('change', async () => {
      const [file] = picker.files;
      if (!file) return;
      const saved = J.readBackup(await file.text(), D.DECKS);
      picker.value = '';
      question.hidden = !saved;
      if (!saved) { status.textContent = t.badFile; return; }
      status.textContent = t.confirmRestore(saved.savedAt ? date.moment(saved.savedAt) : null, J.totals(saved.journal).answers);
      question.replaceChildren(
        el('button', { type: 'button', class: 'primary', onclick: () => restore(saved) }, t.replace),
        el('button', { type: 'button', onclick() { question.hidden = true; status.textContent = ''; } }, t.cancel));
    });
    confirmTwice(erasing, () => t.eraseAll, erase);

    return el('section', { class: 'block', id: 'your-data' },
      el('h2', {}, t.dataTitle), el('p', { class: 'caption' }, t.dataNote),
      // A page shown inside another one may not be allowed to save files.
      embedded ? null : el('div', { class: 'row' },
        el('button', { type: 'button', onclick: download }, t.download),
        el('button', { type: 'button', onclick: () => picker.click() }, t.restore), picker),
      status, question, el('div', { class: 'row' }, erasing));
  }

  function render(container, context) {
    const today = S.dayNumber(Date.now());
    const all = { ...context, today, date: dates(context.t), level: context.state.level, decks: context.state.drill.decks };
    const started = J.totals(all.journal).days > 0;
    container.replaceChildren(
      el('h1', { class: 'title' }, all.t.progressTitle), ...summary(all),
      ...(started ? [calendar(all)] : []), cardMap(all),
      ...(started ? [trends(all), dayTable(all), history(all)] : []),
      dataBlock(all));
    for (const box of container.querySelectorAll('[data-end]')) box.scrollLeft = box.scrollWidth;
  }

  global.GP = Object.assign(global.GP || {}, { progress: { render } });
})(window);
