GP.language('fr', 'fr-FR', ({ SCALE, num }) => {
  const count = (n, one, many) => `${num(n)} ${n < 2 ? one : many}`;
  const answered = (n) => count(n, 'réponse', 'réponses');
  const days = (n) => count(n, 'jour', 'jours');
  const cards = (n) => count(n, 'carte', 'cartes');
  const quality = { major: 'majeures', minor: 'mineures', augmented: 'augmentées', diminished: 'diminuées' };
  return {
    name: 'Français',
    language: 'Langue',
    drill: 'Exercice',
    guide: 'Programme',
    exam: 'Examen',
    progress: 'Progrès',
    level: 'Niveau',
    noStorage: 'Ce navigateur bloque le stockage : votre progression sera perdue à la fermeture de la page.',

    // ---------- the exam items ----------
    sections: { scales: 'Gammes', triads: 'Triades', chords: 'Accords de quatre sons', performance: 'Interprétation' },
    items: {
      mainScale: 'Gamme', secondScale: 'Deuxième gamme', triads: 'Triades', triadArpeggios: 'Arpèges de triades',
      chords: 'Accords', chordArpeggios: 'Arpèges d’accords', piece: 'Morceau préparé', reading: 'Déchiffrage',
    },
    octaves: (n) => ['une octave', 'deux octaves', 'trois octaves'][n - 1],
    task(id, level, { scale, octaves, quality: q, list, chords }) {
      const all = 'Triades majeures, mineures, augmentées et diminuées';
      const start = level <= 2 ? 'à partir de la fondamentale' : 'à partir de n’importe quelle note de l’accord';
      switch (id) {
        case 'mainScale': return `Gamme ${scale} sur ${octaves}, à partir de n’importe lequel de ses sept degrés.`;
        case 'secondScale': return level % 4
          ? `Gamme ${scale} sur ${octaves}, à partir de la tonique.`
          : `Major pentatonic (1 2 3 5 6) et minor pentatonic (1 2 ♭3 5 6) sur ${octaves}, à partir de la tonique.`;
        case 'triads': return [
          `${all} en position serrée. Commencez à l’état fondamental et parcourez le manche sur une octave.`,
          `${all} en position serrée, sur les quatre groupes de cordes : 1-2-3, 2-3-4, 3-4-5 et 4-5-6. Commencez par n’importe quel renversement, montez d’une octave puis redescendez.`,
          'Triades majeures et mineures en position large (spread) sur une octave, à partir de n’importe quel renversement.',
          'Triades augmentées et diminuées en position large (spread) sur une octave, à partir de n’importe quel renversement.',
        ][level - 1] || (level === 8
          ? `${all}, enchaînées chromatiquement avec conduite des voix, en position serrée et en position large.`
          : `Les sept triades de C ${scale}, avec conduite des voix à travers six cycles. Commencez à l’état fondamental, au 1er et au 2e renversement, en position serrée et en position large.`);
        case 'triadArpeggios': return level <= 4
          ? `${all} en arpèges sur ${octaves}, ${start}.`
          : `Triades ${quality[q]} en arpèges sur ${octaves}, ${start}.`;
        case 'chords': return `${chords} accords de la liste ${list}, ${[
          'une position pour chacun', 'deux positions pour chacun', 'tous les renversements, dans la tonalité de votre choix', 'tous les renversements, dans toutes les tonalités',
        ][Math.ceil(level / 2) - 1]}.`;
        case 'chordArpeggios': return `${chords} accords de la liste ${list} en arpèges sur ${octaves}, ${start}.`;
        case 'piece': return level <= 4
          ? 'Un morceau approuvé par votre professeur, trois minutes maximum. Apportez la partition pour le jury.'
          : 'Un morceau approuvé par votre professeur.';
        case 'reading': return 'Une partition de votre niveau : notes seules, et accords notés en barres rythmiques.';
      }
    },
    tempo: { scales: 'Doubles croches à la noire = 60 au minimum.', arpeggios: 'Croches à la noire = 60 au minimum.' },
    comma: ', ',
    inversion: ['état fondamental', '1er renversement', '2e renversement'],
    close: 'position serrée', spread: 'position large',
    voicing: ['une position', 'deux positions', 'tous les renversements'],
    fromDegree: (label, name) => (label === '1' ? 'à partir de la fondamentale' : `à partir de ${label} (${name})`),
    fromTone: (label) => ({ 1: 'Depuis la fondamentale', 3: 'Depuis la tierce', 5: 'Depuis la quinte' }[label]),
    startsFrom: (inversion) => `départ : ${inversion}`,
    startsIn: (inversion) => `premier accord : ${inversion}`,
    stringsCall: (set) => `cordes ${set}`,
    yourKey: 'tonalité au choix',
    exampleCall: (example, book) => (book ? `Lecture de niveau ${book}, exemple ${example}` : `Exemple ${example}`),

    // ---------- answers ----------
    neckLabel: (what) => `Manche montrant ${what}`,
    ascending: 'En montant', descending: 'En descendant',
    lowToHigh: 'Du grave à l’aigu',
    fretsOn: (frets) => `Cases ${frets}`,
    oneWay: 'Un enchaînement fluide parmi d’autres, la voix aiguë en haut. D’autres octaves de départ et d’autres directions conviennent aussi.',
    fromC: 'Écrit à partir de C',
    dropTones: 'Il y a plus de notes que n’en contient une position de quatre sons. On omet en général la fondamentale et la quinte.',
    ringed: 'L’anneau indique la note de départ.',

    // ---------- drill ----------
    everything: 'Tout',
    modes: 'Modes',
    topic: 'À travailler',
    drillTitle: (scale) => `Modes de ${SCALE[scale]}`,
    drillStatus: (kind, due, fresh, today) => `${{ review: 'Révision', new: 'Nouvelle carte', extra: 'Pratique libre' }[kind]}. À revoir : ${due}. Nouvelles : ${fresh}. Réponses aujourd’hui : ${today}.`,
    askDegree: (n, parent, scale) => `${n === 1 ? '1er' : `${n}e`} mode de ${parent} ${SCALE[scale]}`,
    hint: 'Jouez, puis vérifiez.',
    hintDegree: 'Nommez-le, jouez-le, puis vérifiez.',
    builds: (chord) => `Va avec ${chord}`,
    took: (time) => `Répondu en ${time}`,
    seconds: (s) => `${s} s`,
    show: 'Voir la réponse',
    skip: 'Passer',
    ratings: ['À revoir', 'Difficile', 'Correct', 'Facile'],
    unchanged: 'inchangé',
    ask: 'Demander les modes par',
    askBoth: 'Les deux', askName: 'Nom', askNumber: 'Degré',
    neck: 'Manche',
    neckPosition: 'Une position', neckWhole: 'Tout le manche',
    labels: 'Repères',
    labelDegrees: 'Degrés', labelNotes: 'Notes',
    emptyNeck: 'Manche vide, en attente de la réponse',
    otherFingering: 'Votre propre doigté convient si les notes sont justes.',

    boardTitle: 'Vos cartes',
    colCard: 'Carte', colFormula: 'Formule', colAccuracy: 'Réussite', colTime: 'Temps habituel', colNext: 'Prochaine révision',
    colTopic: 'Épreuve', colLearned: 'Acquises', colDue: 'À revoir',
    notYet: 'Pas encore demandé',
    accuracy: (ok, all) => `${ok} sur ${all}`,
    slowest: 'la plus lente',
    now: 'Maintenant',
    in: (time) => `Dans ${time}`,
    units: { m: (n) => `${n} min`, h: (n) => `${n} h`, d: (n) => `${n} j`, mo: (n) => `${n} mois` },
    resetDrill: 'Réinitialiser ces cartes',
    confirmReset: 'Appuyez encore pour effacer',

    howTitle: 'Comment fonctionne l’exercice',
    how: [
      'Chaque niveau comporte six paquets : modes, deuxième gamme, triades, arpèges de triades, accords et arpèges d’accords. « Tout » les mélange. Le morceau préparé et le déchiffrage n’ont pas de réponse unique : ils ne figurent que dans l’examen blanc.',
      'Une carte correspond à un mode, une triade, un cycle ou un accord. La tonalité, le renversement, les cordes et la note de départ sont tirés au sort : une carte n’est acquise que si vous la jouez partout.',
      'Évaluez-vous après chaque réponse. « À revoir » ramène la carte au bout d’une minute. Trois « Correct » la reportent au lendemain, puis les intervalles s’allongent.',
      'Vous pouvez continuer même si rien n’est à revoir. La pratique libre insiste sur les cartes que vous manquez ou qui prennent le plus de temps, sans modifier le calendrier, sauf si vous choisissez « À revoir ».',
      'Une journée se termine à 4 h du matin : une séance qui dépasse minuit compte pour le même jour. « Progrès » réunit votre série, le calendrier et l’historique.',
      'La réussite porte sur vos 20 dernières réponses. Le temps habituel est la médiane des 10 dernières, mesurée jusqu’à l’affichage de la réponse.',
      'Clavier : Espace affiche la réponse, puis la note « Correct » ; 1 à 4 pour évaluer ; S pour passer.',
    ],

    // ---------- requirements ----------
    guideTitle: (level) => `Programme du niveau ${level}`,
    guideSource: 'Tout le contenu de la fiche de niveaux du département de guitare datée du 17 septembre 2003, reformulé par nos soins. Vérifiez la version actuelle auprès de votre département avant l’examen.',
    keysAre: (keys) => `Tonalités : ${keys}.`,
    allKeys: 'Les douze tonalités.',
    parallelKeys: 'Les tonalités mineures sont homonymes des majeures : à C major correspond C melodic minor.',
    fortyEight: 'La fiche parle de « 48 to 48 ». Il s’agit très probablement des 48 triades : 12 fondamentales et 4 types. À confirmer avec votre professeur.',
    drillThis: 'Travailler ceci',
    tablesTitle: 'Notes à mémoriser',
    root: 'Fondamentale',
    cover: 'Masquer les notes',
    uncover: 'Tout afficher',
    reveal: 'Afficher',
    colMode: 'Mode', colNotes: 'Notes', colChord: 'Accord', colTriad: 'Triade',
    cyclesNote: 'Le chiffre est l’intervalle ascendant d’une fondamentale à la suivante. Après sept accords, on revient au premier.',
    chordList: (list) => `Liste ${list}`,

    // ---------- mock exam ----------
    examTitle: (level) => `Examen blanc de niveau ${level}`,
    timerStart: 'Lancer le chrono', timerPause: 'Mettre en pause', timerResume: 'Reprendre',
    total: (score) => `${score} sur 100`,
    newExam: 'Nouvel examen',
    newCalls: 'Autres questions',
    print: 'Imprimer',
    score: 'Note',
    scoreFor: (item, max) => `Note pour ${item}, sur ${max}`,
    pieceName: 'Titre du morceau',
    saveResult: 'Enregistrer le résultat',
    saved: 'Enregistré',
    resultsTitle: 'Résultats',
    noResults: 'Notez au moins une épreuve, puis enregistrez le résultat pour le comparer au suivant.',
    colDate: 'Date', colLevel: 'Niveau', colScore: 'Note', colDuration: 'Durée',
    clearResults: 'Effacer les résultats',

    // ---------- progress ----------
    progressTitle: 'Vos progrès',
    nothingYet: 'Rien pour l’instant',
    nothingYetMore: 'Répondez à une question de l’exercice ou enregistrez un examen blanc, et votre travail s’affichera ici.',
    startDrill: 'Commencer l’exercice',
    streak: (n) => (n === 1 ? 'Série d’un jour' : `${n} jours d’affilée`),
    noStreak: 'Pas de série en cours',
    summary: ({ answers, minutes, longest, allAnswers, allDays }) => `Aujourd’hui : ${answered(answers)}${answers ? ` en ${minutes} min` : ''}. Plus longue série : ${days(longest)}. En tout : ${answered(allAnswers)} en ${days(allDays)}.`,
    calendarTitle: 'Calendrier de travail',
    calendarIdle: (n) => `${days(n)} de travail sur un an. Survolez ou touchez un jour pour voir le détail.`,
    calendarLabel: (n) => `Calendrier de travail sur un an, ${days(n)} de travail. Utilisez les flèches pour lire chaque jour.`,
    dayEmpty: (date) => `${date} : aucun travail`,
    dayAnswers: (n, remembered, minutes) => `${answered(n)}, ${remembered} retenues, ${minutes} min`,
    dayLine: (date, answers, exams) => `${date} : ${[answers, exams ? count(exams, 'examen blanc', 'examens blancs') : null].filter(Boolean).join(', ')}`,
    fromTo: (a, b) => `${a} à ${b}`,
    orMore: (n) => `${n} ou plus`,
    answersADay: 'réponses par jour',
    cardsTitle: (level) => `Solidité du niveau ${level}`,
    cardsNote: 'L’intervalle est le temps entre deux révisions. Il s’allonge à chaque bonne réponse sur une carte à revoir.',
    stages: { new: 'Nouvelle', learning: 'En cours' },
    stageLegend: { new: 'Nouvelle', learning: 'En cours', young: 'Récente, moins de 21 jours', mature: 'Solide, 21 jours ou plus' },
    gap: (time) => `tous les ${time}`,
    today: 'Aujourd’hui',
    forecastTitle: 'Révisions à venir',
    forecastIdle: (n, later) => `${cards(n)} dans les 14 prochains jours${later ? `, ${later} plus tard` : ''}, tous niveaux confondus.`,
    forecastLine: (date, n) => `${date} : ${n ? cards(n) : 'rien à revoir'}`,
    timeTitle: 'Temps de réponse',
    timeIdle: 'Temps habituel par question, 30 derniers jours.',
    rememberedTitle: 'Retenues',
    rememberedIdle: 'Réponses non marquées « À revoir », 30 derniers jours.',
    pointLine: (date, value, n) => `${date} : ${value} sur ${answered(n)}`,
    trendEmpty: 'Aucune réponse ces 30 derniers jours.',
    byDay: 'Jour par jour',
    colAnswers: 'Réponses', colPractice: 'Temps de travail',
    historyTitle: 'Historique des réponses',
    colWhen: 'Quand', colAsked: 'Question', colRating: 'Évaluation', colTook: 'Temps',
    showMore: 'Voir plus',

    // ---------- backup ----------
    dataTitle: 'Vos données',
    dataNote: 'Votre progression n’est enregistrée que dans ce navigateur, sur cet appareil. Effacer les données du site la supprime, et Safari peut la supprimer si vous n’ouvrez pas cette page pendant sept jours. Téléchargez une sauvegarde pour la conserver ou la transférer sur un autre appareil.',
    download: 'Télécharger la sauvegarde',
    downloaded: 'Sauvegarde téléchargée',
    restore: 'Restaurer une sauvegarde',
    badFile: 'Ce fichier n’est pas une sauvegarde de cette page. Rien n’a été modifié.',
    confirmRestore: (date, n) => `Sauvegarde${date ? ` du ${date}` : ''} avec ${answered(n)}. Elle remplace tout ce qui est enregistré ici.`,
    replace: 'Remplacer',
    cancel: 'Annuler',
    restored: 'Sauvegarde restaurée',
    eraseAll: 'Effacer toute la progression',
    erased: 'Toute la progression a été effacée',

    footUnofficial: 'Outil d’étude non officiel, sans lien avec Berklee College of Music. Vérifiez les exigences actuelles auprès de votre département avant l’examen.',
    footData: 'Votre progression reste dans ce navigateur. Rien n’est envoyé.',
    footBy: 'Réalisé par',
    footSheet: 'Le programme suit une fiche de niveaux du département de guitare datée du 17 septembre 2003. Le barème et le nombre de questions suivent',
  };
});
