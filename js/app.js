// The page: state, storage, and everything that touches the DOM.
(function () {
  'use strict';
  const { theory: T, exam: E, scheduler: S, fretboard, i18n } = window.GP;

  // ---------- small helpers ----------
  const $ = (id) => document.getElementById(id);
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else if (key === 'class') node.className = value;
      else node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...children.filter((c) => c != null));
    return node;
  }
  const today = () => new Date().toLocaleDateString('en-CA');

  // ---------- saved state ----------
  const STORE = 'guitar-proficiency-v1';
  const state = {
    language: (navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en',
    view: 'drill',
    level: 3,
    drill: { ask: 'both', neck: 'position', labels: 'degrees', scales: {}, bag: [], lastKey: null, day: '', count: 0 },
    exams: {}, // one unfinished exam per level
    piece: '',
    results: [],
  };
  let storageWorks = true;
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || '{}');
    Object.assign(state, saved, { drill: { ...state.drill, ...saved.drill } });
  } catch (error) {
    storageWorks = false;
  }
  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(state));
    } catch (error) {
      storageWorks = false;
    }
    $('storage-warning').hidden = storageWorks;
  }

  let t = i18n[state.language];

  // ---------- drill ----------
  let question = null; // { index, kind, form, mode, shown, startedAt, elapsed, ms }
  const cards = () => (state.drill.scales[E.scaleOf(state.level)] ||= {});

  function ask() {
    const scale = E.scaleOf(state.level);
    const last = question && question.mode.scale === scale ? question.index : -1;
    const { index, kind } = S.next(cards(), 7, last, Date.now());
    const drawn = S.nextKey(state.drill.bag, state.drill.lastKey);
    state.drill.bag = drawn.bag;
    state.drill.lastKey = drawn.key;
    const form = state.drill.ask === 'both' ? (Math.random() < 0.5 ? 'name' : 'number') : state.drill.ask;
    const mode = form === 'name' ? T.modeOnRoot(scale, index, drawn.key) : T.modeOfParent(scale, index, drawn.key);
    question = { index, kind, form, mode, shown: false, startedAt: performance.now(), elapsed: 0 };
    save();
    renderDrill();
  }

  // The clock stops while the tab is hidden or the exam is open.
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
    const deck = cards();
    let card = deck[question.index];
    if (question.kind !== 'extra' || rating === S.AGAIN) card = S.review(card, rating, Date.now());
    deck[question.index] = S.record(card, rating, question.ms);
    if (state.drill.day !== today()) Object.assign(state.drill, { day: today(), count: 0 });
    state.drill.count++;
    ask();
  }

  function duration(ms) {
    const minutes = ms / S.MINUTE;
    if (minutes < 60) return t.units.m(Math.max(1, Math.round(minutes)));
    if (minutes < 60 * 24) return t.units.h(Math.round(minutes / 60));
    const days = ms / S.DAY;
    return days < 30 ? t.units.d(Math.round(days)) : t.units.mo((days / 30).toFixed(1));
  }

  function neckFor(tones, options = {}) {
    const text = (d) => (options.labels === 'notes' ? d.name : d.label);
    const mark = (d) => ({ ...d, text: text(d), start: options.start === d.label });
    const { from, to, dots } = options.position ? T.modePosition(tones) : { from: 0, to: T.LAST_FRET, dots: T.neckMap(tones) };
    return fretboard.draw({ from, to, dots: dots.map(mark), label: t.neckLabel(tones.map((n) => n.name).join(' ')) });
  }

  function renderDrill() {
    const { mode, index, form, kind, shown, ms } = question;
    const { drill } = state;
    const degree = index + 1;
    const now = Date.now();
    const deck = cards();
    const due = Object.values(deck).filter((c) => c.reps && c.due <= now).length + (7 - Object.keys(deck).length);

    $('drill-title').textContent = t.drillTitle(mode.scale);
    $('drill-status').textContent = t.drillStatus(kind, due, drill.day === today() ? drill.count : 0);
    const asked = form === 'name' ? `${mode.root} ${mode.name}` : t.askDegree(degree, mode.parent, mode.scale);
    $('prompt').textContent = asked;

    const answer = $('answer');
    const position = drill.neck === 'position';
    if (shown) {
      const fact = form === 'name' ? t.isDegree(degree, mode.parent, mode.scale) : `${mode.root} ${mode.name}`;
      answer.replaceChildren(
        el('p', { class: 'fact' }, fact),
        el('p', { class: 'notes' }, mode.tones.map((n) => n.name).join(' ')),
        el('p', { class: 'detail' },
          el('span', { class: 'formula' }, mode.formula)),
        el('p', { class: 'detail' }, t.builds(mode.root + mode.chord)),
        el('p', { class: 'detail' }, t.took(t.seconds((ms / 1000).toFixed(1)))),
        el('p', { class: 'detail aside' }, t.otherFingering),
      );
      $('drill-neck').replaceChildren(neckFor(mode.tones, { position, labels: drill.labels }));
    } else {
      answer.replaceChildren(el('p', { class: 'detail' }, form === 'name' ? t.hintName : t.hintDegree));
      $('drill-neck').replaceChildren(fretboard.draw({
        from: position ? 1 : 0, to: position ? 5 : T.LAST_FRET, numbers: !position, label: t.emptyNeck,
      }));
    }

    $('ask').hidden = shown;
    $('ratings').hidden = !shown;
    if (shown) {
      $('ratings').replaceChildren(...t.ratings.map((name, i) => {
        const rating = i + 1;
        const fixed = kind === 'extra' && rating > S.AGAIN;
        const wait = fixed ? t.unchanged : duration(S.review(deck[index], rating, now).due - now);
        return el('button', { type: 'button', class: rating === S.GOOD ? 'primary' : null, onclick: () => rate(rating) }, name, el('small', {}, wait));
      }));
    }

    renderTools();
    renderBoard();
  }

  function choice(name, key, options) {
    return el('div', { class: 'tool', role: 'group', 'aria-label': name },
      el('span', { class: 'name' }, name),
      el('div', { class: 'segmented' }, ...options.map(([value, label]) => el('button', {
        type: 'button', 'aria-pressed': String(state.drill[key] === value), 'data-choice': `${key}-${value}`,
        onclick() {
          state.drill[key] = value;
          save();
          if (key === 'ask' && !question.shown && value !== 'both' && question.form !== value) ask();
          else renderDrill();
          document.querySelector(`[data-choice="${key}-${value}"]`).focus();
        },
      }, label))));
  }

  function renderTools() {
    $('drill-tools').replaceChildren(
      choice(t.ask, 'ask', [['both', t.askBoth], ['name', t.askName], ['number', t.askNumber]]),
      choice(t.neck, 'neck', [['position', t.neckPosition], ['whole', t.neckWhole]]),
      choice(t.labels, 'labels', [['degrees', t.labelDegrees], ['notes', t.labelNotes]]),
    );
  }

  function renderBoard() {
    const deck = cards();
    const now = Date.now();
    const slowest = S.slowest(deck, 7);
    $('board').replaceChildren(...T.MODES[E.scaleOf(state.level)].map(([name], i) => {
      const card = deck[i];
      const row = el('tr', { 'aria-current': question.shown && question.index === i ? 'true' : null },
        el('th', { scope: 'row' }, name),
        el('td', { class: 'wide formula' }, T.modeFormula(E.scaleOf(state.level), i)));
      if (!card) {
        row.append(el('td', { colspan: 3, class: 'none' }, t.notYet));
        return row;
      }
      const time = t.seconds((S.typicalTime(card) / 1000).toFixed(1));
      row.append(
        el('td', {}, t.accuracy(card.answers.filter((a) => a.ok).length, card.answers.length)),
        el('td', {}, time, slowest === i ? el('span', { class: 'flag' }, ` ${t.slowest}`) : null),
        el('td', {}, card.due <= now ? t.now : t.in(duration(card.due - now))));
      return row;
    }));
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
  const TRIAD_SIGN = { major: '', minor: '−', diminished: '°', augmented: '+' };
  const triadSymbol = ({ root, quality }) => root + TRIAD_SIGN[quality];
  const stringSet = (strings) => strings.map((s) => 6 - s).join('-');

  function currentExam() {
    return (state.exams[state.level] ||= { ...E.createExam(state.level), scores: {}, elapsed: 0 });
  }

  // The words on a call button: what is asked, then how to start.
  function callText(call) {
    const tones = call.formula && call.root ? T.spell(T.note(call.root), call.formula) : null;
    switch (call.type) {
      case 'scale': {
        if (call.scale === 'chromatic' || T.SCALES[call.scale].split(' ').length !== 7) return [t.scaleCall(call.root, call.scale)];
        const start = T.spell(T.note(call.root), T.SCALES[call.scale])[call.degree];
        return [t.scaleCall(call.root, call.scale), t.fromDegree(start.label, start.name)];
      }
      case 'triad': return [`${call.root} ${t.qualities[call.quality]}`];
      case 'spread': return [`${call.root} ${t.qualities[call.quality]}`, t.startsFrom(t.inversion[call.inversion])];
      case 'stringSet': return [`${call.root} ${t.qualities[call.quality]}`, `${t.stringsCall(stringSet(call.strings))}${t.comma}${t.startsFrom(t.inversion[call.inversion])}`];
      case 'cycle': return [t.cycleCall(call.interval), `${call.spread ? t.spread : t.close}${t.comma}${t.startsIn(t.inversion[call.inversion])}`];
      case 'voiceLead': return [call.chords.map(triadSymbol).join('  '), `${call.spread ? t.spread : t.close}${t.comma}${t.startsIn(t.inversion[call.inversion])}`];
      case 'triadArpeggio': {
        const start = T.spell(T.note(call.root), T.TRIADS[call.quality])[call.tone];
        return [`${call.root} ${t.qualities[call.quality]}`, t.fromDegree(start.label, start.name)];
      }
      case 'chord': return call.root ? [call.root + call.symbol] : [call.symbol, t.yourKey];
      case 'chordArpeggio': return [call.root + call.symbol, t.fromDegree(tones[call.tone].label, tones[call.tone].name)];
      case 'reading': return [t.exampleCall(call.example, call.book)];
    }
  }

  const line = (className, text) => el('p', { class: className }, text);
  const frame = (svg) => el('div', { class: 'neck-frame' }, svg);
  const inOrder = (tones, start) => [...tones.slice(start), ...tones.slice(0, start), tones[start]].map((n) => n.name).join(' ');

  function answerFor(call) {
    switch (call.type) {
      case 'scale': {
        if (call.scale === 'chromatic') return chromaticAnswer(call);
        const tones = T.spell(T.note(call.root), T.SCALES[call.scale]);
        return tonesAnswer(tones, call.degree, T.SCALES[call.scale]);
      }
      case 'triadArpeggio':
        return tonesAnswer(T.spell(T.note(call.root), T.TRIADS[call.quality]), call.tone, T.TRIADS[call.quality]);
      case 'chordArpeggio':
        return tonesAnswer(T.spell(T.note(call.root), call.formula), call.tone, call.formula);
      case 'chord': {
        const tones = T.spell(T.note(call.root || 'C'), call.formula);
        return [
          call.root ? null : line('detail', t.fromC),
          line('notes', tones.map((n) => n.name).join(' ')), line('detail formula', call.formula),
          tones.length > 4 ? line('detail', t.dropTones) : null,
          frame(neckFor(tones)),
        ];
      }
      case 'triad': case 'spread': return inversionsAnswer(call);
      case 'stringSet': return stringSetAnswer(call);
      case 'cycle':
        return pathAnswer(T.voiceLead(T.cycle(call.root, call.scale, call.interval), call));
      case 'voiceLead':
        return pathAnswer(T.voiceLead(call.chords.map((c) => ({ root: T.note(c.root), quality: c.quality })), call));
    }
  }

  function tonesAnswer(tones, start, formula) {
    return [
      line('notes', inOrder(tones, start)), line('detail formula', formula),
      frame(neckFor(tones, { start: tones[start].label })),
      line('detail', t.ringed),
    ];
  }

  function chromaticAnswer(call) {
    const root = T.pitchClass(T.note(call.root));
    const run = (names) => [...names.slice(root), ...names.slice(0, root), names[root]].join(' ');
    const sharp = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
    const flat = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
    return [
      line('detail', t.ascending), line('notes', run(sharp)),
      line('detail', t.descending), line('notes', run(flat).split(' ').reverse().join(' ')),
    ];
  }

  // Each inversion spelled low to high, beginning with the one called.
  function inversionsAnswer(call) {
    const tones = T.spell(T.note(call.root), T.TRIADS[call.quality]);
    const voicings = [0, 1, 2].map((i) => {
      const at = (call.inversion + i) % 3;
      const [a, b, c] = [tones[at], tones[(at + 1) % 3], tones[(at + 2) % 3]];
      return el('p', {}, el('strong', {}, (call.type === 'spread' ? [a, c, b] : [a, b, c]).map((n) => n.name).join(' ')), el('span', {}, t.inversion[at]));
    });
    return [line('detail', t.lowToHigh), el('div', { class: 'voicings' }, ...voicings), frame(neckFor(tones))];
  }

  function stringSetAnswer(call) {
    const voicings = T.closeTriads(T.note(call.root), call.quality, call.strings, call.inversion);
    const shapes = voicings.map((v) => v.frets.map((fret, i) => ({
      string: v.strings[i], fret, text: v.voices[i].label, root: v.voices[i].label === '1',
    })));
    const frets = voicings.flatMap((v) => v.frets);
    return [
      line('detail', t.lowToHigh),
      el('div', { class: 'voicings' }, ...voicings.map((v) => el('p', {},
        el('strong', {}, v.voices.map((n) => n.name).join(' ')),
        el('span', {}, t.inversion[v.inversion]), el('span', {}, t.fretsOn(v.frets.join('-')))))),
      frame(fretboard.draw({
        from: Math.min(...frets), to: Math.max(...frets), dots: shapes.flat(), shapes,
        label: t.neckLabel(voicings.map((v) => v.voices.map((n) => n.name).join(' ')).join(', ')),
      })),
    ];
  }

  function pathAnswer(path) {
    return [
      el('ol', { class: 'path' }, ...path.map((chord) => el('li', {},
        el('b', {}, triadSymbol(chord)), ...chord.voices.slice().reverse().map((n) => el('span', {}, n.name))))),
      line('detail', t.oneWay),
    ];
  }

  function callItem(call) {
    const [main, more] = callText(call);
    const words = [el('span', {}, main), more ? el('span', { class: 'more' }, more) : null];
    if (call.type === 'reading') return el('li', { class: 'call call-static' }, ...words);
    const answer = el('div', { class: 'call-answer', hidden: true });
    const button = el('button', {
      type: 'button', class: 'call', 'aria-expanded': 'false',
      onclick() {
        const open = button.getAttribute('aria-expanded') === 'false';
        button.setAttribute('aria-expanded', String(open));
        if (open && !answer.childNodes.length) answer.append(...answerFor(call).filter(Boolean));
        answer.hidden = !open;
      },
    }, ...words);
    return el('li', {}, button, answer);
  }

  function renderItem(item) {
    const exam = currentExam();
    const calls = exam.calls[item.id];
    const name = t.items[item.id];
    const list = el('ul', { class: 'calls' }, ...calls.map(callItem));
    const node = el('article', { class: 'item', id: `item-${item.id}` },
      el('div', {},
        el('h3', {}, name),
        line('task', t.task(item.id, state.level, calls[0])),
        t.tempo[item.id] ? line('task', t.tempo[item.id]) : null,
        calls.length ? el('button', {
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
    renderChordList();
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

  // ---------- reference and results ----------
  function renderChordList() {
    const list = E.listOf(state.level);
    $('chord-list-title').textContent = t.chordList(list);
    $('chord-list-body').replaceChildren(el('table', {}, el('tbody', {}, ...T.CHORDS[list].map(([symbol, formula], i) => el('tr', {},
      el('th', { scope: 'row' }, `C${symbol}`),
      el('td', {}, T.spell(T.note('C'), formula).map((n) => n.name).join(' ')),
      el('td', { class: 'formula' }, formula),
      el('td', { class: 'none' }, i < T.ARPEGGIO_COUNT[list] ? t.alsoArpeggio : ''))))));
  }

  function renderResults() {
    if (!state.results.length) {
      $('results').replaceChildren(line('none', t.noResults));
      return;
    }
    const date = new Intl.DateTimeFormat(state.language === 'zh' ? 'zh-TW' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' });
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
  // Addresses look like #drill-3 and #exam-3; #level-3 opens that exam too.
  function readAddress() {
    const match = location.hash.match(/^#(drill|exam|level)(?:-([1-8]))?$/);
    if (!match) return;
    state.view = match[1] === 'drill' ? 'drill' : 'exam';
    if (match[2]) state.level = Number(match[2]);
  }

  function go(view, level) {
    stopClock();
    pauseQuestion();
    const newScale = E.scaleOf(level) !== E.scaleOf(state.level);
    state.view = view;
    state.level = level;
    const address = `#${view}-${level}`;
    if (location.hash !== address) history.replaceState(null, '', address);
    if (newScale) question = null;
    save();
    render();
  }

  let calmReset = null;
  function render() {
    document.documentElement.lang = t.lang;
    for (const node of document.querySelectorAll('[data-t]')) node.textContent = t[node.dataset.t];
    $('language').lang = i18n[state.language === 'zh' ? 'en' : 'zh'].lang;
    $('levels').replaceChildren(...E.LEVELS.map((level) => el('button', {
      type: 'button', id: `level-button-${level}`, 'aria-pressed': String(level === state.level),
      onclick() { go(state.view, level); $(`level-button-${level}`).focus(); },
    }, String(level))));
    for (const view of ['drill', 'exam']) {
      const tab = $(`tab-${view}`);
      tab.href = `#${view}-${state.level}`;
      if (view === state.view) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
      $(view).hidden = view !== state.view;
    }
    $('drill-board').hidden = state.view !== 'drill';
    calmReset();
    $('how').replaceChildren(...t.how.map((text) => el('li', {}, text)));
    if (state.view === 'drill') {
      if (question) { resumeQuestion(); renderDrill(); } else ask();
    } else renderExam();
  }

  // ---------- events ----------
  $('show').addEventListener('click', showAnswer);
  $('skip').addEventListener('click', ask);
  calmReset = confirmTwice($('reset-drill'), () => t.resetDrill, () => {
    state.drill.scales[E.scaleOf(state.level)] = {};
    question = null;
    ask();
  });
  $('language').addEventListener('click', () => {
    state.language = state.language === 'zh' ? 'en' : 'zh';
    t = i18n[state.language];
    save();
    render();
  });
  for (const view of ['drill', 'exam']) {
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
    save();
    renderClock();
    renderResults();
    $('save-result').disabled = true;
    $('save-note').textContent = t.saved;
  });
  if (window.self === window.top) {
    $('print').hidden = false;
    $('print').addEventListener('click', () => window.print());
  }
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
