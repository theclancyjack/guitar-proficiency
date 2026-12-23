GP.language('en', 'en-US', ({ SCALE, capital, num }) => {
  const ordinal = (n) => n + (['th', 'st', 'nd', 'rd'][n > 3 ? 0 : n]);
  const count = (n, word) => `${num(n)} ${word}${n === 1 ? '' : 's'}`;
  return {
    name: 'English',
    language: 'Language',
    drill: 'Drill',
    guide: 'Requirements',
    exam: 'Mock exam',
    progress: 'Progress',
    level: 'Level',
    noStorage: 'This browser is blocking storage, so progress will be lost when you close the page.',

    // ---------- the exam items ----------
    sections: { scales: 'Scales', triads: 'Triads', chords: 'Four-part chords', performance: 'Performance' },
    items: {
      mainScale: 'Scale', secondScale: 'Second scale', triads: 'Triads', triadArpeggios: 'Triad arpeggios',
      chords: 'Chords', chordArpeggios: 'Chord arpeggios', piece: 'Prepared piece', reading: 'Sight-reading',
    },
    octaves: (n) => ['one octave', 'two octaves', 'three octaves'][n - 1],
    // What the level sheet asks for, item by item.
    task(id, level, { scale, octaves, quality, list, chords }) {
      const all = 'major, minor, augmented and diminished triads';
      switch (id) {
        case 'mainScale': return `${capital(scale)} scale for ${octaves}, starting on any of its seven degrees.`;
        case 'secondScale': return level % 4
          ? `${capital(scale)} scale for ${octaves}, starting on the root.`
          : `Major pentatonic (1 2 3 5 6) and minor pentatonic (1 2 ♭3 5 6) for ${octaves}, starting on the root.`;
        case 'triads': return [
          `${capital(all)} in close position. Start in root position and move across the fingerboard for one octave.`,
          `${capital(all)} in close position on all four string sets: 1-2-3, 2-3-4, 3-4-5 and 4-5-6. Start in any inversion, go up one octave and come back down.`,
          'Major and minor triads in spread (open) position for one octave, starting in any inversion.',
          'Augmented and diminished triads in spread (open) position for one octave, starting in any inversion.',
        ][level - 1] || (level === 8
          ? `${capital(all)}, voice-led chromatically, in close and in spread position.`
          : `The seven triads of C ${scale}, voice-led through six cycles. Start in root position, 1st inversion and 2nd inversion, in close and in spread position.`);
        case 'triadArpeggios': return level <= 4
          ? `${capital(all)} as arpeggios for ${octaves}, starting on ${level <= 2 ? 'the root' : 'any chord tone'}.`
          : `${capital(quality)} triads as arpeggios for ${octaves}, starting on any chord tone.`;
        case 'chords': return `${chords} chords from List ${list}, ${[
          'one voicing of each', 'two voicings of each', 'every inversion, in a key you choose', 'every inversion, in every key',
        ][Math.ceil(level / 2) - 1]}.`;
        case 'chordArpeggios': return `${chords} chords from List ${list} as arpeggios for ${octaves}, starting on ${level <= 2 ? 'the root' : 'any chord tone'}.`;
        case 'piece': return level <= 4
          ? 'A piece your instructor has approved, three minutes at most. Bring notation for the test team.'
          : 'A piece your instructor has approved.';
        case 'reading': return 'Music at your level: single notes, and chords written as rhythm slashes.';
      }
    },
    tempo: { scales: 'Sixteenth notes at quarter = 60 or faster.', arpeggios: 'Eighth notes at quarter = 60 or faster.' },
    comma: ', ',
    inversion: ['root position', '1st inversion', '2nd inversion'],
    close: 'close', spread: 'spread',
    voicing: ['one voicing', 'two voicings', 'every inversion'],
    fromDegree: (label, name) => (label === '1' ? 'from the root' : `from ${label} (${name})`),
    fromTone: (label) => (label === '1' ? 'From the root' : `From the ${label === '3' ? '3rd' : '5th'}`),
    startsFrom: (inversion) => `from ${inversion}`,
    startsIn: (inversion) => `first chord in ${inversion}`,
    stringsCall: (set) => `strings ${set}`,
    yourKey: 'your key',
    exampleCall: (example, book) => (book ? `Reading level ${book}, example ${example}` : `Example ${example}`),

    // ---------- answers ----------
    neckLabel: (what) => `Fretboard showing ${what}`,
    ascending: 'Up', descending: 'Down',
    lowToHigh: 'Low to high',
    fretsOn: (frets) => `Frets ${frets}`,
    oneWay: 'One smooth way through, top voice at the top. Other starting octaves and directions work too.',
    fromC: 'Spelled from C',
    dropTones: 'More tones than a four-note grip can hold. The root and the 5th are the usual ones to leave out.',
    ringed: 'The ring marks the note to start on.',

    // ---------- drill ----------
    everything: 'Everything',
    modes: 'Modes',
    topic: 'What to drill',
    drillTitle: (scale) => `Modes of ${SCALE[scale]}`,
    drillStatus: (kind, due, fresh, today) => `${{ review: 'Review', new: 'New card', extra: 'Extra practice' }[kind]}. ${due} due, ${fresh} new, ${today} answered today.`,
    askDegree: (n, parent, scale) => `${ordinal(n)} mode of ${parent} ${SCALE[scale]}`,
    hint: 'Play it, then check.',
    hintDegree: 'Name it, play it, then check.',
    builds: (chord) => `Goes with ${chord}`,
    took: (time) => `Answered in ${time}`,
    seconds: (s) => `${s} s`,
    show: 'Show answer',
    skip: 'Skip',
    ratings: ['Again', 'Hard', 'Good', 'Easy'],
    unchanged: 'no change',
    ask: 'Ask modes by',
    askBoth: 'Both', askName: 'Name', askNumber: 'Degree',
    neck: 'Neck',
    neckPosition: 'One position', neckWhole: 'Whole neck',
    labels: 'Labels',
    labelDegrees: 'Degrees', labelNotes: 'Notes',
    emptyNeck: 'Empty fretboard, waiting for the answer',
    otherFingering: 'Your own fingering is fine if the notes match.',

    boardTitle: 'Your cards',
    colCard: 'Card', colFormula: 'Formula', colAccuracy: 'Accuracy', colTime: 'Typical time', colNext: 'Next review',
    colTopic: 'Item', colLearned: 'Learned', colDue: 'Due now',
    notYet: 'Not asked yet',
    accuracy: (ok, all) => `${ok} of ${all}`,
    slowest: 'slowest',
    now: 'Now',
    in: (time) => `In ${time}`,
    units: { m: (n) => `${n} min`, h: (n) => `${n} h`, d: (n) => `${n} d`, mo: (n) => `${n} mo` },
    resetDrill: 'Reset these cards',
    confirmReset: 'Press again to erase it',

    howTitle: 'How the drill works',
    how: [
      'Each level has six decks: modes, the second scale, triads, triad arpeggios, chords and chord arpeggios. Everything mixes them. The prepared piece and sight-reading have no single right answer, so they are only in the mock exam.',
      'A card is one mode, triad, cycle or chord. The key, inversion, strings and starting note are drawn at random, so a card only counts as known when you can play it anywhere.',
      'Rate yourself after each answer. Again brings the card back in a minute. Three Goods move it to tomorrow, and the gaps grow from there.',
      'When nothing is due you can keep going. Extra practice leans toward the cards you miss or take longest on, and leaves the schedule alone unless you press Again.',
      'A practice day runs until 4 am, so a session past midnight still counts for the same day. Progress keeps your streak, calendar and history.',
      'Accuracy covers your last 20 answers. Typical time is the median of the last 10, measured until you ask for the answer.',
      'Keys: Space shows the answer and then rates it Good, 1 to 4 rate, S skips.',
    ],

    // ---------- requirements ----------
    guideTitle: (level) => `Level ${level} requirements`,
    guideSource: 'Everything on the guitar department level sheet dated September 17, 2003, in our own words. Check the current version with your department before you test.',
    keysAre: (keys) => `Keys: ${keys}.`,
    allKeys: 'All twelve keys.',
    parallelKeys: 'Minor keys are parallel to the major ones: C major goes with C melodic minor.',
    fortyEight: 'The sheet calls this “48 to 48”. That most likely means all 48 triads, 12 roots times 4 qualities. Confirm it with your instructor.',
    drillThis: 'Drill this',
    tablesTitle: 'Notes to memorize',
    root: 'Root',
    cover: 'Cover the notes',
    uncover: 'Show all notes',
    reveal: 'Show',
    colMode: 'Mode', colNotes: 'Notes', colChord: 'Chord', colTriad: 'Triad',
    cyclesNote: 'The number is the interval from each root up to the next. After seven chords you are back at the first.',
    chordList: (list) => `List ${list}`,

    // ---------- mock exam ----------
    examTitle: (level) => `Level ${level} mock exam`,
    timerStart: 'Start timer', timerPause: 'Pause timer', timerResume: 'Resume timer',
    total: (score) => `${score} of 100`,
    newExam: 'New exam',
    newCalls: 'New calls',
    print: 'Print',
    score: 'Score',
    scoreFor: (item, max) => `Score for ${item}, out of ${max}`,
    pieceName: 'Piece title',
    saveResult: 'Save result',
    saved: 'Saved',
    resultsTitle: 'Results',
    noResults: 'Score at least one item, then save the result to compare it with the next one.',
    colDate: 'Date', colLevel: 'Level', colScore: 'Score', colDuration: 'Time',
    clearResults: 'Clear results',

    // ---------- progress ----------
    progressTitle: 'Your progress',
    nothingYet: 'Nothing here yet',
    nothingYetMore: 'Answer a question in the drill, or save a mock exam, and your practice shows up here.',
    startDrill: 'Start the drill',
    streak: (n) => `${n}-day streak`,
    noStreak: 'No streak right now',
    summary: ({ answers, minutes, longest, allAnswers, allDays }) => `Today: ${count(answers, 'answer')}${answers ? ` in ${minutes} min` : ''}. Longest streak: ${count(longest, 'day')}. In all: ${count(allAnswers, 'answer')} on ${count(allDays, 'day')}.`,
    calendarTitle: 'Practice calendar',
    calendarIdle: (n) => `${count(n, 'day')} practiced in the last year. Point at a day or tap it for details.`,
    calendarLabel: (n) => `Practice calendar for the last year, ${count(n, 'day')} practiced. Use the arrow keys to read a day.`,
    dayEmpty: (date) => `${date}: no practice`,
    dayAnswers: (n, remembered, minutes) => `${count(n, 'answer')}, ${remembered} remembered, ${minutes} min`,
    dayLine: (date, answers, exams) => `${date}: ${[answers, exams ? count(exams, 'mock exam') : null].filter(Boolean).join(', ')}`,
    fromTo: (a, b) => `${a} to ${b}`,
    orMore: (n) => `${n} or more`,
    answersADay: 'answers a day',
    cardsTitle: (level) => `How well level ${level} sticks`,
    cardsNote: 'The gap is the time between reviews. It grows each time you get a due card right.',
    stages: { new: 'New', learning: 'Learning' },
    stageLegend: { new: 'New', learning: 'Learning', young: 'Young, under 21 days', mature: 'Mature, 21 days or more' },
    gap: (time) => `${time} gap`,
    today: 'Today',
    forecastTitle: 'Reviews coming up',
    forecastIdle: (n, later) => `${count(n, 'card')} in the next 14 days${later ? `, ${later} later` : ''}, all levels.`,
    forecastLine: (date, n) => `${date}: ${n ? count(n, 'card') : 'nothing due'}`,
    timeTitle: 'Answer time',
    timeIdle: 'Typical time for one question, last 30 days.',
    rememberedTitle: 'Remembered',
    rememberedIdle: 'Answers you did not rate Again, last 30 days.',
    pointLine: (date, value, n) => `${date}: ${value} over ${count(n, 'answer')}`,
    trendEmpty: 'No answers in the last 30 days.',
    byDay: 'Day by day',
    colAnswers: 'Answers', colPractice: 'Practice time',
    historyTitle: 'Answer history',
    colWhen: 'When', colAsked: 'Question', colRating: 'Rating', colTook: 'Time',
    showMore: 'Show more',

    // ---------- backup ----------
    dataTitle: 'Your data',
    dataNote: 'Your progress is saved only in this browser, on this device. Clearing site data erases it, and Safari may erase it when you have not opened this page for seven days. Download a backup to keep it, or to move it to another device.',
    download: 'Download backup',
    downloaded: 'Backup downloaded',
    restore: 'Restore backup',
    badFile: 'That file is not a backup from this page. Nothing was changed.',
    confirmRestore: (date, n) => `Backup${date ? ` from ${date}` : ''} with ${count(n, 'answer')}. It replaces everything saved here.`,
    replace: 'Replace',
    cancel: 'Cancel',
    restored: 'Backup restored',
    eraseAll: 'Erase all progress',
    erased: 'All progress erased',

    footUnofficial: 'An unofficial study tool, not affiliated with Berklee College of Music. Check the current requirements with your department before you test.',
    footData: 'Progress stays in this browser. Nothing is sent anywhere.',
    footBy: 'Made by',
    footSheet: 'Requirements follow a guitar department level sheet dated September 17, 2003. Points and the number of calls follow',
  };
});
