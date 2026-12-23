// Words and pictures for the calls of an exam: what is asked, and the answer.
// Shared by the drill, the requirements, the mock exam and the history.
(function (global) {
  'use strict';
  const { theory: T, exam: E, drill: D, fretboard } = global.GP;
  const { el } = global.GP.dom;

  const TRIAD_SIGN = { major: '', minor: '−', diminished: '°', augmented: '+' };
  const triadSymbol = ({ root, quality }) => (typeof root === 'string' ? root : T.noteName(root)) + TRIAD_SIGN[quality];
  const stringSet = (strings) => strings.map((s) => 6 - s).join('-');
  const upper = (t, text) => text[0].toLocaleUpperCase(t.locale) + text.slice(1);
  const line = (className, text) => el('p', { class: className }, text);
  const names = (tones) => tones.map((n) => n.name).join(' ');

  // ---------- names ----------
  function topicName(t, topic, level) {
    if (topic === 'all') return t.everything;
    if (topic === 'mainScale') return t.modes;
    if (topic !== 'secondScale') return t.items[topic];
    const scales = E.secondScales(level);
    return scales.length > 1 ? t.pentatonic : t.scaleName(scales[0]).replace(/ \(.*/, '');
  }

  function cardName(t, item, level, index) {
    const card = E.deck(level, item).cards[index];
    switch (card.type) {
      case 'scale': return item === 'mainScale' ? T.MODES[card.scale][index][0] : t.scaleName(card.scale);
      case 'cycle': return t.cycleCall(card.interval);
      case 'voiceLead': return upper(t, card.spread ? t.spread : t.close);
      case 'chord': case 'chordArpeggio': return card.symbol;
      default: return card.tone == null ? upper(t, t.qualities[card.quality]) : t.fromTone(['1', '3', '5'][card.tone]);
    }
  }

  function cardFormula(item, level, index) {
    const card = E.deck(level, item).cards[index];
    if (item === 'mainScale') return T.modeFormula(card.scale, index);
    if (card.type === 'cycle') return cycleChords(card).slice(0, 7).join(' ');
    return card.formula || T.TRIADS[card.quality] || T.SCALES[card.scale] || '';
  }
  const cycleChords = ({ root, scale, interval }) => T.cycle(root, scale, interval).map(triadSymbol);

  // What the level sheet asks for in one item.
  const OCTAVES = {
    mainScale: E.scaleOctaves, secondScale: E.scaleOctaves, triadArpeggios: E.triadOctaves, chordArpeggios: E.chordOctaves,
  };
  function task(t, item, level) {
    const octaves = OCTAVES[item];
    return t.task(item, level, {
      scale: t.scaleWord(item === 'secondScale' ? E.secondScales(level)[0] : E.scaleOf(level)),
      octaves: octaves ? t.octaves(octaves(level)) : '',
      quality: E.arpeggioQualities(level)[0],
      list: E.listOf(level),
      chords: (item === 'chords' ? E.chordsAsked : E.arpeggiosAsked)(level).length,
    });
  }
  const tempo = (t, item) => ({
    mainScale: t.tempo.scales, secondScale: t.tempo.scales, triadArpeggios: t.tempo.arpeggios, chordArpeggios: t.tempo.arpeggios,
  }[item] || null);

  // How far to play, in a few words: what a call leaves unsaid.
  function range(t, item, level) {
    if (item === 'chords') return upper(t, t.voicing[Math.min(2, Math.ceil(level / 2) - 1)]);
    if (item !== 'triads') return upper(t, t.octaves(OCTAVES[item](level)));
    return level <= 4 ? upper(t, `${t.octaves(1)}${t.comma}${level <= 2 ? t.close : t.spread}`) : null;
  }

  // The words on a call: what is asked, then how to start.
  function words(t, call) {
    const from = (formula) => {
      const { label, name } = T.spell(T.note(call.root), formula)[call.type === 'scale' ? call.degree : call.tone];
      return t.fromDegree(label, name);
    };
    switch (call.type) {
      case 'scale': {
        const formula = T.SCALES[call.scale];
        return formula && formula.split(' ').length === 7 ? [t.scaleCall(call.root, call.scale), from(formula)] : [t.scaleCall(call.root, call.scale)];
      }
      case 'triad': return [`${call.root} ${t.qualities[call.quality]}`];
      case 'spread': return [`${call.root} ${t.qualities[call.quality]}`, t.startsFrom(t.inversion[call.inversion])];
      case 'stringSet': return [`${call.root} ${t.qualities[call.quality]}`, `${t.stringsCall(stringSet(call.strings))}${t.comma}${t.startsFrom(t.inversion[call.inversion])}`];
      case 'cycle': return [t.cycleCall(call.interval), `${call.spread ? t.spread : t.close}${t.comma}${t.startsIn(t.inversion[call.inversion])}`];
      case 'voiceLead': return [call.chords.map(triadSymbol).join('  '), `${call.spread ? t.spread : t.close}${t.comma}${t.startsIn(t.inversion[call.inversion])}`];
      case 'triadArpeggio': return [`${call.root} ${t.qualities[call.quality]}`, from(T.TRIADS[call.quality])];
      case 'chord': return call.root ? [call.root + call.symbol] : [call.symbol, t.yourKey];
      case 'chordArpeggio': return [call.root + call.symbol, from(call.formula)];
      case 'reading': return [t.exampleCall(call.example, call.book)];
    }
  }

  // ---------- answers ----------
  // view: { position, labels }. One position suits a line of single notes; chord tones need the whole neck.
  function neck(t, tones, { position, labels, start } = {}) {
    const { from, to, dots } = position ? T.modePosition(tones) : { from: 0, to: T.LAST_FRET, dots: T.neckMap(tones) };
    return fretboard.draw({
      from, to, label: t.neckLabel(names(tones)),
      dots: dots.map((d) => ({ ...d, text: labels === 'notes' ? d.name : d.label, start: start === d.label })),
    });
  }

  // Returns { text, figure }: the lines to read, and the picture.
  function answer(t, call, view = {}) {
    switch (call.type) {
      case 'scale':
        if (call.scale === 'chromatic') return chromatic(t, call);
        return tones(t, call, T.SCALES[call.scale], call.degree, view);
      case 'triadArpeggio': return tones(t, call, T.TRIADS[call.quality], call.tone, view);
      case 'chordArpeggio': return tones(t, call, call.formula, call.tone, view);
      case 'chord': return chord(t, call, view);
      case 'triad': case 'spread': return inversions(t, call, view);
      case 'stringSet': return onStrings(t, call, view);
      case 'cycle': return path(t, T.voiceLead(T.cycle(call.root, call.scale, call.interval), call));
      case 'voiceLead': return path(t, T.voiceLead(call.chords.map((c) => ({ root: T.note(c.root), quality: c.quality })), call));
    }
  }

  function tones(t, call, formula, start, view) {
    const all = T.spell(T.note(call.root), formula);
    const run = [...all.slice(start), ...all.slice(0, start), all[start]];
    return {
      text: [line('notes', names(run)), line('detail formula', formula), line('detail', t.ringed)],
      figure: neck(t, all, { ...view, start: all[start].label }),
    };
  }

  const SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const FLATS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  function chromaticRun(rootName) {
    const root = T.pitchClass(T.note(rootName));
    const from = (list) => [...list.slice(root), ...list.slice(0, root), list[root]];
    return { up: from(SHARPS).join(' '), down: from(FLATS).reverse().join(' ') };
  }
  function chromatic(t, call) {
    const { up, down } = chromaticRun(call.root);
    return { text: [line('detail', t.ascending), line('notes', up), line('detail', t.descending), line('notes', down)], figure: null };
  }

  function chord(t, call, { labels }) {
    const all = T.spell(T.note(call.root || 'C'), call.formula);
    return {
      text: [
        call.root ? null : line('detail', t.fromC), line('notes', names(all)), line('detail formula', call.formula),
        all.length > 4 ? line('detail', t.dropTones) : null,
      ].filter(Boolean),
      figure: neck(t, all, { labels }),
    };
  }

  // The three voices of a triad, low to high.
  function voices(tones, inversion, spread) {
    const [a, b, c] = [0, 1, 2].map((i) => tones[(inversion + i) % 3]);
    return spread ? [a, c, b] : [a, b, c];
  }

  // Each inversion spelled low to high, beginning with the one called.
  function inversions(t, call, { labels }) {
    const all = T.spell(T.note(call.root), T.TRIADS[call.quality]);
    const order = [0, 1, 2].map((i) => (call.inversion + i) % 3);
    return {
      text: [
        line('detail', t.lowToHigh),
        el('div', { class: 'voicings' }, ...order.map((at) => el('p', {},
          el('strong', {}, names(voices(all, at, call.type === 'spread'))), el('span', {}, t.inversion[at])))),
      ],
      figure: neck(t, all, { labels }),
    };
  }

  function onStrings(t, call, { labels }) {
    const voicings = T.closeTriads(T.note(call.root), call.quality, call.strings, call.inversion);
    const shapes = voicings.map((v) => v.frets.map((fret, i) => ({
      string: v.strings[i], fret, text: labels === 'notes' ? v.voices[i].name : v.voices[i].label, root: v.voices[i].label === '1',
    })));
    const frets = voicings.flatMap((v) => v.frets);
    return {
      text: [
        line('detail', t.lowToHigh),
        el('div', { class: 'voicings' }, ...voicings.map((v) => el('p', {},
          el('strong', {}, names(v.voices)), el('span', {}, t.inversion[v.inversion]), el('span', {}, t.fretsOn(v.frets.join('-')))))),
      ],
      figure: fretboard.draw({
        from: Math.min(...frets), to: Math.max(...frets), dots: shapes.flat(), shapes,
        label: t.neckLabel(voicings.map((v) => names(v.voices)).join(', ')),
      }),
    };
  }

  const pathList = (chords) => el('ol', { class: 'path' }, ...chords.map(([name, ...rows]) => el('li', {}, el('b', {}, name), ...rows.map((n) => el('span', {}, n)))));
  const path = (t, chords) => ({
    text: [line('detail', t.oneWay)],
    figure: pathList(chords.map((c) => [triadSymbol(c), ...c.voices.slice().reverse().map((n) => n.name)])),
  });

  // The same picture before the answer: an empty neck, or an empty row of chords.
  function blank(t, call, { position }) {
    if (call && call.scale === 'chromatic') return null;
    if (call && (call.type === 'cycle' || call.type === 'voiceLead')) return pathList(Array.from({ length: 8 }, () => ['?', '\u00a0', '\u00a0', '\u00a0']));
    const near = position && !(call && !['scale', 'triadArpeggio', 'chordArpeggio'].includes(call.type));
    return fretboard.draw({ from: near ? 1 : 0, to: near ? 5 : T.LAST_FRET, numbers: !near, label: t.emptyNeck });
  }

  global.GP = Object.assign(global.GP || {}, {
    calls: { topicName, cardName, cardFormula, cycleChords, task, range, tempo, words, answer, blank, neck, names, voices, chromaticRun, line },
  });
})(window);
