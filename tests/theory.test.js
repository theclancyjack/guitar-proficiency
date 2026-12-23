const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/theory.js');

const names = (tones) => tones.map((t) => t.name).join(' ');
const scale = (root, id) => names(T.spell(T.note(root), T.SCALES[id]));

test('spells scales with one letter per degree', () => {
  assert.equal(scale('C', 'major'), 'C D E F G A B');
  assert.equal(scale('E♭', 'melodicMinor'), 'E♭ F G♭ A♭ B♭ C D');
  assert.equal(scale('G♯', 'harmonicMinor'), 'G♯ A♯ B C♯ D♯ E F♯♯');
  assert.equal(scale('D', 'harmonicMajor'), 'D E F♯ G A B♭ C♯');
  assert.equal(scale('C', 'diminished'), 'C D E♭ F G♭ A♭ A B');
  assert.equal(scale('F', 'minorPentatonic'), 'F G A♭ C D');
});

test('mode formulas match their names', () => {
  const base = {
    Ionian: '1 2 3 4 5 6 7', Dorian: '1 2 ♭3 4 5 6 ♭7', Phrygian: '1 ♭2 ♭3 4 5 ♭6 ♭7', Lydian: '1 2 3 ♯4 5 6 7',
    Mixolydian: '1 2 3 4 5 6 ♭7', Aeolian: '1 2 ♭3 4 5 ♭6 ♭7', Locrian: '1 ♭2 ♭3 4 ♭5 ♭6 ♭7', Altered: '1 ♭2 ♭3 ♭4 ♭5 ♭6 ♭7',
    'Melodic Minor': '1 2 ♭3 4 5 6 7', 'Harmonic Minor': '1 2 ♭3 4 5 ♭6 7', 'Harmonic Major': '1 2 3 4 5 ♭6 7',
  };
  for (const [id, modes] of Object.entries(T.MODES)) {
    modes.forEach(([name], i) => {
      const family = Object.keys(base).find((b) => name.startsWith(b));
      const degrees = base[family].split(' ');
      for (const change of name.slice(family.length).trim().split(' ').filter(Boolean)) {
        const degree = ((parseInt(change.replace(/\D/g, ''), 10) - 1) % 7) + 1;
        degrees[degree - 1] = change.replace(/[\d♮]/g, '') + degree;
      }
      assert.equal(T.modeFormula(id, i), degrees.join(' '), `${id} ${i + 1}: ${name}`);
    });
  }
});

test('each mode is labelled with the seventh chord it contains', () => {
  const shapes = { Δ7: [0, 4, 7, 11], '−7': [0, 3, 7, 10], 7: [0, 4, 7, 10], '−7♭5': [0, 3, 6, 10], '−Δ7': [0, 3, 7, 11], 'Δ7♯5': [0, 4, 8, 11], '°7': [0, 3, 6, 9] };
  for (const [id, modes] of Object.entries(T.MODES)) {
    modes.forEach(([name, chord], i) => {
      const tones = T.modeOnRoot(id, i, 0).tones;
      assert.deepEqual([0, 2, 4, 6].map((k) => tones[k].semitones), shapes[chord], `${id} ${name}`);
    });
  }
});

test('a mode and its parent scale hold the same notes, in all twelve keys', () => {
  for (const id of Object.keys(T.MODES)) {
    for (let i = 0; i < 7; i++) {
      for (let pc = 0; pc < 12; pc++) {
        for (const m of [T.modeOnRoot(id, i, pc), T.modeOfParent(id, i, pc)]) {
          const parent = T.spell(T.note(m.parent), T.SCALES[id]);
          assert.equal(parent[i].name, m.root);
          assert.deepEqual(parent.map((t) => t.name).sort(), m.tones.map((t) => t.name).sort());
          assert.ok(m.tones.every((t) => Math.abs(t.note.acc) <= 2), `${m.root} ${m.name}`);
        }
        assert.equal(T.pitchClass(T.note(T.modeOnRoot(id, i, pc).root)), pc);
        assert.equal(T.pitchClass(T.note(T.modeOfParent(id, i, pc).parent)), pc);
      }
    }
  }
});

test('a position starts on the 6th string and stays inside five frets', () => {
  for (let pc = 0; pc < 12; pc++) {
    const mode = T.modeOnRoot('harmonicMinor', 3, pc);
    const { from, to, dots } = T.modePosition(mode.tones);
    assert.deepEqual([dots[0].string, dots[0].fret, dots[0].root], [0, from, true]);
    assert.ok(dots.every((d) => d.fret >= from && d.fret <= to));
    assert.ok(dots.length >= 14, 'covers two octaves');
    for (const d of dots) {
      const tone = mode.tones.find((t) => t.name === d.name);
      assert.equal(T.mod(T.TUNING[d.string] + d.fret, 12), tone.pc);
    }
  }
});

test('close triads start in the inversion called, at the lowest playable spot, and climb an octave', () => {
  const frets = (root, quality, strings, inversion) =>
    T.closeTriads(T.note(root), quality, strings, inversion).map((v) => v.frets.join('-'));
  assert.deepEqual(frets('C', 'major', [3, 4, 5], 0), ['5-5-3', '9-8-8', '12-13-12', '17-17-15']);
  assert.deepEqual(frets('C', 'major', [3, 4, 5], 2), ['0-1-0', '5-5-3', '9-8-8', '12-13-12']);
  assert.deepEqual(frets('F', 'major', [2, 3, 4], 0), ['3-2-1', '7-5-6', '10-10-10', '15-14-13']);
  for (const quality of Object.keys(T.TRIADS)) {
    for (let pc = 0; pc < 12; pc++) {
      for (const inversion of [0, 1, 2]) {
        const line = T.closeTriads(T.rootFor(pc, T.TRIADS[quality]), quality, [0, 1, 2], inversion);
        assert.deepEqual(line.map((v) => v.inversion), [0, 1, 2, 3].map((i) => (inversion + i) % 3));
        assert.equal(line[3].pitches[0] - line[0].pitches[0], 12);
      }
    }
  }
});

test('voice leading in a diatonic cycle keeps the common tones and moves the right way', () => {
  const expected = { 2: [0, 0], 3: [2, -1], 4: [1, 1], 5: [1, -1], 6: [2, 1], 7: [0, 0] };
  for (const spread of [false, true]) {
    for (const [interval, [common, direction]] of Object.entries(expected)) {
      for (const inversion of [0, 1, 2]) {
        const line = T.voiceLead(T.cycle('C', 'major', Number(interval)), { spread, inversion });
        assert.equal(line.length, 8);
        assert.equal(line[0].root, 'C');
        assert.equal(line[7].root, 'C');
        assert.equal(line[0].inversion, inversion);
        for (let i = 1; i < 8; i++) {
          const moves = line[i].pitches.map((p, v) => p - line[i - 1].pitches[v]);
          assert.equal(moves.filter((m) => m === 0).length, common, `cycle ${interval}`);
          if (direction) assert.ok(moves.every((m) => m * direction >= 0), `cycle ${interval} direction`);
        }
      }
    }
  }
});
