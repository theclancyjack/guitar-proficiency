// Interface languages. Each file in js/lang adds one with GP.language(code, build).
// Names of scales, modes, chords and triad qualities stay in English everywhere, because the exam is called in English.
(function (global) {
  'use strict';

  const SCALE = {
    major: 'major', melodicMinor: 'melodic minor', harmonicMinor: 'harmonic minor', harmonicMajor: 'harmonic major',
    chromatic: 'chromatic', wholeTone: 'whole tone', diminished: 'diminished (whole-half)',
    majorPentatonic: 'major pentatonic', minorPentatonic: 'minor pentatonic',
  };
  const capital = (s) => s[0].toUpperCase() + s.slice(1);

  const shared = (locale) => {
    const percent = new Intl.NumberFormat(locale, { style: 'percent' });
    return {
      brand: 'Guitar Proficiency',
      footCreditName: 'Berklee Guitar Proficiency Final, Mock Exam',
      scaleWord: (scale) => SCALE[scale],
      scaleName: (scale) => capital(SCALE[scale]),
      scaleCall: (root, scale) => `${root} ${SCALE[scale]}`,
      cycle: 'Cycle',
      cycleCall: (n) => `Cycle ${n}`,
      pentatonic: 'Pentatonic',
      qualities: { major: 'major', minor: 'minor', diminished: 'diminished', augmented: 'augmented' },
      num: (n, digits = 0) => new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n),
      percent: (n) => percent.format(n),
    };
  };

  const i18n = {}; // in the order of the language buttons
  function language(code, locale, build) {
    const base = shared(locale);
    i18n[code] = { ...base, lang: code, locale, ...build({ SCALE, capital, num: base.num }) };
  }

  global.GP = Object.assign(global.GP || {}, { i18n, language });
  if (typeof module !== 'undefined') module.exports = i18n;
})(typeof window !== 'undefined' ? window : globalThis);
