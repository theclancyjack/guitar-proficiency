GP.language('de', 'de-DE', ({ SCALE, num }) => {
  const count = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
  const answered = (n) => count(n, 'Antwort', 'Antworten');
  const days = (n) => count(n, 'Tag', 'Tage');
  const cards = (n) => count(n, 'Karte', 'Karten');
  const quality = { major: 'Dur', minor: 'Moll', augmented: 'Übermäßige ', diminished: 'Verminderte ' };
  return {
    name: 'Deutsch',
    language: 'Sprache',
    drill: 'Üben',
    guide: 'Inhalte',
    exam: 'Probeprüfung',
    progress: 'Fortschritt',
    level: 'Stufe',
    noStorage: 'Dieser Browser blockiert den Speicher. Der Fortschritt geht verloren, wenn du die Seite schließt.',

    // ---------- the exam items ----------
    sections: { scales: 'Tonleitern', triads: 'Dreiklänge', chords: 'Vierklänge', performance: 'Vortrag' },
    items: {
      mainScale: 'Tonleiter', secondScale: 'Zweite Tonleiter', triads: 'Dreiklänge', triadArpeggios: 'Dreiklang-Arpeggien',
      chords: 'Akkorde', chordArpeggios: 'Akkord-Arpeggien', piece: 'Vorbereitetes Stück', reading: 'Blattspiel',
    },
    octaves: (n) => ['eine Oktave', 'zwei Oktaven', 'drei Oktaven'][n - 1],
    task(id, level, { scale, octaves, quality: q, list, chords }) {
      const all = 'Dur-, Moll-, übermäßige und verminderte Dreiklänge';
      const start = level <= 2 ? 'ab dem Grundton' : 'ab jedem beliebigen Akkordton';
      switch (id) {
        case 'mainScale': return `Tonleiter ${scale} über ${octaves}, beginnend auf jeder ihrer sieben Stufen.`;
        case 'secondScale': return level % 4
          ? `Tonleiter ${scale} über ${octaves} ab dem Grundton.`
          : `Major pentatonic (1 2 3 5 6) und minor pentatonic (1 2 ♭3 5 6) über ${octaves} ab dem Grundton.`;
        case 'triads': return [
          `${all} in enger Lage. Beginne in Grundstellung und spiele eine Oktave quer über das Griffbrett.`,
          `${all} in enger Lage auf allen vier Saitengruppen: 1-2-3, 2-3-4, 3-4-5 und 4-5-6. Beginne in einer beliebigen Umkehrung, eine Oktave hinauf und wieder hinunter.`,
          'Dur- und Molldreiklänge in weiter Lage (spread) über eine Oktave, beginnend in einer beliebigen Umkehrung.',
          'Übermäßige und verminderte Dreiklänge in weiter Lage (spread) über eine Oktave, beginnend in einer beliebigen Umkehrung.',
        ][level - 1] || (level === 8
          ? `${all}, chromatisch mit Stimmführung verbunden, in enger und in weiter Lage.`
          : `Die sieben Dreiklänge von C ${scale}, mit Stimmführung durch sechs Zyklen. Beginne in Grundstellung, 1. und 2. Umkehrung, jeweils in enger und in weiter Lage.`);
        case 'triadArpeggios': return level <= 4
          ? `${all} als Arpeggien über ${octaves}, ${start}.`
          : `${quality[q]}${level <= 6 ? 'dreiklänge' : 'Dreiklänge'} als Arpeggien über ${octaves}, ${start}.`;
        case 'chords': return `${chords} Akkorde aus Liste ${list}, ${[
          'je ein Griff', 'je zwei Griffe', 'alle Umkehrungen in einer Tonart deiner Wahl', 'alle Umkehrungen in allen Tonarten',
        ][Math.ceil(level / 2) - 1]}.`;
        case 'chordArpeggios': return `${chords} Akkorde aus Liste ${list} als Arpeggien über ${octaves}, ${start}.`;
        case 'piece': return level <= 4
          ? 'Ein von deiner Lehrkraft genehmigtes Stück, höchstens drei Minuten. Bring Noten für das Prüfungsteam mit.'
          : 'Ein von deiner Lehrkraft genehmigtes Stück.';
        case 'reading': return 'Noten auf deinem Niveau: Einzeltöne und Akkorde in Slash-Notation.';
      }
    },
    tempo: { scales: 'Mindestens Sechzehntel bei Viertel = 60.', arpeggios: 'Mindestens Achtel bei Viertel = 60.' },
    comma: ', ',
    inversion: ['Grundstellung', '1. Umkehrung', '2. Umkehrung'],
    close: 'enge Lage', spread: 'weite Lage',
    voicing: ['ein Griff', 'zwei Griffe', 'alle Umkehrungen'],
    fromDegree: (label, name) => (label === '1' ? 'ab dem Grundton' : `ab ${label} (${name})`),
    fromTone: (label) => ({ 1: 'Ab dem Grundton', 3: 'Ab der Terz', 5: 'Ab der Quinte' }[label]),
    startsFrom: (inversion) => `ab ${inversion}`,
    startsIn: (inversion) => `erster Akkord in ${inversion}`,
    stringsCall: (set) => `Saiten ${set}`,
    yourKey: 'Tonart frei',
    exampleCall: (example, book) => (book ? `Blattspiel Stufe ${book}, Beispiel ${example}` : `Beispiel ${example}`),

    // ---------- answers ----------
    neckLabel: (what) => `Griffbrett mit ${what}`,
    ascending: 'Aufwärts', descending: 'Abwärts',
    lowToHigh: 'Von tief nach hoch',
    fretsOn: (frets) => `Bünde ${frets}`,
    oneWay: 'Ein glatter Weg von mehreren, die Oberstimme steht oben. Andere Startoktaven und Richtungen gehen auch.',
    fromC: 'Von C aus notiert',
    dropTones: 'Mehr Töne, als ein Vier-Ton-Griff fasst. Meist lässt man Grundton und Quinte weg.',
    ringed: 'Der Ring markiert den Anfangston.',

    // ---------- drill ----------
    everything: 'Alles',
    modes: 'Modi',
    topic: 'Was üben',
    drillTitle: (scale) => `Modi von ${SCALE[scale]}`,
    drillStatus: (kind, due, fresh, today) => `${{ review: 'Wiederholung', new: 'Neue Karte', extra: 'Zusatzübung' }[kind]}. ${due} fällig, ${fresh} neu, ${today} heute beantwortet.`,
    askDegree: (n, parent, scale) => `${n}. Modus von ${parent} ${SCALE[scale]}`,
    hint: 'Spiele es, dann prüfe.',
    hintDegree: 'Benenne ihn, spiele ihn, dann prüfe.',
    builds: (chord) => `Passt zu ${chord}`,
    took: (time) => `Beantwortet in ${time}`,
    seconds: (s) => `${s} s`,
    show: 'Antwort zeigen',
    skip: 'Überspringen',
    ratings: ['Nochmal', 'Schwer', 'Gut', 'Einfach'],
    unchanged: 'unverändert',
    ask: 'Modi abfragen nach',
    askBoth: 'Beides', askName: 'Name', askNumber: 'Stufe',
    neck: 'Griffbrett',
    neckPosition: 'Eine Lage', neckWhole: 'Ganzes Griffbrett',
    labels: 'Beschriftung',
    labelDegrees: 'Stufen', labelNotes: 'Töne',
    emptyNeck: 'Leeres Griffbrett, wartet auf die Antwort',
    otherFingering: 'Dein eigener Fingersatz ist in Ordnung, wenn die Töne stimmen.',

    boardTitle: 'Deine Karten',
    colCard: 'Karte', colFormula: 'Formel', colAccuracy: 'Richtig', colTime: 'Übliche Zeit', colNext: 'Nächste Wiederholung',
    colTopic: 'Bereich', colLearned: 'Gelernt', colDue: 'Fällig',
    notYet: 'Noch nicht gefragt',
    accuracy: (ok, all) => `${ok} von ${all}`,
    slowest: 'am langsamsten',
    now: 'Jetzt',
    in: (time) => `In ${time}`,
    units: { m: (n) => `${n} Min.`, h: (n) => `${n} Std.`, d: (n) => `${n} T.`, mo: (n) => `${n} Mon.` },
    resetDrill: 'Diese Karten zurücksetzen',
    confirmReset: 'Zum Löschen nochmal drücken',

    howTitle: 'So funktioniert das Üben',
    how: [
      'Die Tonnamen sind englisch, wie in der Prüfung: B ist das deutsche H, B♭ das deutsche B.',
      'Jede Stufe hat sechs Kartensätze: Modi, zweite Tonleiter, Dreiklänge, Dreiklang-Arpeggien, Akkorde und Akkord-Arpeggien. „Alles“ mischt sie. Für das vorbereitete Stück und das Blattspiel gibt es keine einzig richtige Antwort, deshalb stehen sie nur in der Probeprüfung.',
      'Eine Karte ist ein Modus, ein Dreiklang, ein Zyklus oder ein Akkord. Tonart, Umkehrung, Saiten und Anfangston werden ausgelost. Eine Karte gilt also erst als gekonnt, wenn du sie überall spielen kannst.',
      'Bewerte dich nach jeder Antwort. „Nochmal“ bringt die Karte nach einer Minute zurück. Dreimal „Gut“ verschiebt sie auf morgen, danach werden die Abstände größer.',
      'Du kannst weitermachen, auch wenn nichts fällig ist. Die Zusatzübung bevorzugt Karten, die du oft verfehlst oder für die du am längsten brauchst. Der Zeitplan ändert sich nur, wenn du „Nochmal“ drückst.',
      'Ein Übungstag dauert bis 4 Uhr morgens, eine Sitzung über Mitternacht zählt also zum selben Tag. Unter „Fortschritt“ findest du Serie, Kalender und Verlauf.',
      '„Richtig“ umfasst deine letzten 20 Antworten. Die übliche Zeit ist der Median der letzten 10, gemessen bis zum Anzeigen der Antwort.',
      'Tasten: Leertaste zeigt die Antwort und bewertet sie dann mit „Gut“, 1 bis 4 bewerten, S überspringt.',
    ],

    // ---------- requirements ----------
    guideTitle: (level) => `Prüfungsstoff Stufe ${level}`,
    guideSource: 'Alles aus dem Stufenblatt der Gitarrenabteilung vom 17. September 2003, in eigenen Worten. Frag vor der Prüfung in deiner Abteilung nach der aktuellen Fassung. Tonnamen sind englisch: B ist das deutsche H, B♭ das deutsche B.',
    keysAre: (keys) => `Tonarten: ${keys}.`,
    allKeys: 'Alle zwölf Tonarten.',
    parallelKeys: 'Die Molltonarten sind gleichnamig zu den Durtonarten: Zu C major gehört C melodic minor.',
    fortyEight: 'Im Blatt heißt das „48 to 48“. Gemeint sind höchstwahrscheinlich alle 48 Dreiklänge: 12 Grundtöne mal 4 Arten. Frag zur Sicherheit deine Lehrkraft.',
    drillThis: 'Das üben',
    tablesTitle: 'Töne zum Auswendiglernen',
    root: 'Grundton',
    cover: 'Töne verdecken',
    uncover: 'Alle zeigen',
    reveal: 'Zeigen',
    colMode: 'Modus', colNotes: 'Töne', colChord: 'Akkord', colTriad: 'Dreiklang',
    cyclesNote: 'Die Zahl ist das Intervall aufwärts von einem Grundton zum nächsten. Nach sieben Akkorden bist du wieder beim ersten.',
    chordList: (list) => `Liste ${list}`,

    // ---------- mock exam ----------
    examTitle: (level) => `Probeprüfung Stufe ${level}`,
    timerStart: 'Zeit starten', timerPause: 'Zeit anhalten', timerResume: 'Zeit fortsetzen',
    total: (score) => `${score} von 100`,
    newExam: 'Neue Prüfung',
    newCalls: 'Neue Aufgaben',
    print: 'Drucken',
    score: 'Punkte',
    scoreFor: (item, max) => `Punkte für ${item}, von ${max}`,
    pieceName: 'Titel des Stücks',
    saveResult: 'Ergebnis speichern',
    saved: 'Gespeichert',
    resultsTitle: 'Ergebnisse',
    noResults: 'Bewerte mindestens einen Bereich und speichere das Ergebnis, um es mit dem nächsten zu vergleichen.',
    colDate: 'Datum', colLevel: 'Stufe', colScore: 'Punkte', colDuration: 'Zeit',
    clearResults: 'Ergebnisse löschen',

    // ---------- progress ----------
    progressTitle: 'Dein Fortschritt',
    nothingYet: 'Noch nichts da',
    nothingYetMore: 'Beantworte eine Übungsfrage oder speichere eine Probeprüfung, dann erscheint es hier.',
    startDrill: 'Mit dem Üben beginnen',
    streak: (n) => (n === 1 ? 'Serie: 1 Tag' : `${n} Tage in Folge`),
    noStreak: 'Gerade keine Serie',
    summary: ({ answers, minutes, longest, allAnswers, allDays }) => `Heute: ${answered(answers)}${answers ? ` in ${minutes} Min.` : '.'} Längste Serie: ${days(longest)}. Insgesamt: ${answered(allAnswers)} an ${allDays === 1 ? '1 Tag' : `${num(allDays)} Tagen`}.`,
    calendarTitle: 'Übungskalender',
    calendarIdle: (n) => `${days(n)} im letzten Jahr geübt. Zeig oder tippe auf einen Tag für Einzelheiten.`,
    calendarLabel: (n) => `Übungskalender des letzten Jahres, ${days(n)} geübt. Mit den Pfeiltasten liest du einzelne Tage.`,
    dayEmpty: (date) => `${date}: nicht geübt`,
    dayAnswers: (n, remembered, minutes) => `${answered(n)}, ${remembered} gewusst, ${minutes} Min.`,
    dayLine: (date, answers, exams) => `${date}: ${[answers, exams ? count(exams, 'Probeprüfung', 'Probeprüfungen') : null].filter(Boolean).join(', ')}`,
    fromTo: (a, b) => `${a} bis ${b}`,
    orMore: (n) => `${n} oder mehr`,
    answersADay: 'Antworten am Tag',
    cardsTitle: (level) => `Wie gut Stufe ${level} sitzt`,
    cardsNote: 'Der Abstand ist die Zeit zwischen zwei Wiederholungen. Er wächst mit jeder richtigen Antwort auf eine fällige Karte.',
    stages: { new: 'Neu', learning: 'Im Lernen' },
    stageLegend: { new: 'Neu', learning: 'Im Lernen', young: 'Jung, unter 21 Tagen', mature: 'Gefestigt, ab 21 Tagen' },
    gap: (time) => `Abstand ${time}`,
    today: 'Heute',
    forecastTitle: 'Anstehende Wiederholungen',
    forecastIdle: (n, later) => `${cards(n)} in den nächsten 14 Tagen${later ? `, ${later} später` : ''}, alle Stufen zusammen.`,
    forecastLine: (date, n) => `${date}: ${n ? cards(n) : 'nichts fällig'}`,
    timeTitle: 'Antwortzeit',
    timeIdle: 'Übliche Zeit pro Frage, letzte 30 Tage.',
    rememberedTitle: 'Gewusst',
    rememberedIdle: 'Antworten, die du nicht mit „Nochmal“ bewertet hast, letzte 30 Tage.',
    pointLine: (date, value, n) => `${date}: ${value} bei ${answered(n)}`,
    trendEmpty: 'Keine Antworten in den letzten 30 Tagen.',
    byDay: 'Tag für Tag',
    colAnswers: 'Antworten', colPractice: 'Übungszeit',
    historyTitle: 'Antwortverlauf',
    colWhen: 'Wann', colAsked: 'Frage', colRating: 'Bewertung', colTook: 'Zeit',
    showMore: 'Mehr anzeigen',

    // ---------- backup ----------
    dataTitle: 'Deine Daten',
    dataNote: 'Dein Fortschritt wird nur in diesem Browser auf diesem Gerät gespeichert. Das Löschen der Websitedaten entfernt ihn, und Safari kann ihn löschen, wenn du diese Seite sieben Tage nicht öffnest. Lade eine Sicherung herunter, um ihn zu behalten oder auf ein anderes Gerät zu übertragen.',
    download: 'Sicherung herunterladen',
    downloaded: 'Sicherung heruntergeladen',
    restore: 'Sicherung einspielen',
    badFile: 'Diese Datei ist keine Sicherung von dieser Seite. Es wurde nichts geändert.',
    confirmRestore: (date, n) => `Sicherung${date ? ` vom ${date}` : ''} mit ${answered(n)}. Sie ersetzt alles, was hier gespeichert ist.`,
    replace: 'Ersetzen',
    cancel: 'Abbrechen',
    restored: 'Sicherung eingespielt',
    eraseAll: 'Gesamten Fortschritt löschen',
    erased: 'Gesamter Fortschritt gelöscht',

    footUnofficial: 'Ein inoffizielles Lernwerkzeug ohne Verbindung zum Berklee College of Music. Frag vor der Prüfung in deiner Abteilung nach den aktuellen Anforderungen.',
    footData: 'Der Fortschritt bleibt in diesem Browser. Nichts wird irgendwohin gesendet.',
    footBy: 'Gemacht von',
    footSheet: 'Der Prüfungsstoff folgt einem Stufenblatt der Gitarrenabteilung vom 17. September 2003. Punkte und Zahl der Aufgaben folgen',
  };
});
