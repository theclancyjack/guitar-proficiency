GP.language('vi', 'vi-VN', ({ SCALE, num }) => ({
  name: 'Tiếng Việt',
  language: 'Ngôn ngữ',
  drill: 'Luyện tập',
  guide: 'Nội dung thi',
  exam: 'Thi thử',
  progress: 'Tiến độ',
  level: 'Cấp',
  noStorage: 'Trình duyệt này chặn lưu trữ, nên tiến độ sẽ mất khi bạn đóng trang.',

  // ---------- the exam items ----------
  sections: { scales: 'Âm giai', triads: 'Hợp âm ba', chords: 'Hợp âm bốn nốt', performance: 'Biểu diễn' },
  items: {
    mainScale: 'Âm giai', secondScale: 'Âm giai thứ hai', triads: 'Hợp âm ba', triadArpeggios: 'Rải hợp âm ba',
    chords: 'Hợp âm', chordArpeggios: 'Rải hợp âm', piece: 'Bài chuẩn bị', reading: 'Thị tấu',
  },
  octaves: (n) => `${n} quãng tám`,
  task(id, level, { scale, octaves, quality, list, chords }) {
    const all = 'major, minor, augmented và diminished';
    const start = level <= 2 ? 'nốt gốc' : 'bất kỳ nốt nào của hợp âm';
    switch (id) {
      case 'mainScale': return `Âm giai ${scale}, ${octaves}, bắt đầu từ bất kỳ bậc nào trong bảy bậc.`;
      case 'secondScale': return level % 4
        ? `Âm giai ${scale}, ${octaves}, bắt đầu từ nốt gốc.`
        : `Major pentatonic (1 2 3 5 6) và minor pentatonic (1 2 ♭3 5 6), ${octaves}, bắt đầu từ nốt gốc.`;
      case 'triads': return [
        `Hợp âm ba ${all} ở thế hẹp. Bắt đầu từ thể gốc, đi ngang cần đàn trong một quãng tám.`,
        `Hợp âm ba ${all} ở thế hẹp trên cả bốn nhóm dây: 1-2-3, 2-3-4, 3-4-5 và 4-5-6. Bắt đầu từ thể đảo bất kỳ, đi lên một quãng tám rồi trở xuống.`,
        'Hợp âm ba major và minor ở thế rộng (spread) trong một quãng tám, bắt đầu từ thể đảo bất kỳ.',
        'Hợp âm ba augmented và diminished ở thế rộng (spread) trong một quãng tám, bắt đầu từ thể đảo bất kỳ.',
      ][level - 1] || (level === 8
        ? `Hợp âm ba ${all}, nối bè theo nửa cung, ở cả thế hẹp và thế rộng.`
        : `Bảy hợp âm ba của C ${scale}, nối bè qua sáu chu kỳ. Bắt đầu từ thể gốc, đảo 1 và đảo 2, ở cả thế hẹp và thế rộng.`);
      case 'triadArpeggios': return `Rải hợp âm ba ${level <= 4 ? all : quality}, ${octaves}, bắt đầu từ ${start}.`;
      case 'chords': return `${chords} hợp âm trong danh sách ${list}, ${[
        'mỗi hợp âm một thế bấm', 'mỗi hợp âm hai thế bấm', 'mọi thể đảo, giọng do bạn chọn', 'mọi thể đảo, ở mọi giọng',
      ][Math.ceil(level / 2) - 1]}.`;
      case 'chordArpeggios': return `Rải ${chords} hợp âm trong danh sách ${list}, ${octaves}, bắt đầu từ ${start}.`;
      case 'piece': return level <= 4
        ? 'Một bài được giáo viên của bạn duyệt, tối đa ba phút. Mang theo bản nhạc cho ban giám khảo.'
        : 'Một bài được giáo viên của bạn duyệt.';
      case 'reading': return 'Bản nhạc đúng cấp của bạn: nốt đơn, và hợp âm ghi bằng gạch tiết tấu.';
    }
  },
  tempo: { scales: 'Tối thiểu nốt móc kép với nốt đen = 60.', arpeggios: 'Tối thiểu nốt móc đơn với nốt đen = 60.' },
  comma: ', ',
  inversion: ['thể gốc', 'đảo 1', 'đảo 2'],
  close: 'thế hẹp', spread: 'thế rộng',
  voicing: ['một thế bấm', 'hai thế bấm', 'mọi thể đảo'],
  fromDegree: (label, name) => (label === '1' ? 'từ nốt gốc' : `từ ${label} (${name})`),
  fromTone: (label) => (label === '1' ? 'Từ nốt gốc' : `Từ nốt bậc ${label}`),
  startsFrom: (inversion) => `từ ${inversion}`,
  startsIn: (inversion) => `hợp âm đầu ở ${inversion}`,
  stringsCall: (set) => `dây ${set}`,
  yourKey: 'giọng tự chọn',
  exampleCall: (example, book) => (book ? `Thị tấu cấp ${book}, ví dụ ${example}` : `Ví dụ ${example}`),

  // ---------- answers ----------
  neckLabel: (what) => `Cần đàn với ${what}`,
  ascending: 'Đi lên', descending: 'Đi xuống',
  lowToHigh: 'Từ thấp đến cao',
  fretsOn: (frets) => `Ngăn ${frets}`,
  oneWay: 'Đây là một cách nối mượt, bè cao nhất ở trên cùng. Bắt đầu ở quãng tám khác hay đi hướng khác cũng được.',
  fromC: 'Viết từ C',
  dropTones: 'Nhiều nốt hơn một thế bấm bốn nốt. Thường bỏ nốt gốc và bậc 5.',
  ringed: 'Vòng tròn đánh dấu nốt bắt đầu.',

  // ---------- drill ----------
  everything: 'Tất cả',
  modes: 'Điệu thức',
  topic: 'Nội dung luyện',
  drillTitle: (scale) => `Điệu thức của ${SCALE[scale]}`,
  drillStatus: (kind, due, fresh, today) => `${{ review: 'Ôn tập', new: 'Thẻ mới', extra: 'Luyện thêm' }[kind]}. ${due} thẻ đến hạn, ${fresh} thẻ mới, hôm nay đã trả lời ${today} câu.`,
  askDegree: (n, parent, scale) => `Điệu thức thứ ${n} của ${parent} ${SCALE[scale]}`,
  hint: 'Chơi trước, rồi xem đáp án.',
  hintDegree: 'Gọi tên, chơi, rồi xem đáp án.',
  builds: (chord) => `Đi với ${chord}`,
  took: (time) => `Trả lời trong ${time}`,
  seconds: (s) => `${s} giây`,
  show: 'Xem đáp án',
  skip: 'Bỏ qua',
  ratings: ['Lại', 'Khó', 'Tốt', 'Dễ'],
  unchanged: 'không đổi',
  ask: 'Hỏi điệu thức theo',
  askBoth: 'Cả hai', askName: 'Tên', askNumber: 'Bậc',
  neck: 'Cần đàn',
  neckPosition: 'Một thế tay', neckWhole: 'Cả cần đàn',
  labels: 'Nhãn',
  labelDegrees: 'Bậc', labelNotes: 'Tên nốt',
  emptyNeck: 'Cần đàn trống, đang chờ đáp án',
  otherFingering: 'Bạn có thể dùng ngón bấm riêng, miễn là đúng nốt.',

  boardTitle: 'Thẻ của bạn',
  colCard: 'Thẻ', colFormula: 'Công thức', colAccuracy: 'Đúng', colTime: 'Thời gian thường', colNext: 'Lần ôn tới',
  colTopic: 'Mục', colLearned: 'Đã thuộc', colDue: 'Đến hạn',
  notYet: 'Chưa hỏi',
  accuracy: (ok, all) => `${ok} / ${all}`,
  slowest: 'chậm nhất',
  now: 'Bây giờ',
  in: (time) => `Sau ${time}`,
  units: { m: (n) => `${n} phút`, h: (n) => `${n} giờ`, d: (n) => `${n} ngày`, mo: (n) => `${n} tháng` },
  resetDrill: 'Đặt lại các thẻ này',
  confirmReset: 'Nhấn lần nữa để xóa',

  howTitle: 'Cách luyện tập',
  how: [
    'Mỗi cấp có sáu bộ thẻ: điệu thức, âm giai thứ hai, hợp âm ba, rải hợp âm ba, hợp âm và rải hợp âm. “Tất cả” sẽ trộn chúng lại. Bài chuẩn bị và thị tấu không có một đáp án đúng duy nhất, nên chỉ có trong phần thi thử.',
    'Mỗi thẻ là một điệu thức, hợp âm ba, chu kỳ hoặc hợp âm. Giọng, thể đảo, nhóm dây và nốt bắt đầu được chọn ngẫu nhiên, nên bạn chỉ thật sự thuộc khi chơi được ở mọi nơi.',
    'Tự chấm sau mỗi câu. “Lại” đưa thẻ trở lại sau một phút. Ba lần “Tốt” chuyển thẻ sang ngày mai, rồi khoảng cách dài dần.',
    'Bạn vẫn có thể luyện khi không có thẻ đến hạn. Phần luyện thêm ưu tiên những thẻ bạn hay sai hoặc mất nhiều thời gian, và không đổi lịch trừ khi bạn nhấn “Lại”.',
    'Một ngày luyện kéo dài đến 4 giờ sáng, nên buổi tập qua nửa đêm vẫn tính vào cùng ngày. Chuỗi ngày, lịch và lịch sử nằm trong “Tiến độ”.',
    'Tỷ lệ đúng tính trên 20 câu gần nhất. Thời gian thường là trung vị của 10 câu gần nhất, tính đến khi bạn xem đáp án.',
    'Phím tắt: phím cách để xem đáp án, nhấn lần nữa để chấm “Tốt”; 1 đến 4 để chấm; S để bỏ qua.',
  ],

  // ---------- requirements ----------
  guideTitle: (level) => `Nội dung thi cấp ${level}`,
  guideSource: 'Toàn bộ nội dung trong bảng cấp độ của khoa guitar ngày 17 tháng 9 năm 2003, viết lại bằng lời của chúng tôi. Hãy hỏi khoa về phiên bản hiện hành trước khi thi.',
  keysAre: (keys) => `Giọng: ${keys}.`,
  allKeys: 'Cả mười hai giọng.',
  parallelKeys: 'Giọng thứ có cùng chủ âm với giọng trưởng: C major đi với C melodic minor.',
  fortyEight: 'Bảng gốc ghi là “48 to 48”. Rất có thể đó là toàn bộ 48 hợp âm ba: 12 nốt gốc nhân 4 loại. Hãy xác nhận với giáo viên.',
  drillThis: 'Luyện mục này',
  tablesTitle: 'Các nốt cần thuộc',
  root: 'Nốt gốc',
  cover: 'Che các nốt',
  uncover: 'Hiện tất cả',
  reveal: 'Hiện',
  colMode: 'Điệu thức', colNotes: 'Các nốt', colChord: 'Hợp âm', colTriad: 'Hợp âm ba',
  cyclesNote: 'Con số là quãng đi lên từ nốt gốc này đến nốt gốc kế tiếp. Sau bảy hợp âm, bạn trở về hợp âm đầu.',
  chordList: (list) => `Danh sách ${list}`,

  // ---------- mock exam ----------
  examTitle: (level) => `Thi thử cấp ${level}`,
  timerStart: 'Bắt đầu tính giờ', timerPause: 'Tạm dừng', timerResume: 'Tiếp tục',
  total: (score) => `${score} / 100`,
  newExam: 'Đề mới',
  newCalls: 'Câu hỏi khác',
  print: 'In',
  score: 'Điểm',
  scoreFor: (item, max) => `Điểm ${item}, tối đa ${max}`,
  pieceName: 'Tên bài',
  saveResult: 'Lưu kết quả',
  saved: 'Đã lưu',
  resultsTitle: 'Kết quả',
  noResults: 'Chấm điểm ít nhất một mục rồi lưu kết quả để so sánh với lần sau.',
  colDate: 'Ngày', colLevel: 'Cấp', colScore: 'Điểm', colDuration: 'Thời gian',
  clearResults: 'Xóa kết quả',

  // ---------- progress ----------
  progressTitle: 'Tiến độ của bạn',
  nothingYet: 'Chưa có gì',
  nothingYetMore: 'Trả lời một câu luyện tập hoặc lưu một lần thi thử, kết quả sẽ hiện ở đây.',
  startDrill: 'Bắt đầu luyện',
  streak: (n) => `${n} ngày liên tiếp`,
  noStreak: 'Chưa có chuỗi ngày',
  summary: ({ answers, minutes, longest, allAnswers, allDays }) => `Hôm nay: ${answers} câu${answers ? ` trong ${minutes} phút` : ''}. Chuỗi dài nhất: ${longest} ngày. Tổng cộng: ${num(allAnswers)} câu trong ${allDays} ngày.`,
  calendarTitle: 'Lịch luyện tập',
  calendarIdle: (n) => `Đã luyện ${n} ngày trong một năm qua. Trỏ hoặc chạm vào một ngày để xem chi tiết.`,
  calendarLabel: (n) => `Lịch luyện tập một năm qua, đã luyện ${n} ngày. Dùng phím mũi tên để xem từng ngày.`,
  dayEmpty: (date) => `${date}: không luyện`,
  dayAnswers: (n, remembered, minutes) => `${n} câu, nhớ ${remembered}, ${minutes} phút`,
  dayLine: (date, answers, exams) => `${date}: ${[answers, exams ? `${exams} lần thi thử` : null].filter(Boolean).join(', ')}`,
  fromTo: (a, b) => `${a} đến ${b}`,
  orMore: (n) => `${n} trở lên`,
  answersADay: 'câu mỗi ngày',
  cardsTitle: (level) => `Mức độ thuộc của cấp ${level}`,
  cardsNote: 'Khoảng cách là thời gian giữa hai lần ôn. Nó dài ra mỗi khi bạn trả lời đúng một thẻ đến hạn.',
  stages: { new: 'Mới', learning: 'Đang học' },
  stageLegend: { new: 'Mới', learning: 'Đang học', young: 'Còn non, dưới 21 ngày', mature: 'Đã chắc, từ 21 ngày' },
  gap: (time) => `cách ${time}`,
  today: 'Hôm nay',
  forecastTitle: 'Các lần ôn sắp tới',
  forecastIdle: (n, later) => `${n} thẻ trong 14 ngày tới${later ? `, ${later} thẻ sau đó` : ''}, tính tất cả các cấp.`,
  forecastLine: (date, n) => `${date}: ${n ? `${n} thẻ` : 'không có thẻ đến hạn'}`,
  timeTitle: 'Thời gian trả lời',
  timeIdle: 'Thời gian thường cho một câu, 30 ngày qua.',
  rememberedTitle: 'Tỷ lệ nhớ',
  rememberedIdle: 'Những câu bạn không chấm “Lại”, 30 ngày qua.',
  pointLine: (date, value, n) => `${date}: ${value} trên ${n} câu`,
  trendEmpty: 'Không có câu trả lời nào trong 30 ngày qua.',
  byDay: 'Từng ngày',
  colAnswers: 'Số câu', colPractice: 'Thời gian luyện',
  historyTitle: 'Lịch sử trả lời',
  colWhen: 'Khi nào', colAsked: 'Câu hỏi', colRating: 'Chấm', colTook: 'Thời gian',
  showMore: 'Xem thêm',

  // ---------- backup ----------
  dataTitle: 'Dữ liệu của bạn',
  dataNote: 'Tiến độ chỉ được lưu trong trình duyệt này, trên thiết bị này. Xóa dữ liệu trang web sẽ xóa luôn tiến độ, và Safari có thể xóa nếu bạn không mở trang này trong bảy ngày. Hãy tải bản sao lưu để giữ lại hoặc chuyển sang thiết bị khác.',
  download: 'Tải bản sao lưu',
  downloaded: 'Đã tải bản sao lưu',
  restore: 'Khôi phục bản sao lưu',
  badFile: 'Tệp này không phải bản sao lưu của trang này. Không có gì thay đổi.',
  confirmRestore: (date, n) => `Bản sao lưu${date ? ` ngày ${date}` : ''} với ${num(n)} câu. Nó sẽ thay thế mọi thứ đang lưu ở đây.`,
  replace: 'Thay thế',
  cancel: 'Hủy',
  restored: 'Đã khôi phục',
  eraseAll: 'Xóa toàn bộ tiến độ',
  erased: 'Đã xóa toàn bộ tiến độ',

  footUnofficial: 'Công cụ học tập không chính thức, không liên kết với Berklee College of Music. Hãy hỏi khoa về yêu cầu hiện hành trước khi thi.',
  footData: 'Tiến độ nằm trong trình duyệt này. Không có gì được gửi đi.',
  footBy: 'Thực hiện:',
  footSheet: 'Nội dung thi theo bảng cấp độ của khoa guitar ngày 17 tháng 9 năm 2003. Điểm và số câu hỏi theo',
}));
