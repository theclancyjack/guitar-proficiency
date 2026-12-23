// The page: state, storage, and everything that touches the DOM.
(function () {
  'use strict';
  const { theory: T, exam: E, drill: D, scheduler: S, journal: J, calls, guide, progress, i18n } = window.GP;
  const { el } = window.GP.dom;

  // ---------- small helpers ----------
  const $ = (id) => document.getElementById(id);
  const today = () => S.dayNumber(Date.now());

  // ---------- saved state ----------
  const STORE = 'guitar-proficiency-v1';
  const JOURNAL = 'guitar-proficiency-journal-v1'; // apart from the rest, since it keeps growing
  const state = {
    lang: 'en',
    view: 'drill',
    level: 1,
    drill: { topic: 'all', ask: 'both', neck: 'position', labels: 'degrees', decks: {}, bag: [], lastKey: null },
    guide: { root: 0, covered: false },
    exams: {}, // one unfinished exam per level
    piece: '',
    results: [],
  };
  let journal = J.empty();
  let storageWorks = true;
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || '{}');
    Object.assign(state, saved, { drill: { ...state.drill, ...saved.drill, decks: J.savedDecks(saved.drill || {}) } });
    delete state.drill.scales;
    if (!i18n[state.lang]) state.lang = 'en';
    journal = savedJournal();
  } catch (error) {
    storageWorks = false;
  }
  function savedJournal() {
    return J.cleanJournal(JSON.parse(localStorage.getItem(JOURNAL) || '{}'), D.DECKS);
  }
  function save({ log = false } = {}) {
    try {
      localStorage.setItem(STORE, JSON.stringify(state));
      if (log) localStorage.setItem(JOURNAL, JSON.stringify(journal));
    } catch (error) {
      storageWorks = false;
    }
    $('storage-warning').hidden = storageWorks;
  }

  let t = i18n[state.lang];

  // ---------- drill ----------
  let question = null; // { deck, index, key, variant, kind, item, mode or call, shown, startedAt, elapsed, ms }
  const cardAt = ({ deck, index }) => (state.drill.decks[deck] || {})[index];
  const cardsNow = () => D.cardsIn(state.level, state.drill.topic);

  function ask() {
    const { topic, decks, ask: askModes } = state.drill;
    const drawn = D.next({ level: state.level, topic, decks, last: question, draws: state.drill, askModes, now: Date.now() });
    question = { ...drawn, ...D.describe(drawn), shown: false, startedAt: performance.now(), elapsed: 0 };
    save();
    renderDrill();
  }

  // The clock stops while the browser tab is hidden or another page is open.
  function pauseQuestion() {
    if (question && !question.shown && question.startedAt != null) {
      question.elapsed += performance.now() - question.startedAt;
      question.startedAt = null;
    }
  }
  function resumeQuestion() {
    if (question && !question.shown && question.startedAt == null && state.view === 'drill' && !document.hidden) {
      question.startedAt = performance.now();
    }
  }

  function showAnswer() {
    if (!question || question.shown) return;
    pauseQuestion();
    question.shown = true;
    question.ms = Math.round(question.elapsed);
    renderDrill();
  }

  function rate(rating) {
    if (!question || !question.shown) return;
    const { deck, index, key, variant, ms } = question;
    let card = cardAt(question);
    if (question.kind !== 'extra' || rating === S.AGAIN) card = S.review(card, rating, Date.now());
    (state.drill.decks[deck] ||= {})[index] = S.record(card, rating, ms);
    J.addAnswer(journal, { at: Date.now(), deck, index, key, variant, rating, ms });
    save({ log: true });
    ask();
  }

  function duration(ms) {
    const minutes = ms / S.MINUTE;
    if (minutes < 60) return t.units.m(Math.max(1, Math.round(minutes)));
    if (minutes < 60 * 24) return t.units.h(Math.round(minutes / 60));
    const days = ms / S.DAY;
    return inDays(days);
  }
  const inDays = (days) => (days < 30 ? t.units.d(Math.round(days)) : t.units.mo(t.num(days / 30, 1)));
  // Gaps of a day or more are counted in practice days, so tomorrow is one day away even late at night.
  function untilDue(card, now) {
    const days = S.dayNumber(card.due) - S.dayNumber(now);
    return card.days && days > 0 ? inDays(days) : duration(card.due - now);
  }

  // The words of a question, the lines of its answer, and the picture before and after.
  function questionText() {
    const { item, level, mode, byDegree, index, call } = question;
    if (mode) {
      const name = `${mode.root} ${mode.name}`;
      const place = t.askDegree(index + 1, mode.parent, mode.scale);
      return { title: t.drillTitle(mode.scale), main: byDegree ? place : name, answer: byDegree ? name : place, hint: byDegree ? t.hintDegree : t.hint };
    }
    const [main, more] = calls.words(t, call);
    return { title: calls.topicName(t, item, level), main, more, hint: t.hint };
  }

  function questionAnswer(text) {
    const { mode, call } = question;
    const view = { position: state.drill.neck === 'position', labels: state.drill.labels };
    if (!mode) return calls.answer(t, call, view);
    return {
      text: [
        calls.line('fact', text.answer), calls.line('notes', calls.names(mode.tones)),
        calls.line('detail formula', mode.formula), calls.line('detail', t.builds(mode.root + mode.chord)),
      ],
      figure: calls.neck(t, mode.tones, view),
    };
  }

  function renderDrill() {
    const { kind, shown, ms, call } = question;
    const now = Date.now();
    const text = questionText();
    const saved = cardsNow().map(cardAt);
    const fresh = saved.filter((c) => S.stage(c) === 'new').length;
    const due = saved.filter((c) => S.stage(c) !== 'new' && c.due <= now).length;

    $('topics').setAttribute('aria-label', t.topic);
    $('topics').replaceChildren(...D.TOPICS.map((topic) => el('button', {
      type: 'button', id: `topic-${topic}`, 'aria-pressed': String(topic === state.drill.topic), onclick: () => chooseTopic(topic),
    }, calls.topicName(t, topic, state.level))));
    $('drill-title').textContent = text.title;
    $('drill-status').textContent = t.drillStatus(kind, due, fresh, J.on(journal, today()).answers);
    $('prompt').className = `prompt${text.main.length > 24 ? ' prompt-long' : ''}`;
    $('prompt').replaceChildren(text.main, ...(text.more ? [el('small', {}, text.more)] : []));

    const position = state.drill.neck === 'position';
    const { text: lines, figure } = shown ? questionAnswer(text) : { text: [calls.range(t, question.item, state.level), text.hint].filter(Boolean).map((words) => calls.line('detail', words)), figure: calls.blank(t, call, { position }) };
    $('answer').replaceChildren(...lines, ...(shown ? [
      calls.line('detail', t.took(t.seconds(t.num(ms / 1000, 1)))),
      calls.line('detail aside', t.otherFingering),
    ] : []));
    $('drill-neck').replaceChildren(...(figure ? [figure] : []));

    $('ask').hidden = shown;
    $('ratings').hidden = !shown;
    if (shown) {
      $('ratings').replaceChildren(...t.ratings.map((name, i) => {
        const rating = i + 1;
        const fixed = kind === 'extra' && rating > S.AGAIN;
        const wait = fixed ? t.unchanged : untilDue(S.review(cardAt(question), rating, now), now);
        return el('button', { type: 'button', class: rating === S.GOOD ? 'primary' : null, onclick: () => rate(rating) }, name, el('small', {}, wait));
      }));
    }

    renderTools();
    renderBoard();
  }

  function chooseTopic(topic) {
    const left = $('topics').scrollLeft;
    state.drill.topic = topic;
    question = null;
    ask();
    $('topics').scrollLeft = left;
    $('show').focus({ preventScroll: true }); // so that Space answers the question instead of choosing the topic again
  }

  function choice(name, key, options) {
    return el('div', { class: 'tool', role: 'group', 'aria-label': name },
      el('span', { class: 'name' }, name),
      el('div', { class: 'segmented' }, ...options.map(([value, label]) => el('button', {
        type: 'button', 'aria-pressed': String(state.drill[key] === value), 'data-choice': `${key}-${value}`,
        onclick() {
          state.drill[key] = value;
          save();
          const asked = question.mode && (question.byDegree ? 'number' : 'name');
          if (key === 'ask' && !question.shown && asked && value !== 'both' && asked !== value) ask();
          else renderDrill();
          document.querySelector(`[data-choice="${key}-${value}"]`).focus();
        },
      }, label))));
  }

  function renderTools() {
    const { topic } = state.drill;
    const modes = ['all', 'mainScale'].includes(topic);
    // Cycles and the chromatic scale are answered without a neck, and chords always show the whole one.
    const noNeck = (topic === 'triads' && state.level >= 5) || (topic === 'secondScale' && E.secondScales(state.level)[0] === 'chromatic');
    const wholeNeck = topic === 'triads' || topic === 'chords';
    $('drill-tools').replaceChildren(
      ...(modes ? [choice(t.ask, 'ask', [['both', t.askBoth], ['name', t.askName], ['number', t.askNumber]])] : []),
      ...(noNeck || wholeNeck ? [] : [choice(t.neck, 'neck', [['position', t.neckPosition], ['whole', t.neckWhole]])]),
      ...(noNeck ? [] : [choice(t.labels, 'labels', [['degrees', t.labelDegrees], ['notes', t.labelNotes]])]),
    );
  }

  // One row for each card, or for each item when everything is mixed.
  function renderBoard() {
    const all = state.drill.topic === 'all';
    const heads = all ? [t.colTopic, t.colLearned, t.colAccuracy, t.colTime, t.colDue] : [t.colCard, t.colFormula, t.colAccuracy, t.colTime, t.colNext];
    $('board').replaceChildren(
      el('thead', {}, el('tr', {}, ...heads.map((h, i) => el('th', { scope: 'col', class: i === (all ? 2 : 1) ? 'wide' : null }, h)))),
      el('tbody', {}, ...(all ? D.ITEMS.map(itemRow) : cardRows())));
  }

  const ratio = (cards) => {
    const answers = cards.flatMap((c) => c.answers);
    return t.accuracy(answers.filter((a) => a.ok).length, answers.length);
  };
  const usual = (ms) => t.seconds(t.num(ms / 1000, 1));

  function itemRow(item) {
    const saved = D.cardsIn(state.level, item).map(cardAt);
    const known = saved.filter(Boolean);
    const learned = known.filter((c) => c.days).length;
    return el('tr', { 'aria-current': question.shown && question.item === item ? 'true' : null },
      el('th', { scope: 'row' }, el('button', { type: 'button', class: 'plain', onclick: () => chooseTopic(item) }, calls.topicName(t, item, state.level))),
      el('td', {}, t.accuracy(learned, saved.length)),
      ...(known.length ? [
        el('td', { class: 'wide' }, ratio(known)),
        el('td', {}, usual(S.median(known.map(S.typicalTime)))),
        el('td', {}, String(known.filter((c) => c.due <= Date.now()).length)),
      ] : [el('td', { colspan: 3, class: 'none' }, t.notYet)]));
  }

  function cardRows() {
    const now = Date.now();
    const refs = cardsNow();
    const slowest = S.slowest(refs.map(cardAt), refs.length);
    return refs.map((ref, i) => {
      const card = cardAt(ref);
      const row = el('tr', { 'aria-current': question.shown && question.index === ref.index ? 'true' : null },
        el('th', { scope: 'row' }, calls.cardName(t, ref.item, state.level, ref.index)),
        el('td', { class: 'wide formula' }, calls.cardFormula(ref.item, state.level, ref.index)));
      if (!card) row.append(el('td', { colspan: 3, class: 'none' }, t.notYet));
      else {
        row.append(
          el('td', {}, ratio([card])),
          el('td', {}, usual(S.typicalTime(card)), slowest === i ? el('span', { class: 'flag' }, ` ${t.slowest}`) : null),
          el('td', {}, card.due <= now ? t.now : t.in(untilDue(card, now))));
      }
      return row;
    });
  }

  // Destructive buttons ask for a second press instead of opening a dialog.
  function confirmTwice(button, label, action) {
    let timer = null;
    const calm = () => { clearTimeout(timer); timer = null; button.textContent = label(); };
    button.addEventListener('click', () => {
      if (timer) { calm(); action(); return; }
      button.textContent = t.confirmReset;
      timer = setTimeout(calm, 4000);
    });
    return calm;
  }

  // ---------- exam ----------
  function currentExam() {
    return (state.exams[state.level] ||= { ...E.createExam(state.level), scores: {}, elapsed: 0 });
  }

  function callItem(call) {
    const [main, more] = calls.words(t, call);
    const words = [el('span', {}, main), more ? el('span', { class: 'more' }, more) : null];
    if (call.type === 'reading') return el('li', { class: 'call call-static' }, ...words);
    const answer = el('div', { class: 'call-answer', hidden: true });
    const button = el('button', {
      type: 'button', class: 'call', 'aria-expanded': 'false',
      onclick() {
        const open = button.getAttribute('aria-expanded') === 'false';
        button.setAttribute('aria-expanded', String(open));
        if (open && !answer.childNodes.length) {
          const { text, figure } = calls.answer(t, call);
          answer.append(...text, ...(figure ? [el('div', { class: 'neck-frame' }, figure)] : []));
        }
        answer.hidden = !open;
      },
    }, ...words);
    return el('li', {}, button, answer);
  }

  function renderItem(item) {
    const exam = currentExam();
    const drawn = exam.calls[item.id];
    const name = t.items[item.id];
    const list = el('ul', { class: 'calls' }, ...drawn.map(callItem));
    const node = el('article', { class: 'item', id: `item-${item.id}` },
      el('div', {},
        el('h3', {}, name),
        calls.line('task', calls.task(t, item.id, state.level)),
        calls.tempo(t, item.id) ? calls.line('task', calls.tempo(t, item.id)) : null,
        drawn.length ? el('button', {
          type: 'button', class: 'plain redraw',
          onclick() {
            exam.calls[item.id] = E.newCalls(state.level, item.id);
            save();
            node.replaceWith(renderItem(item));
            $(`item-${item.id}`).querySelector('.redraw').focus();
          },
        }, t.newCalls) : null),
      item.id === 'piece' ? pieceField() : list,
      el('div', { class: 'score' },
        el('label', { for: `score-${item.id}` }, t.score),
        el('div', { class: 'score-field' }, el('input', {
          id: `score-${item.id}`, type: 'number', inputmode: 'decimal', min: 0, max: item.points, step: 'any',
          value: exam.scores[item.id], 'aria-label': t.scoreFor(name, item.points),
          oninput(event) {
            const value = parseFloat(event.target.value);
            if (Number.isFinite(value)) exam.scores[item.id] = Math.min(item.points, Math.max(0, value));
            else delete exam.scores[item.id];
            save();
            renderTotal();
          },
          onchange(event) { event.target.value = exam.scores[item.id] ?? ''; },
        }), `/ ${item.points}`)));
    return node;
  }

  function pieceField() {
    return el('div', { class: 'piece-field' },
      el('label', { for: 'piece' }, t.pieceName),
      el('input', { id: 'piece', type: 'text', value: state.piece, autocomplete: 'off', oninput(event) { state.piece = event.target.value; save(); } }));
  }

  function renderExam() {
    $('exam-title').textContent = t.examTitle(state.level);
    const sections = [...new Set(E.ITEMS.map((i) => i.section))];
    $('exam-items').replaceChildren(...sections.map((section) => {
      const items = E.ITEMS.filter((i) => i.section === section);
      return el('section', { class: 'exam-section' }, el('h2', {}, t.sections[section]), ...items.map(renderItem));
    }));
    renderTotal();
    renderClock();
    renderResults();
  }

  const totalScore = () => Math.round(10 * Object.values(currentExam().scores).reduce((a, b) => a + b, 0)) / 10;
  function renderTotal() {
    $('total').textContent = t.total(totalScore());
    $('save-result').disabled = !Object.keys(currentExam().scores).length;
    $('save-note').textContent = '';
  }

  // ---------- exam clock ----------
  let runningSince = null;
  const elapsed = () => currentExam().elapsed + (runningSince == null ? 0 : performance.now() - runningSince);
  function clockText(ms) {
    const seconds = Math.floor(ms / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }
  function renderClock() {
    $('clock').textContent = clockText(elapsed());
    $('timer').textContent = runningSince != null ? t.timerPause : currentExam().elapsed ? t.timerResume : t.timerStart;
  }
  function stopClock() {
    if (runningSince == null) return;
    currentExam().elapsed = elapsed();
    runningSince = null;
    save();
  }
  setInterval(() => { if (runningSince != null) renderClock(); }, 500);

  // ---------- results ----------
  function renderResults() {
    if (!state.results.length) {
      $('results').replaceChildren(calls.line('none', t.noResults));
      return;
    }
    const date = new Intl.DateTimeFormat(t.locale, { month: 'short', day: 'numeric', year: 'numeric' });
    const clear = el('button', { type: 'button', class: 'plain', id: 'clear-results' }, t.clearResults);
    $('results').replaceChildren(
      el('table', {},
        el('thead', {}, el('tr', {}, ...[t.colDate, t.colLevel, t.colScore, t.colDuration].map((h) => el('th', { scope: 'col' }, h)))),
        el('tbody', {}, ...state.results.slice().reverse().map((r) => el('tr', {},
          el('td', {}, date.format(r.at)), el('td', {}, String(r.level)),
          el('td', {}, String(r.score)), el('td', {}, r.elapsed ? clockText(r.elapsed) : ''))))),
      clear);
    confirmTwice(clear, () => t.clearResults, () => { state.results = []; save(); renderResults(); });
  }

  // ---------- navigation ----------
  // Addresses look like #drill-3; #level-3 opens that exam too.
  const VIEWS = ['drill', 'guide', 'exam', 'progress'];
  function readAddress() {
    const match = location.hash.match(/^#(drill|guide|exam|level|progress)(?:-([1-8]))?$/);
    if (!match) return;
    state.view = match[1] === 'level' ? 'exam' : match[1];
    if (match[2]) state.level = Number(match[2]);
  }
  const addressOf = (view, level) => `#${view}-${level}`;

  function go(view, level) {
    stopClock();
    pauseQuestion();
    if (level !== state.level) question = null;
    state.view = view;
    state.level = level;
    const address = addressOf(view, level);
    if (location.hash !== address) history.replaceState(null, '', address);
    save();
    render();
  }

  let calmReset = null;
  function render() {
    document.documentElement.lang = t.lang;
    for (const node of document.querySelectorAll('[data-t]')) node.textContent = t[node.dataset.t];
    $('languages').setAttribute('aria-label', t.language);
    $('languages').replaceChildren(...Object.values(i18n).map(({ lang, name }) => el('button', {
      type: 'button', class: 'plain', id: `language-${lang}`, lang, 'aria-pressed': String(lang === state.lang), onclick: () => speak(lang),
    }, name)));
    $('levels').replaceChildren(...E.LEVELS.map((level) => el('button', {
      type: 'button', id: `level-button-${level}`, 'aria-pressed': String(level === state.level),
      onclick() { go(state.view, level); $(`level-button-${level}`).focus(); },
    }, String(level))));
    for (const view of VIEWS) {
      const tab = $(`tab-${view}`);
      tab.href = addressOf(view, state.level);
      if (view === state.view) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
      $(`${view}-view`).hidden = view !== state.view; // not the bare name, or the address would scroll the page to it
    }
    $('drill-board').hidden = state.view !== 'drill';
    calmReset();
    $('how').replaceChildren(...t.how.map((text) => el('li', {}, text)));
    if (state.view === 'drill') {
      if (question) { resumeQuestion(); renderDrill(); } else ask();
    } else ({ guide: renderGuide, exam: renderExam, progress: renderProgress })[state.view]();
  }

  function speak(lang) {
    const left = $('languages').scrollLeft;
    state.lang = lang;
    t = i18n[lang];
    save();
    render();
    $('languages').scrollLeft = left;
    $(`language-${lang}`).focus();
  }

  const embedded = window.self !== window.top; // a page inside another one may not print or save files
  function renderGuide() {
    // Levels 1 to 4 use seven of the twelve roots.
    const root = E.keysOf(state.level).includes(state.guide.root) ? state.guide.root : 0;
    guide.render($('guide-view'), {
      t, level: state.level, root, covered: state.guide.covered,
      print: embedded ? null : () => window.print(),
      choose(change, id) {
        Object.assign(state.guide, change);
        save();
        renderGuide();
        $(id).focus();
      },
      startDrill(topic) {
        state.drill.topic = topic;
        question = null;
        go('drill', state.level);
        window.scrollTo(0, 0);
      },
    });
  }

  function renderProgress(notice) {
    progress.render($('progress-view'), {
      t, state, journal, notice, clockText, confirmTwice,
      embedded,
      startDrill: () => go('drill', state.level),
      restore(saved) {
        const { level, piece, results } = saved;
        journal = saved.journal;
        Object.assign(state, { level, piece, results, exams: {} });
        state.drill.decks = saved.decks;
        question = null;
        save({ log: true });
        renderProgress(t.restored);
        $('your-data').scrollIntoView();
      },
      erase() {
        journal = J.empty();
        Object.assign(state, { piece: '', results: [], exams: {} });
        state.drill.decks = {};
        question = null;
        save({ log: true });
        renderProgress(t.erased);
      },
    });
  }

  // ---------- events ----------
  $('show').addEventListener('click', showAnswer);
  $('skip').addEventListener('click', ask);
  calmReset = confirmTwice($('reset-drill'), () => t.resetDrill, () => {
    for (const { deck, index } of cardsNow()) if (state.drill.decks[deck]) delete state.drill.decks[deck][index];
    question = null;
    ask();
  });
  for (const view of VIEWS) {
    $(`tab-${view}`).addEventListener('click', (event) => { event.preventDefault(); go(view, state.level); });
  }
  $('timer').addEventListener('click', () => {
    if (runningSince == null) runningSince = performance.now();
    else stopClock();
    renderClock();
  });
  $('new-exam').addEventListener('click', () => {
    runningSince = null;
    delete state.exams[state.level];
    currentExam();
    save();
    renderExam();
  });
  $('save-result').addEventListener('click', () => {
    stopClock();
    state.results.push({ at: Date.now(), level: state.level, score: totalScore(), elapsed: currentExam().elapsed });
    J.addExam(journal, Date.now());
    save({ log: true });
    renderClock();
    renderResults();
    $('save-result').disabled = true;
    $('save-note').textContent = t.saved;
  });
  if (!embedded) {
    $('print').hidden = false;
    $('print').addEventListener('click', () => window.print());
  }
  // With the page open in two tabs, each picks up what the other saved instead of overwriting it.
  window.addEventListener('storage', () => {
    const { drill, results } = JSON.parse(localStorage.getItem(STORE) || '{}');
    state.drill.decks = J.savedDecks(drill || {});
    state.results = results || [];
    journal = savedJournal();
    if (state.view === 'progress') renderProgress();
  });
  window.addEventListener('hashchange', () => {
    const before = [state.view, state.level].join();
    const { view, level } = state;
    readAddress();
    const wanted = [state.view, state.level];
    if (wanted.join() === before) return;
    Object.assign(state, { view, level });
    go(...wanted);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { pauseQuestion(); if (runningSince != null) { const keep = elapsed(); currentExam().elapsed = keep; runningSince = performance.now(); save(); } } else resumeQuestion();
  });
  document.addEventListener('keydown', (event) => {
    if (state.view !== 'drill' || event.ctrlKey || event.metaKey || event.altKey) return;
    const onControl = event.target.closest('input, summary, a, button');
    const working = !onControl || onControl.closest('.actions');
    if (event.code === 'Space' && working) {
      event.preventDefault();
      if (question.shown) rate(S.GOOD);
      else showAnswer();
    } else if (question.shown && /^[1-4]$/.test(event.key)) rate(Number(event.key));
    else if (!question.shown && event.key.toLowerCase() === 's') ask();
  });
  // Space acts on keydown above, so stop the button's own keyup click.
  document.addEventListener('keyup', (event) => {
    if (event.code === 'Space' && state.view === 'drill' && event.target.closest('.actions')) event.preventDefault();
  });

  readAddress();
  save();
  render();
})();
