// The requirements page: everything the level sheet asks for, then the notes to memorize in any key.
(function (global) {
  'use strict';
  const { theory: T, exam: E, drill: D, calls } = global.GP;
  const { el } = global.GP.dom;

  // ---------- what the sheet asks ----------
  function keysLine(t, item, level) {
    if (!D.ITEMS.includes(item)) return null;
    if (level <= 4) return t.keysAre(E.KEYS_7.map((pc) => E.rootName(level, pc)).join(', '));
    return calls.tempo(t, item) ? t.allKeys : null; // the text itself names the key for the others
  }

  function requirement({ t, level, startDrill }, item) {
    const extra = item === 'mainScale' && level === 2 ? t.parallelKeys : item === 'triads' && level === 8 ? t.fortyEight : null;
    const asked = { chords: E.chordsAsked, chordArpeggios: E.arpeggiosAsked }[item];
    return el('article', { class: 'item' },
      el('h3', {}, t.items[item]),
      el('div', { class: 'asked' },
        calls.line('must', calls.task(t, item, level)),
        asked ? calls.line('symbols', asked(level).map(([symbol]) => symbol).join(', ')) : null,
        ...[keysLine(t, item, level), calls.tempo(t, item), extra].filter(Boolean).map((text) => calls.line('task', text))),
      D.ITEMS.includes(item) ? el('button', { type: 'button', class: 'plain', onclick: () => startDrill(item) }, t.drillThis) : null);
  }

  // ---------- notes to memorize ----------
  // rows: [name, formula, ...cells]. Cells marked with notes() can be covered, and uncovered one at a time.
  const notes = (text) => ({ notes: text });
  function table({ t, covered }, title, heads, rows, more) {
    const cell = (value) => {
      if (value == null || typeof value === 'string') return el('td', {}, value);
      if (!covered) return el('td', { class: 'notes' }, value.notes);
      const td = el('td', { class: 'notes' }, el('button', {
        type: 'button', class: 'cover', onclick() { td.replaceChildren(value.notes); td.tabIndex = -1; td.focus(); },
      }, t.reveal));
      return td;
    };
    return el('div', { class: 'block' },
      el('h3', {}, title), more ? el('p', { class: 'caption' }, more) : null,
      el('table', { class: heads.length > 3 ? 'learn even' : 'learn' },
        el('thead', {}, el('tr', {}, ...heads.map((h) => el('th', { scope: 'col' }, h)))),
        el('tbody', {}, ...rows.map(([name, formula, ...cells]) => el('tr', {},
          el('th', { scope: 'row' }, name, formula ? el('small', { class: 'formula' }, formula) : null), ...cells.map(cell))))));
  }

  function tables(context) {
    const { t, level, root } = context;
    const named = (formula) => T.note(E.rootName(level, root, formula));
    const spelled = (formula) => {
      const from = named(formula);
      return { name: T.noteName(from), tones: T.spell(from, formula) };
    };
    const out = [];

    const scale = E.scaleOf(level);
    const main = spelled(T.SCALES[scale]);
    out.push(table(context, t.scaleCall(main.name, scale), [t.colMode, t.colNotes, t.colChord], T.MODES[scale].map(([name, chord], i) => {
      const formula = T.modeFormula(scale, i);
      const from = main.tones[i];
      return [`${from.name} ${name}`, formula, notes(calls.names(T.spell(from.note, formula))), from.name + chord];
    })));

    const [second, other] = E.secondScales(level);
    if (second === 'chromatic') {
      const { name } = spelled('1');
      const { up, down } = calls.chromaticRun(name);
      out.push(table(context, t.scaleCall(name, second), ['', t.colNotes], [[t.ascending, null, notes(up)], [t.descending, null, notes(down)]]));
    } else {
      out.push(table(context, calls.topicName(t, 'secondScale', level), [t.items.mainScale, t.colNotes], [second, other].filter(Boolean).map((id) => {
        const { name, tones } = spelled(T.SCALES[id]);
        return [t.scaleCall(name, id), T.SCALES[id], notes(calls.names(tones))];
      })));
    }

    const triadRows = (qualities, spread) => qualities.map((quality) => {
      const { name, tones } = spelled(T.TRIADS[quality]);
      return [`${name} ${t.qualities[quality]}`, T.TRIADS[quality], ...[0, 1, 2].map((i) => notes(calls.names(calls.voices(tones, i, spread))))];
    });
    const both = (a, b) => `${t.items[a]}${t.comma}${t.items[b]}`;
    const triadHeads = [t.colTriad, ...t.inversion];
    const cycles = level >= 5 && level <= 7;
    const separate = cycles || E.arpeggioQualities(level).some((q) => !E.triadQualities(level).includes(q));
    if (cycles) {
      out.push(table(context, `${t.items.triads}${t.comma}${t.scaleCall('C', scale)}`, [t.cycle, t.items.triads],
        E.deck(level, 'triads').cards.map((card) => [t.cycleCall(card.interval), null, notes(calls.cycleChords(card).join(' '))]), t.cyclesNote));
    } else {
      const spread = level === 3 || level === 4;
      out.push(table(context, separate ? t.items.triads : both('triads', 'triadArpeggios'), triadHeads, triadRows(E.triadQualities(level), spread), `${t.lowToHigh}${t.comma}${spread ? t.spread : t.close}`));
    }
    if (separate) {
      out.push(table(context, t.items.triadArpeggios, triadHeads, triadRows(E.arpeggioQualities(level), false)));
    }

    const chordTable = (title, chords) => table(context, title, [t.colChord, t.colNotes], chords.map(([symbol, formula]) => {
      const { name, tones } = spelled(formula);
      return [name + symbol, formula, notes(calls.names(tones))];
    }), t.chordList(E.listOf(level)));
    const arpeggios = E.arpeggiosAsked(level);
    const rest = E.chordsAsked(level).slice(arpeggios.length);
    out.push(chordTable(both('chords', 'chordArpeggios'), arpeggios));
    if (rest.length) out.push(chordTable(t.items.chords, rest));
    return out;
  }

  function render(container, context) {
    const { t, level, root, covered, choose, print } = context;
    const sections = [...new Set(E.ITEMS.map((i) => i.section))];
    container.replaceChildren(
      el('div', { class: 'exam-head' }, el('h1', { class: 'title' }, t.guideTitle(level)),
        print ? el('button', { type: 'button', onclick: print }, t.print) : null),
      el('p', { class: 'caption' }, t.guideSource),
      ...sections.map((section) => el('section', { class: 'exam-section' }, el('h2', {}, t.sections[section]),
        ...E.ITEMS.filter((i) => i.section === section).map((i) => requirement(context, i.id)))),
      el('section', { class: 'learn-notes' },
        el('h2', {}, t.tablesTitle),
        el('div', { class: 'tools' },
          el('div', { class: 'tool', role: 'group', 'aria-label': t.root },
            el('span', { class: 'name' }, t.root),
            el('div', { class: 'segmented roots' }, ...E.keysOf(level).map((pc) => el('button', {
              type: 'button', id: `root-${pc}`, 'aria-pressed': String(pc === root), onclick: () => choose({ root: pc }, `root-${pc}`),
            }, E.rootName(level, pc, '1'))))),
          el('button', { type: 'button', id: 'cover', onclick: () => choose({ covered: !covered }, 'cover') }, covered ? t.uncover : t.cover)),
        ...tables(context)));
  }

  global.GP = Object.assign(global.GP || {}, { guide: { render } });
})(window);
