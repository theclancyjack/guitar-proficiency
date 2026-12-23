GP.language('es', 'es', ({ SCALE, num }) => {
  const count = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
  const answered = (n) => count(n, 'respuesta', 'respuestas');
  const days = (n) => count(n, 'día', 'días');
  const cards = (n) => count(n, 'tarjeta', 'tarjetas');
  const quality = { major: 'mayores', minor: 'menores', augmented: 'aumentadas', diminished: 'disminuidas' };
  return {
    name: 'Español',
    language: 'Idioma',
    drill: 'Práctica',
    guide: 'Requisitos',
    exam: 'Simulacro',
    progress: 'Progreso',
    level: 'Nivel',
    noStorage: 'Este navegador bloquea el almacenamiento, así que el progreso se perderá al cerrar la página.',

    // ---------- the exam items ----------
    sections: { scales: 'Escalas', triads: 'Tríadas', chords: 'Acordes de cuatro notas', performance: 'Interpretación' },
    items: {
      mainScale: 'Escala', secondScale: 'Segunda escala', triads: 'Tríadas', triadArpeggios: 'Arpegios de tríadas',
      chords: 'Acordes', chordArpeggios: 'Arpegios de acordes', piece: 'Pieza preparada', reading: 'Lectura a primera vista',
    },
    octaves: (n) => ['una octava', 'dos octavas', 'tres octavas'][n - 1],
    task(id, level, { scale, octaves, quality: q, list, chords }) {
      const all = 'Tríadas mayores, menores, aumentadas y disminuidas';
      const start = level <= 2 ? 'desde la fundamental' : 'desde cualquier nota del acorde';
      switch (id) {
        case 'mainScale': return `Escala ${scale}, ${octaves}, empezando en cualquiera de sus siete grados.`;
        case 'secondScale': return level % 4
          ? `Escala ${scale}, ${octaves} desde la tónica.`
          : `Major pentatonic (1 2 3 5 6) y minor pentatonic (1 2 ♭3 5 6), ${octaves} desde la tónica.`;
        case 'triads': return [
          `${all} en posición cerrada. Empieza en estado fundamental y recorre el diapasón durante una octava.`,
          `${all} en posición cerrada, en los cuatro grupos de cuerdas: 1-2-3, 2-3-4, 3-4-5 y 4-5-6. Empieza en cualquier inversión, sube una octava y vuelve a bajar.`,
          'Tríadas mayores y menores en posición abierta (spread), una octava, empezando en cualquier inversión.',
          'Tríadas aumentadas y disminuidas en posición abierta (spread), una octava, empezando en cualquier inversión.',
        ][level - 1] || (level === 8
          ? `${all}, enlazadas cromáticamente con conducción de voces, en posición cerrada y abierta.`
          : `Las siete tríadas de C ${scale}, con conducción de voces por seis ciclos. Empieza en estado fundamental, 1.ª inversión y 2.ª inversión, en posición cerrada y abierta.`);
        case 'triadArpeggios': return level <= 4
          ? `${all} en arpegio, ${octaves}, ${start}.`
          : `Tríadas ${quality[q]} en arpegio, ${octaves}, ${start}.`;
        case 'chords': return `${chords} acordes de la lista ${list}, ${[
          'una digitación de cada uno', 'dos digitaciones de cada uno', 'todas las inversiones, en la tonalidad que elijas', 'todas las inversiones, en todas las tonalidades',
        ][Math.ceil(level / 2) - 1]}.`;
        case 'chordArpeggios': return `${chords} acordes de la lista ${list} en arpegio, ${octaves}, ${start}.`;
        case 'piece': return level <= 4
          ? 'Una pieza aprobada por tu profesor, de tres minutos como máximo. Lleva la partitura para el tribunal.'
          : 'Una pieza aprobada por tu profesor.';
        case 'reading': return 'Música de tu nivel: notas sueltas y acordes escritos con barras rítmicas.';
      }
    },
    tempo: { scales: 'Semicorcheas a negra = 60 como mínimo.', arpeggios: 'Corcheas a negra = 60 como mínimo.' },
    comma: ', ',
    inversion: ['estado fundamental', '1.ª inversión', '2.ª inversión'],
    close: 'cerrada', spread: 'abierta',
    voicing: ['una digitación', 'dos digitaciones', 'todas las inversiones'],
    fromDegree: (label, name) => (label === '1' ? 'desde la fundamental' : `desde ${label} (${name})`),
    fromTone: (label) => (label === '1' ? 'Desde la fundamental' : `Desde la ${label}.ª`),
    startsFrom: (inversion) => `desde ${inversion}`,
    startsIn: (inversion) => `primer acorde en ${inversion}`,
    stringsCall: (set) => `cuerdas ${set}`,
    yourKey: 'tonalidad libre',
    exampleCall: (example, book) => (book ? `Lectura de nivel ${book}, ejemplo ${example}` : `Ejemplo ${example}`),

    // ---------- answers ----------
    neckLabel: (what) => `Diapasón con ${what}`,
    ascending: 'Subiendo', descending: 'Bajando',
    lowToHigh: 'De grave a agudo',
    fretsOn: (frets) => `Trastes ${frets}`,
    oneWay: 'Un recorrido fluido entre varios posibles, con la voz más aguda arriba. También valen otras octavas y direcciones.',
    fromC: 'Escrito desde C',
    dropTones: 'Son más notas de las que caben en una posición de cuatro. Se suelen omitir la fundamental y la 5.ª.',
    ringed: 'El anillo marca la nota inicial.',

    // ---------- drill ----------
    everything: 'Todo',
    modes: 'Modos',
    topic: 'Qué practicar',
    drillTitle: (scale) => `Modos de ${SCALE[scale]}`,
    drillStatus: (kind, due, fresh, today) => `${{ review: 'Repaso', new: 'Tarjeta nueva', extra: 'Práctica extra' }[kind]}. Pendientes: ${due}. Nuevas: ${fresh}. Respondidas hoy: ${today}.`,
    askDegree: (n, parent, scale) => `Modo ${n} de ${parent} ${SCALE[scale]}`,
    hint: 'Tócalo y luego comprueba.',
    hintDegree: 'Di el nombre, tócalo y luego comprueba.',
    builds: (chord) => `Va con ${chord}`,
    took: (time) => `Respondido en ${time}`,
    seconds: (s) => `${s} s`,
    show: 'Ver respuesta',
    skip: 'Saltar',
    ratings: ['Otra vez', 'Difícil', 'Bien', 'Fácil'],
    unchanged: 'sin cambios',
    ask: 'Preguntar modos por',
    askBoth: 'Ambos', askName: 'Nombre', askNumber: 'Grado',
    neck: 'Mástil',
    neckPosition: 'Una posición', neckWhole: 'Todo el mástil',
    labels: 'Etiquetas',
    labelDegrees: 'Grados', labelNotes: 'Notas',
    emptyNeck: 'Diapasón vacío, a la espera de la respuesta',
    otherFingering: 'Tu propia digitación vale si las notas coinciden.',

    boardTitle: 'Tus tarjetas',
    colCard: 'Tarjeta', colFormula: 'Fórmula', colAccuracy: 'Aciertos', colTime: 'Tiempo habitual', colNext: 'Próximo repaso',
    colTopic: 'Apartado', colLearned: 'Aprendidas', colDue: 'Pendientes',
    notYet: 'Sin preguntar todavía',
    accuracy: (ok, all) => `${ok} de ${all}`,
    slowest: 'la más lenta',
    now: 'Ahora',
    in: (time) => `En ${time}`,
    units: { m: (n) => `${n} min`, h: (n) => `${n} h`, d: (n) => `${n} d`, mo: (n) => `${n} meses` },
    resetDrill: 'Reiniciar estas tarjetas',
    confirmReset: 'Pulsa otra vez para borrar',

    howTitle: 'Cómo funciona la práctica',
    how: [
      'Cada nivel tiene seis mazos: modos, segunda escala, tríadas, arpegios de tríadas, acordes y arpegios de acordes. «Todo» los mezcla. La pieza preparada y la lectura a primera vista no tienen una única respuesta correcta, así que solo están en el simulacro.',
      'Una tarjeta es un modo, una tríada, un ciclo o un acorde. La tonalidad, la inversión, las cuerdas y la nota inicial se sortean cada vez, así que una tarjeta solo cuenta como aprendida cuando la tocas en cualquier sitio.',
      'Evalúate después de cada respuesta. «Otra vez» repite la tarjeta en un minuto. Tres «Bien» la pasan a mañana y, desde ahí, los intervalos crecen.',
      'Puedes seguir aunque no haya nada pendiente. La práctica extra insiste en las tarjetas que más fallas o más te cuestan, y no cambia el calendario salvo que pulses «Otra vez».',
      'El día de práctica termina a las 4 de la madrugada, así que una sesión que pasa de medianoche cuenta para el mismo día. En «Progreso» están tu racha, el calendario y el historial.',
      'Los aciertos se calculan con tus últimas 20 respuestas. El tiempo habitual es la mediana de las últimas 10, medido hasta que pides la respuesta.',
      'Teclas: espacio muestra la respuesta y después la marca como «Bien»; de 1 a 4 evalúan; S salta.',
    ],

    // ---------- requirements ----------
    guideTitle: (level) => `Requisitos del nivel ${level}`,
    guideSource: 'Todo lo que pide la hoja de niveles del departamento de guitarra del 17 de septiembre de 2003, con nuestras propias palabras. Consulta la versión actual con tu departamento antes del examen.',
    keysAre: (keys) => `Tonalidades: ${keys}.`,
    allKeys: 'Las doce tonalidades.',
    parallelKeys: 'Las tonalidades menores son paralelas a las mayores: a C major le corresponde C melodic minor.',
    fortyEight: 'La hoja lo llama «48 to 48». Lo más probable es que sean las 48 tríadas: 12 fundamentales por 4 tipos. Confírmalo con tu profesor.',
    drillThis: 'Practicar esto',
    tablesTitle: 'Notas para memorizar',
    root: 'Fundamental',
    cover: 'Tapar las notas',
    uncover: 'Mostrar todas',
    reveal: 'Mostrar',
    colMode: 'Modo', colNotes: 'Notas', colChord: 'Acorde', colTriad: 'Tríada',
    cyclesNote: 'El número es el intervalo ascendente de cada fundamental a la siguiente. Tras siete acordes vuelves al primero.',
    chordList: (list) => `Lista ${list}`,

    // ---------- mock exam ----------
    examTitle: (level) => `Simulacro de nivel ${level}`,
    timerStart: 'Iniciar tiempo', timerPause: 'Pausar tiempo', timerResume: 'Reanudar tiempo',
    total: (score) => `${score} de 100`,
    newExam: 'Examen nuevo',
    newCalls: 'Otras preguntas',
    print: 'Imprimir',
    score: 'Puntos',
    scoreFor: (item, max) => `Puntos de ${item}, sobre ${max}`,
    pieceName: 'Título de la pieza',
    saveResult: 'Guardar resultado',
    saved: 'Guardado',
    resultsTitle: 'Resultados',
    noResults: 'Puntúa al menos un apartado y guarda el resultado para compararlo con el siguiente.',
    colDate: 'Fecha', colLevel: 'Nivel', colScore: 'Puntos', colDuration: 'Tiempo',
    clearResults: 'Borrar resultados',

    // ---------- progress ----------
    progressTitle: 'Tu progreso',
    nothingYet: 'Aún no hay nada',
    nothingYetMore: 'Responde una pregunta en la práctica o guarda un simulacro, y aparecerá aquí.',
    startDrill: 'Empezar a practicar',
    streak: (n) => `Racha de ${days(n)}`,
    noStreak: 'Sin racha por ahora',
    summary: ({ answers, minutes, longest, allAnswers, allDays }) => `Hoy: ${answered(answers)}${answers ? ` en ${minutes} min` : ''}. Racha más larga: ${days(longest)}. En total: ${answered(allAnswers)} en ${days(allDays)}.`,
    calendarTitle: 'Calendario de práctica',
    calendarIdle: (n) => `${days(n)} de práctica en el último año. Señala o toca un día para ver los detalles.`,
    calendarLabel: (n) => `Calendario de práctica del último año, con ${days(n)} de práctica. Usa las flechas para leer cada día.`,
    dayEmpty: (date) => `${date}: sin práctica`,
    dayAnswers: (n, remembered, minutes) => `${answered(n)}, ${remembered} recordadas, ${minutes} min`,
    dayLine: (date, answers, exams) => `${date}: ${[answers, exams ? count(exams, 'simulacro', 'simulacros') : null].filter(Boolean).join(', ')}`,
    fromTo: (a, b) => `${a} a ${b}`,
    orMore: (n) => `${n} o más`,
    answersADay: 'respuestas al día',
    cardsTitle: (level) => `Cómo de afianzado está el nivel ${level}`,
    cardsNote: 'El intervalo es el tiempo entre repasos. Crece cada vez que aciertas una tarjeta pendiente.',
    stages: { new: 'Nueva', learning: 'Aprendiendo' },
    stageLegend: { new: 'Nueva', learning: 'Aprendiendo', young: 'Joven, menos de 21 días', mature: 'Madura, 21 días o más' },
    gap: (time) => `cada ${time}`,
    today: 'Hoy',
    forecastTitle: 'Próximos repasos',
    forecastIdle: (n, later) => `${cards(n)} en los próximos 14 días${later ? `, ${later} más adelante` : ''}, sumando todos los niveles.`,
    forecastLine: (date, n) => `${date}: ${n ? cards(n) : 'nada pendiente'}`,
    timeTitle: 'Tiempo de respuesta',
    timeIdle: 'Tiempo habitual por pregunta, últimos 30 días.',
    rememberedTitle: 'Recordadas',
    rememberedIdle: 'Respuestas que no marcaste «Otra vez», últimos 30 días.',
    pointLine: (date, value, n) => `${date}: ${value} en ${answered(n)}`,
    trendEmpty: 'Sin respuestas en los últimos 30 días.',
    byDay: 'Día a día',
    colAnswers: 'Respuestas', colPractice: 'Tiempo de práctica',
    historyTitle: 'Historial de respuestas',
    colWhen: 'Cuándo', colAsked: 'Pregunta', colRating: 'Evaluación', colTook: 'Tiempo',
    showMore: 'Ver más',

    // ---------- backup ----------
    dataTitle: 'Tus datos',
    dataNote: 'Tu progreso se guarda solo en este navegador, en este dispositivo. Si borras los datos del sitio se pierde, y Safari puede borrarlo si no abres esta página en siete días. Descarga una copia para conservarlo o pasarlo a otro dispositivo.',
    download: 'Descargar copia',
    downloaded: 'Copia descargada',
    restore: 'Restaurar copia',
    badFile: 'Ese archivo no es una copia de esta página. No se ha cambiado nada.',
    confirmRestore: (date, n) => `Copia${date ? ` del ${date}` : ''} con ${answered(n)}. Reemplaza todo lo guardado aquí.`,
    replace: 'Reemplazar',
    cancel: 'Cancelar',
    restored: 'Copia restaurada',
    eraseAll: 'Borrar todo el progreso',
    erased: 'Todo el progreso borrado',

    footUnofficial: 'Herramienta de estudio no oficial, sin relación con Berklee College of Music. Consulta los requisitos actuales con tu departamento antes del examen.',
    footData: 'El progreso se queda en este navegador. No se envía a ninguna parte.',
    footBy: 'Hecho por',
    footSheet: 'Los requisitos siguen una hoja de niveles del departamento de guitarra del 17 de septiembre de 2003. Los puntos y el número de preguntas siguen',
  };
});
