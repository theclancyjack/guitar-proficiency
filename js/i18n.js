// Interface text. Musical terms stay in English in both languages, as they are used in class.
(function (global) {
  'use strict';

  const ordinal = (n) => n + (['th', 'st', 'nd', 'rd'][n > 3 ? 0 : n]);
  const SCALE = {
    major: 'major', melodicMinor: 'melodic minor', harmonicMinor: 'harmonic minor', harmonicMajor: 'harmonic major',
    chromatic: 'chromatic', wholeTone: 'whole tone', diminished: 'diminished (whole-half)',
    majorPentatonic: 'major pentatonic', minorPentatonic: 'minor pentatonic',
  };
  const count = (n, word) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`;
  const capital = (s) => s[0].toUpperCase() + s.slice(1);

  const en = {
    lang: 'en',
    locale: 'en-US',
    switchTo: '中文',
    brand: 'Guitar Proficiency',
    drill: 'Mode drill',
    exam: 'Mock exam',
    progress: 'Progress',
    level: 'Level',
    noStorage: 'This browser is blocking storage, so progress will be lost when you close the page.',

    drillTitle: (scale) => `Modes of ${SCALE[scale]}`,
    drillStatus: (kind, due, today) => `${{ review: 'Review', new: 'New mode', extra: 'Extra practice' }[kind]}. ${due || 'None'} due, ${today} answered today.`,
    askDegree: (n, parent, scale) => `${ordinal(n)} mode of ${parent} ${SCALE[scale]}`,
    hintName: 'Play it, then check.',
    hintDegree: 'Name it, play it, then check.',
    isDegree: (n, parent, scale) => `${ordinal(n)} mode of ${parent} ${SCALE[scale]}`,
    builds: (chord) => `Goes with ${chord}`,
    took: (time) => `Answered in ${time}`,
    seconds: (s) => `${s} s`,
    show: 'Show answer',
    skip: 'Skip',
    ratings: ['Again', 'Hard', 'Good', 'Easy'],
    unchanged: 'no change',
    ask: 'Ask by',
    askBoth: 'Both', askName: 'Mode name', askNumber: 'Degree',
    neck: 'Neck',
    neckPosition: 'One position', neckWhole: 'Whole neck',
    labels: 'Labels',
    labelDegrees: 'Degrees', labelNotes: 'Notes',
    emptyNeck: 'Empty fretboard, waiting for the answer',
    neckLabel: (what) => `Fretboard showing ${what}`,
    otherFingering: 'Your own fingering is fine if the notes match.',

    boardTitle: 'Your seven modes',
    colMode: 'Mode', colFormula: 'Formula', colAccuracy: 'Accuracy', colTime: 'Typical time', colNext: 'Next review',
    notYet: 'Not asked yet',
    accuracy: (ok, all) => `${ok} of ${all}`,
    slowest: 'slowest',
    now: 'Now',
    in: (time) => `In ${time}`,
    units: { m: (n) => `${n} min`, h: (n) => `${n} h`, d: (n) => `${n} d`, mo: (n) => `${n} mo` },
    resetDrill: 'Reset this scale',
    confirmReset: 'Press again to erase it',

    howTitle: 'How the drill works',
    how: [
      'There are seven cards, one for each mode. The key is drawn at random every time, so a mode only counts as known when you can find it in any key.',
      'Rate yourself after each answer. Again brings the mode back in a minute. Three Goods, each in a different key, move it to tomorrow, and the gaps grow from there.',
      'When nothing is due you can keep going. Extra practice leans toward the modes you miss or take longest on, and leaves the schedule alone unless you press Again.',
      'A practice day runs until 4 am, so a session past midnight still counts for the same day. Progress keeps your streak, calendar and history.',
      'Accuracy covers your last 20 answers. Typical time is the median of the last 10, measured until you ask for the answer.',
      'Keys: Space shows the answer and then rates it Good, 1 to 4 rate, S skips.',
    ],

    examTitle: (level) => `Level ${level} mock exam`,
    timerStart: 'Start timer', timerPause: 'Pause timer', timerResume: 'Resume timer',
    total: (score) => `${score} of 100`,
    newExam: 'New exam',
    newCalls: 'New calls',
    print: 'Print',
    points: (n) => (n === 1 ? '1 point' : `${n} points`),
    score: 'Score',
    scoreFor: (item, max) => `Score for ${item}, out of ${max}`,
    sections: { scales: 'Scales', triads: 'Triads', chords: 'Four-part chords', performance: 'Performance' },
    items: {
      mainScale: 'Scale', secondScale: 'Second scale', triads: 'Triads', triadArpeggios: 'Triad arpeggios',
      chords: 'Chords', chordArpeggios: 'Chord arpeggios', piece: 'Prepared piece', reading: 'Sight-reading',
    },
    tempo: Object.fromEntries([
      ['mainScale', 'sixteenth'], ['secondScale', 'sixteenth'], ['triadArpeggios', 'eighth'], ['chordArpeggios', 'eighth'],
    ].map(([id, value]) => [id, `At least ${value} notes at quarter = 60.`])),
    octaves: (n) => (n === 1 ? 'one octave' : n === 2 ? 'two octaves' : 'three octaves'),
    task(id, level, call) {
      const low = level <= 4;
      const oct = call && call.octaves ? en.octaves(call.octaves) : '';
      const list = level % 2 ? 'A' : 'B';
      switch (id) {
        case 'mainScale': return `${capital(SCALE[call.scale])}, ${oct}, starting on the degree called.`;
        case 'secondScale': return level % 4 === 0
          ? `Major pentatonic (1 2 3 5 6) and minor pentatonic (1 2 ♭3 5 6), ${oct} from the root.`
          : `${capital(SCALE[call.scale])}, ${oct} from the root.`;
        case 'triads': return {
          1: 'Close triads across the fingerboard for one octave, starting in root position.',
          2: 'Close triads on every string set. Start in the inversion called, go up one octave and come back down.',
          3: 'Major and minor spread triads for one octave, starting in the inversion called.',
          4: 'Augmented and diminished spread triads for one octave, starting in the inversion called.',
          8: 'Connect all four triad qualities chromatically with as little movement as possible, once close and once spread.',
        }[level] || `Voice-lead the triads of C ${SCALE[call.scale]} through each cycle until you are back at the first chord.`;
        case 'triadArpeggios': return level <= 2
          ? `Any triad quality, ${oct}, from the root.`
          : level <= 4 ? `Any triad quality, ${oct}, from the chord tone called.`
            : `${capital(call.quality)} triads, ${oct}, from the chord tone called.`;
        case 'chords': return `List ${list}. ` + (level <= 2 ? 'One voicing of each.' : level <= 4 ? 'Two voicings of each.'
          : level <= 6 ? 'Every inversion, in a key you choose.' : 'Every inversion, in the key called.');
        case 'chordArpeggios': return `List ${list}, ${oct}, from the ${level <= 2 ? 'root' : 'chord tone called'}.`;
        case 'piece': return low
          ? 'A piece your instructor has approved, three minutes at most. Bring notation for the test team.'
          : 'A piece your instructor has approved.';
        case 'reading': return 'Single notes, and chords written as rhythm slashes.';
      }
    },
    fromDegree: (label, name) => (label === '1' ? 'from the root' : `from ${label} (${name})`),
    scaleCall: (root, scale) => `${root} ${SCALE[scale]}`,
    inversion: ['root position', '1st inversion', '2nd inversion'],
    comma: ', ',
    close: 'close', spread: 'spread',
    stringsCall: (set) => `strings ${set}`,
    startsFrom: (inversion) => `from ${inversion}`,
    cycleCall: (n) => `Cycle ${n}`,
    startsIn: (inversion) => `first chord in ${inversion}`,
    arpeggio: 'arpeggio',
    yourKey: 'your key',
    exampleCall: (example, book) => (book ? `Reading level ${book}, example ${example}` : `Example ${example}`),
    qualities: { major: 'major', minor: 'minor', diminished: 'diminished', augmented: 'augmented' },
    ascending: 'Up', descending: 'Down',
    lowToHigh: 'Low to high',
    fretsOn: (frets) => `Frets ${frets}`,
    oneWay: 'One smooth way through, top voice at the top. Other starting octaves and directions work too.',
    fromC: 'Spelled from C',
    dropTones: 'More tones than a four-note grip can hold. The root and the 5th are the usual ones to leave out.',
    ringed: 'The ring marks the note to start on.',
    pieceName: 'Piece title',
    saveResult: 'Save result',
    saved: 'Saved',
    resultsTitle: 'Results',
    noResults: 'Score at least one item, then save the result to compare it with the next one.',
    colDate: 'Date', colLevel: 'Level', colScore: 'Score', colDuration: 'Time',
    clearResults: 'Clear results',
    chordList: (list) => `Every List ${list} chord, spelled from C`,
    alsoArpeggio: 'also as an arpeggio',

    progressTitle: 'Your progress',
    nothingYet: 'Nothing here yet',
    nothingYetMore: 'Answer a question in the mode drill, or save a mock exam, and your practice shows up here.',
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
    modesTitle: 'How well each mode sticks',
    modesNote: 'The gap is the time between reviews. It grows each time you get a due mode right.',
    scaleName: (scale) => capital(SCALE[scale]),
    stages: { new: 'New', learning: 'Learning' },
    stageLegend: { new: 'New', learning: 'Learning', young: 'Young, under 21 days', mature: 'Mature, 21 days or more' },
    gap: (time) => `${time} gap`,
    today: 'Today',
    forecastTitle: 'Reviews coming up',
    forecastIdle: (n, later) => `${count(n, 'mode')} in the next 14 days${later ? `, ${later} later` : ''}.`,
    forecastLine: (date, n) => `${date}: ${n ? count(n, 'mode') : 'nothing due'}`,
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
    footCreditName: 'Berklee Guitar Proficiency Final, Mock Exam',
  };

  const zh = {
    ...en,
    lang: 'zh-Hant',
    locale: 'zh-TW',
    switchTo: 'English',
    drill: 'Mode 練習',
    exam: '模擬考',
    progress: '學習紀錄',
    noStorage: '這個瀏覽器擋住了儲存功能，關掉頁面後進度會消失。',

    drillTitle: (scale) => `${capital(SCALE[scale])} 的七個 mode`,
    drillStatus: (kind, due, today) => `${{ review: '複習', new: '新的 mode', extra: '加練' }[kind]}。${due ? `還有 ${due} 個該練` : '沒有到期的'}，今天答了 ${today} 題。`,
    askDegree: (n, parent, scale) => `${parent} ${SCALE[scale]} 的第 ${n} 個 mode`,
    hintName: '先彈，再看答案。',
    hintDegree: '說出名稱、彈出來，再看答案。',
    isDegree: (n, parent, scale) => `${parent} ${SCALE[scale]} 的第 ${n} 個 mode`,
    builds: (chord) => `配 ${chord}`,
    took: (time) => `這題花了 ${time}`,
    seconds: (s) => `${s} 秒`,
    show: '看答案',
    skip: '跳過',
    ratings: ['重來', '吃力', '記得', '很熟'],
    unchanged: '不改排程',
    ask: '出題方式',
    askBoth: '混合', askName: 'Mode 名稱', askNumber: '級數',
    neck: '指板',
    neckPosition: '單一把位', neckWhole: '整條指板',
    labels: '標示',
    labelDegrees: '級數', labelNotes: '音名',
    emptyNeck: '空白指板，等你看答案',
    neckLabel: (what) => `指板圖：${what}`,
    otherFingering: '音對就好，指法可以用你自己的。',

    boardTitle: '七個 mode 的掌握度',
    colMode: 'Mode', colFormula: '組成', colAccuracy: '答對', colTime: '通常花多久', colNext: '下次複習',
    notYet: '還沒考過',
    accuracy: (ok, all) => `${ok} / ${all}`,
    slowest: '最慢',
    now: '現在',
    in: (time) => `${time}後`,
    units: { m: (n) => `${n} 分鐘`, h: (n) => `${n} 小時`, d: (n) => `${n} 天`, mo: (n) => `${n} 個月` },
    resetDrill: '清除這個音階的進度',
    confirmReset: '再按一次就清除',

    howTitle: '這個練習怎麼運作',
    how: [
      '只有七張卡，一個 mode 一張。Key 每次隨機抽，所以要在任何 key 都找得到，才算真的會。',
      '看完答案後替自己評分。「重來」一分鐘後再考；在不同 key 按三次「記得」，就排到明天，之後間隔越來越長。',
      '沒有到期的卡也能繼續練。加練會多出你常錯或最慢的 mode，除非按「重來」，否則不影響排程。',
      '一天算到凌晨 4 點，練過半夜還是算同一天。連續天數、日曆和作答紀錄都在「學習紀錄」。',
      '答對率看最近 20 題。時間取最近 10 題的中位數，從出題算到你按下看答案。',
      '快捷鍵：空白鍵看答案，再按一次等於「記得」；1 到 4 評分；S 跳過。',
    ],

    examTitle: (level) => `Level ${level} 模擬考`,
    timerStart: '開始計時', timerPause: '暫停計時', timerResume: '繼續計時',
    total: (score) => `${score} / 100`,
    newExam: '重新出題',
    newCalls: '換一組',
    print: '列印',
    points: (n) => `${n} 分`,
    score: '得分',
    scoreFor: (item, max) => `${item}得分，滿分 ${max}`,
    sections: { scales: '音階', triads: '三和弦', chords: '四音和弦', performance: '演奏' },
    items: {
      mainScale: '音階', secondScale: '第二種音階', triads: '三和弦', triadArpeggios: '三和弦琶音',
      chords: '和弦', chordArpeggios: '和弦琶音', piece: '自選曲', reading: '視奏',
    },
    tempo: Object.fromEntries([
      ['mainScale', '十六分'], ['secondScale', '十六分'], ['triadArpeggios', '八分'], ['chordArpeggios', '八分'],
    ].map(([id, value]) => [id, `最低速度：四分音符 = 60，彈${value}音符。`])),
    octaves: (n) => `${n} 個八度`,
    task(id, level, call) {
      const oct = call && call.octaves ? zh.octaves(call.octaves) : '';
      const list = level % 2 ? 'A' : 'B';
      switch (id) {
        case 'mainScale': return `${capital(SCALE[call.scale])}，${oct}，從指定的級數開始。`;
        case 'secondScale': return level % 4 === 0
          ? `Major pentatonic（1 2 3 5 6）和 minor pentatonic（1 2 ♭3 5 6），${oct}，從根音開始。`
          : `${capital(SCALE[call.scale])}，${oct}，從根音開始。`;
        case 'triads': return {
          1: '密集三和弦，從原位開始，橫跨指板彈一個八度。',
          2: '每組弦都要彈密集三和弦。從指定的轉位開始，往上一個八度，再彈回來。',
          3: 'Major 和 minor 的開離（spread）三和弦，從指定的轉位開始彈一個八度。',
          4: 'Augmented 和 diminished 的開離（spread）三和弦，從指定的轉位開始彈一個八度。',
          8: '用最少的移動，把四種性質的三和弦半音階式地連接起來，密集和開離各彈一次。',
        }[level] || `把 C ${SCALE[call.scale]} 的三和弦照每個 cycle 走一圈，回到第一個和弦為止。`;
        case 'triadArpeggios': return level <= 2 ? `任何性質的三和弦，${oct}，從根音開始。`
          : level <= 4 ? `任何性質的三和弦，${oct}，從指定的和弦音開始。`
            : `${capital(call.quality)} 三和弦，${oct}，從指定的和弦音開始。`;
        case 'chords': return `List ${list}。` + (level <= 2 ? '每個和弦彈一種按法。' : level <= 4 ? '每個和弦彈兩種按法。'
          : level <= 6 ? '彈出所有轉位，key 自己選。' : '用指定的 key 彈出所有轉位。');
        case 'chordArpeggios': return `List ${list}，${oct}，從${level <= 2 ? '根音' : '指定的和弦音'}開始。`;
        case 'piece': return level <= 4 ? '老師同意的曲子，最長三分鐘。要準備樂譜給考官。' : '老師同意的曲子。';
        case 'reading': return '單音，以及用節奏斜線記譜的和弦。';
      }
    },
    fromDegree: (label, name) => (label === '1' ? '從根音開始' : `從 ${label}（${name}）開始`),
    inversion: ['原位', '第一轉位', '第二轉位'],
    comma: '，',
    close: '密集', spread: '開離',
    stringsCall: (set) => `第 ${set} 弦`,
    startsFrom: (inversion) => `從${inversion}開始`,
    startsIn: (inversion) => `第一個和弦用${inversion}`,
    arpeggio: '琶音',
    yourKey: 'key 自選',
    exampleCall: (example, book) => (book ? `視奏 level ${book}，範例 ${example}` : `範例 ${example}`),
    ascending: '上行', descending: '下行',
    lowToHigh: '由低到高',
    fretsOn: (frets) => `第 ${frets} 格`,
    oneWay: '這是其中一種順的走法，最高音寫在最上面。換起始八度或方向也可以。',
    fromC: '以 C 為例',
    dropTones: '音比四根手指按得到的多，通常先省略根音和 5 音。',
    ringed: '圈起來的是起始音。',
    pieceName: '曲名',
    saveResult: '儲存成績',
    saved: '已儲存',
    resultsTitle: '成績紀錄',
    noResults: '至少替一題打分數再儲存，下次就能比較。',
    colDate: '日期', colLevel: 'Level', colScore: '分數', colDuration: '用時',
    clearResults: '清除成績',
    chordList: (list) => `List ${list} 全部和弦，以 C 為例`,
    alsoArpeggio: '也會考琶音',

    progressTitle: '學習紀錄',
    nothingYet: '還沒有紀錄',
    nothingYetMore: '在 Mode 練習答一題，或存一次模擬考成績，這裡就會開始記錄。',
    startDrill: '開始練習',
    streak: (n) => `連續 ${n} 天`,
    noStreak: '目前沒有連續天數',
    summary: ({ answers, minutes, longest, allAnswers, allDays }) => `今天答了 ${answers} 題${answers ? `，練了 ${minutes} 分鐘` : ''}。最長連續 ${longest} 天。總共 ${allDays} 天、${allAnswers.toLocaleString('zh-TW')} 題。`,
    calendarTitle: '練習日曆',
    calendarIdle: (n) => `過去一年練了 ${n} 天。指著或點一天看細節。`,
    calendarLabel: (n) => `過去一年的練習日曆，練了 ${n} 天。用方向鍵查看每一天。`,
    dayEmpty: (date) => `${date}：沒有練習`,
    dayAnswers: (n, remembered, minutes) => `答了 ${n} 題，記得 ${remembered}，練了 ${minutes} 分鐘`,
    dayLine: (date, answers, exams) => `${date}：${[answers, exams ? `模擬考 ${exams} 次` : null].filter(Boolean).join('，')}`,
    fromTo: (a, b) => `${a} 到 ${b}`,
    orMore: (n) => `${n} 以上`,
    answersADay: '一天的題數',
    modesTitle: '每個 mode 記得多牢',
    modesNote: '間隔是兩次複習之間的時間。到期時答對，間隔就會變長。',
    stages: { new: '還沒考過', learning: '學習中' },
    stageLegend: { new: '還沒考過', learning: '學習中', young: '間隔不到 21 天', mature: '間隔 21 天以上，已經很牢' },
    gap: (time) => `間隔 ${time}`,
    today: '今天',
    forecastTitle: '接下來要複習的',
    forecastIdle: (n, later) => `接下來 14 天有 ${n} 個 mode${later ? `，之後還有 ${later} 個` : ''}。`,
    forecastLine: (date, n) => `${date}：${n ? `${n} 個 mode` : '沒有到期的'}`,
    timeTitle: '答題時間',
    timeIdle: '每題通常花多久，最近 30 天。',
    rememberedTitle: '記得的比例',
    rememberedIdle: '沒有按「重來」的題目，最近 30 天。',
    pointLine: (date, value, n) => `${date}：${value}，共 ${n} 題`,
    trendEmpty: '最近 30 天沒有作答。',
    byDay: '每天的數字',
    colAnswers: '題數', colPractice: '練習時間',
    historyTitle: '作答紀錄',
    colWhen: '時間', colAsked: '題目', colRating: '評分', colTook: '花多久',
    showMore: '看更多',
    dataTitle: '你的資料',
    dataNote: '進度只存在這台裝置的這個瀏覽器。清除網站資料會一起刪掉，Safari 在你七天沒打開這頁時也可能刪除。想保留或搬到另一台裝置，就下載備份。',
    download: '下載備份',
    downloaded: '備份已下載',
    restore: '還原備份',
    badFile: '這不是這個網站的備份檔，沒有改動任何東西。',
    confirmRestore: (date, n) => `${date ? `${date} 的備份` : '備份'}，共 ${n} 題。還原會取代這裡現有的全部紀錄。`,
    replace: '取代',
    cancel: '取消',
    restored: '備份已還原',
    eraseAll: '清除全部紀錄',
    erased: '全部紀錄已清除',

    footUnofficial: '非官方練習工具，和 Berklee College of Music 沒有關係。考試規定請以系上公布的最新版本為準。',
    footData: '進度只存在這個瀏覽器，不會傳到任何地方。',
    footBy: '製作',
    footSheet: '各級內容依據 2003 年 9 月 17 日版的吉他系 level 表。配分和題數參考',
  };

  global.GP = Object.assign(global.GP || {}, { i18n: { en, zh } });
})(window);
