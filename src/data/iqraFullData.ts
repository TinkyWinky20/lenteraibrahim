export interface IqraExercise {
  title: string;
  arabic: string;
  latin: string;
  tip: string;
}

export interface IqraVolume {
  jilid: number;
  title: string;
  subtitle: string;
  focus: string;
  accent: string;
  exercises: IqraExercise[]; // Total 25 exercises across Jilid 1–6 (5 + 4 + 4 + 4 + 4 + 4)
}

export const IQRA_VOLUMES: IqraVolume[] = [
  {
    jilid: 1,
    title: 'Iqro Jilid 1',
    subtitle: 'Huruf Tunggal Berharakat Fathah',
    focus: 'Pengenalan 29 huruf hijaiyah tunggal berharakat fathah dengan bacaan pendek dan tegas.',
    accent: '#1F6352',
    exercises: [
      { title: 'Latihan 1', arabic: 'أَ بَ تَ ثَ جَ', latin: 'a - ba - ta - tsa - ja', tip: 'Baca setiap huruf pendek tepat 1 harakat dan tegas tanpa memanjangkan suara.' },
      { title: 'Latihan 2', arabic: 'حَ خَ دَ ذَ رَ زَ', latin: 'ha - kha - da - dza - ra - za', tip: 'Bedakan Ha bersih di tengah tenggorokan dengan Kha yang sedikit berdesis di atas.' },
      { title: 'Latihan 3', arabic: 'سَ شَ صَ ضَ طَ ظَ', latin: 'sa - sya - sha - dha - tha - zha', tip: 'Huruf Shad, Dhad, Tha, dan Zha dibaca tebal (tafkhim) dengan pangkal lidah terangkat.' },
      { title: 'Latihan 4', arabic: 'عَ غَ فَ قَ كَ لَ', latin: "'a - gha - fa - qa - ka - la", tip: 'Bedakan Qaf tebal dari belakang lidah dengan Kaf tipis sedikit di depannya.' },
      { title: 'Latihan 5', arabic: 'مَ نَ وَ هَ ءَ يَ', latin: 'ma - na - wa - ha - a - ya', tip: 'Tutup rangkaian Iqro 1 dengan tempo ritmis dan jeda napas yang tenang.' },
    ],
  },
  {
    jilid: 2,
    title: 'Iqro Jilid 2',
    subtitle: 'Huruf Sambung & Mad Thabi’i',
    focus: 'Memahami perubahan bentuk huruf saat disambung serta panjang bacaan 2 harakat (alif).',
    accent: '#0F766E',
    exercises: [
      { title: 'Latihan 1', arabic: 'بَتَ ثَبَ نَبَتَ', latin: 'bata - tsaba - nabata', tip: 'Perhatikan letak titik huruf Ba (bawah), Ta (2 atas), Tsa (3 atas), dan Nun (1 atas).' },
      { title: 'Latihan 2', arabic: 'كَتَبَ جَمَعَ خَلَقَ', latin: "kataba - jama'a - khalaqa", tip: 'Huruf Kaf, Jim, dan Lam berubah bentuk saat berada di awal atau tengah kata.' },
      { title: 'Latihan 3', arabic: 'بَاتَ قَالَ كَانَ', latin: 'baata - qaala - kaana', tip: 'Fathah diikuti Alif dibaca panjang 2 harakat (Mad Thabi’i), huruf akhir tetap pendek.' },
      { title: 'Latihan 4', arabic: 'صَامَ طَابَ هَذَا', latin: 'shaama - thaaba - haadzaa', tip: 'Jaga konsistensi ketebalan huruf Shad dan Tha tanpa memanjangkan huruf yang bukan mad.' },
    ],
  },
  {
    jilid: 3,
    title: 'Iqro Jilid 3',
    subtitle: 'Harakat Kasrah & Dhammah',
    focus: 'Melatih kelancaran vokal i (kasrah), u (dhammah), serta panjang Ya sukun dan Waw sukun.',
    accent: '#2563EB',
    exercises: [
      { title: 'Latihan 1', arabic: 'إِ بِ تِ أُ بُ تُ', latin: 'i bi ti - u bu tu', tip: 'Turunkan rahang ringan untuk bunyi i, dan bulatkan dua bibir sempurna untuk bunyi u.' },
      { title: 'Latihan 2', arabic: 'سَمِعَ عَلِمَ كُتِبَ', latin: "sami'a - 'alima - kutiba", tip: 'Pindah antara fathah, kasrah, dan dhammah secara tegas 1 harakat setiap huruf.' },
      { title: 'Latihan 3', arabic: 'كَرِيمٌ عَلِيمٌ رَحِيمٌ', latin: "kariimun - 'aliimun - rahiimun", tip: 'Kasrah bertemu Ya sukun dibaca panjang 2 harakat dengan suara mengalir tenang.' },
      { title: 'Latihan 4', arabic: 'يَقُولُ رَسُولٌ غَفُورٌ', latin: 'yaquulu - rasuulun - ghafuurun', tip: 'Dhammah bertemu Waw sukun dibaca panjang 2 harakat tanpa terburu-buru.' },
    ],
  },
  {
    jilid: 4,
    title: 'Iqro Jilid 4',
    subtitle: 'Tanwin, Sukun & Qalqalah',
    focus: 'Mengenali bunyi an-in-un, bacaan huruf sukun, huruf lin, dan pantulan ringan Qalqalah.',
    accent: '#7C3AED',
    exercises: [
      { title: 'Latihan 1', arabic: 'بًا بِ بٌ حَمْدًا شُكْرًا', latin: 'ban bin bun - hamdan syukran', tip: 'Bunyi tanwin jelas seperti huruf Nun sukun, jaga panjangnya tetap pendek.' },
      { title: 'Latihan 2', arabic: 'خَيْرٌ قَوْمٍ بَيْتٌ يَوْمَ', latin: 'khairun - qaumin - baitun - yauma', tip: 'Fathah bertemu Ya atau Waw sukun dibaca lembut mengalir (Mad Lin).' },
      { title: 'Latihan 3', arabic: 'اَبْ اَجْ اَدْ اَطْ اَقْ', latin: 'ab - aj - ad - ath - aq', tip: 'Lima huruf Qalqalah (ب ج د ط ق) dipantulkan ringan ketika berharakat sukun.' },
      { title: 'Latihan 4', arabic: 'يَدْخُلُ قَلْبٍ مِنْهُ عَنْهُ', latin: "yadkhulu - qalbin - minhu - 'anhu", tip: 'Dal sukun memantul ringan, sedangkan Lam dan Nun bertemu Ha dibaca jelas.' },
    ],
  },
  {
    jilid: 5,
    title: 'Iqro Jilid 5',
    subtitle: 'Tasydid, Ghunnah & Waqaf',
    focus: 'Menahan tekanan huruf bertasydid, dengung ghunnah 2 harakat, dan cara berhenti di akhir ayat.',
    accent: '#CA8A04',
    exercises: [
      { title: 'Latihan 1', arabic: 'إِنَّ ثُمَّ رَبَّنَا', latin: 'inna - tsumma - rabbanaa', tip: 'Tahan dengung Nun dan Mim bertasydid selama 2 harakat di rongga hidung.' },
      { title: 'Latihan 2', arabic: 'اَللَّهُ بِسْمِ اللَّهِ', latin: 'Allaahu - bismillaahi', tip: 'Lafaz Allah dibaca tebal setelah fathah/dhammah, tipis setelah kasrah.' },
      { title: 'Latihan 3', arabic: 'الْحَمْدُ الشَّمْسُ النَّاسُ', latin: 'alhamdu - asy-syamsu - an-naasu', tip: 'Bedakan Alif Lam Qamariyah yang jelas dengan Syamsiyah yang melebur.' },
      { title: 'Latihan 4', arabic: 'الْعَالَمِينَ عَلِيمًا رَحِيمًا', latin: "al-'aalamiin - 'aliimaa - rahiimaa", tip: 'Saat waqaf pada tanwin fathah, baca panjang 2 harakat (Mad Iwadh).' },
    ],
  },
  {
    jilid: 6,
    title: 'Iqro Jilid 6',
    subtitle: 'Hukum Tajwid & Bacaan Ayat',
    focus: 'Penerapan utuh hukum Nun Sukun, Mim Sukun, Mad panjang, serta ayat Al-Qur’an.',
    accent: '#B45309',
    exercises: [
      { title: 'Latihan 1', arabic: 'مِنْ خَوْفٍ مَنْ يَعْمَلْ مِنْ رَبِّهِمْ', latin: "min khaufin - may ya'mal - mir rabbihim", tip: 'Terapkan perbedaan bacaan jelas (Izhar), dengung (Bighunnah), dan tanpa dengung (Bilaghunnah).' },
      { title: 'Latihan 2', arabic: 'مِنْ بَعْدِ أَنْفُسَهُمْ مِنْ قَبْلِ', latin: "mim ba'di - anfusahum - min qabli", tip: 'Latih Iqlab menjadi bunyi Mim ringan dan samarkan Ikhfa selama 2 harakat.' },
      { title: 'Latihan 3', arabic: 'هُمْ فِيهَا لَهُمْ مَغْفِرَةٌ تَرْمِيهِمْ بِحِجَارَةٍ', latin: 'hum fiihaa - lahum maghfiratun - tarmiihim bihijaaratin', tip: 'Latih ketiga hukum Mim Sukun: Izhar Syafawi, Idgham Mimi, dan Ikhfa Syafawi.' },
      { title: 'Latihan 4', arabic: 'إِذَا جَاءَ إِنَّا أَعْطَيْنَاكَ وَلَا الضَّالِّينَ', latin: "idzaa jaa-a - innaa a'thainaaka - waladh-dhaalliin", tip: 'Jaga kadar panjang Mad Wajib/Jaiz (4–5 harakat) dan Mad Lazim (6 harakat).' },
    ],
  },
];

export const TOTAL_IQRA_EXERCISES = IQRA_VOLUMES.reduce((sum, v) => sum + v.exercises.length, 0);

export type TajwidCategory =
  | 'Semua'
  | 'Nun Sukun & Tanwin'
  | 'Mim Sukun'
  | 'Alif Lam'
  | 'Hukum Mad'
  | 'Qalqalah'
  | 'Ghunnah & Sifat'
  | 'Tanda Waqaf';

export interface TajwidRule {
  id: string;
  category: Exclude<TajwidCategory, 'Semua'>;
  title: string;
  summary: string;
  arabicExample: string;
  latinExample: string;
  letters?: string;
  ciriMushaf: string;
  caraBaca: string;
  kesalahanUmum: string;
}

export const TAJWID_CATEGORIES: TajwidCategory[] = [
  'Semua',
  'Nun Sukun & Tanwin',
  'Mim Sukun',
  'Alif Lam',
  'Hukum Mad',
  'Qalqalah',
  'Ghunnah & Sifat',
  'Tanda Waqaf',
];

/** Complete 17 practical tajwid rules organized across 7 categories */
export const TAJWID_RULES: TajwidRule[] = [
  // 1-5: Nun Sukun & Tanwin
  {
    id: 'izhar-halqi',
    category: 'Nun Sukun & Tanwin',
    title: 'Izhar Halqi',
    summary: 'Nun sukun atau tanwin dibaca jelas tanpa dengung saat bertemu huruf tenggorokan.',
    arabicExample: 'مِنْ خَوْفٍ',
    latinExample: 'min khaufin',
    letters: 'ء هـ ع ح غ خ',
    ciriMushaf: 'Pada mushaf standar biasanya terlihat tanda sukun bulat kecil di atas Nun atau tanwin sejajar rapi.',
    caraBaca: 'Ucapkan bunyi "n" dengan jelas, tegas, dan putus ringan sebelum berpindah ke huruf tenggorokan tanpa menahan dengung.',
    kesalahanUmum: 'Terlalu lama menahan suara di hidung sehingga terdengar samar seperti Ikhfa, atau memantulkan huruf Nun.',
  },
  {
    id: 'idgham-bighunnah',
    category: 'Nun Sukun & Tanwin',
    title: 'Idgham Bighunnah',
    summary: 'Bunyi nun dilebur ke huruf berikutnya sambil didengungkan 2 harakat.',
    arabicExample: 'مَنْ يَعْمَلْ',
    latinExample: "may ya'mal",
    letters: 'ي ن م و',
    ciriMushaf: 'Huruf Nun tidak bertanda sukun dan tanwin terlihat miring/tidak sejajar sebelum huruf ي ن م و.',
    caraBaca: 'Masukkan bunyi Nun ke huruf berikutnya lalu tahan dengung di rongga hidung sekitar 2 harakat secara lembut.',
    kesalahanUmum: 'Membaca terlalu cepat tanpa dengung, atau berlaku pada satu kata seperti الدُّنْيَا (yang sebenarnya Izhar Mutlaq).',
  },
  {
    id: 'idgham-bilaghunnah',
    category: 'Nun Sukun & Tanwin',
    title: 'Idgham Bilaghunnah',
    summary: 'Bunyi nun dilebur penuh ke huruf Lam atau Ra tanpa disertai dengung.',
    arabicExample: 'مِنْ رَبِّهِمْ',
    latinExample: 'mir rabbihim',
    letters: 'ل ر',
    ciriMushaf: 'Huruf Nun polos tanpa sukun diikuti huruf Lam atau Ra bertasydid.',
    caraBaca: 'Langsung leburkan dan tekan ke huruf Lam atau Ra tanpa suara dengung dari hidung.',
    kesalahanUmum: 'Masih menyisakan dengung atau getaran Ra yang berlebihan lebih dari satu ketukan.',
  },
  {
    id: 'iqlab',
    category: 'Nun Sukun & Tanwin',
    title: 'Iqlab',
    summary: 'Bunyi nun sukun atau tanwin berubah menjadi Mim ringan disertai dengung.',
    arabicExample: 'مِنْ بَعْدِ',
    latinExample: "mim ba'di",
    letters: 'ب',
    ciriMushaf: 'Biasanya ditandai huruf Mim kecil (مـ) di atas Nun atau pengganti salah satu tanda tanwin.',
    caraBaca: 'Sentuhkan kedua bibir secara lembut (tidak ditekan kuat) menyerupai huruf Mim lalu dengungkan 2 harakat menuju Ba.',
    kesalahanUmum: 'Merapatkan bibir terlalu kencang seperti menghentikan suara, atau tidak menahan dengung.',
  },
  {
    id: 'ikhfa-haqiqi',
    category: 'Nun Sukun & Tanwin',
    title: 'Ikhfa Haqiqi',
    summary: 'Bunyi nun disamarkan antara jelas dan melebur dengan dengung 2 harakat.',
    arabicExample: 'أَنْفُسَهُمْ',
    latinExample: 'anfusahum',
    letters: 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك',
    ciriMushaf: 'Huruf Nun tanpa tanda sukun atau tanwin tidak sejajar diikuti salah satu dari 15 huruf Ikhfa.',
    caraBaca: 'Dekatkan lidah ke makhraj huruf berikutnya sambil menyamarkan bunyi Nun dan menahan dengung 2 harakat (tebal bila huruf isti’la).',
    kesalahanUmum: 'Menyamakan seluruh bunyi Ikhfa menjadi "ng" saja atau tidak membedakan dengung tipis dan tebal.',
  },
  // 6-8: Mim Sukun
  {
    id: 'ikhfa-syafawi',
    category: 'Mim Sukun',
    title: 'Ikhfa Syafawi',
    summary: 'Mim sukun bertemu huruf Ba dibaca samar di bibir disertai dengung.',
    arabicExample: 'تَرْمِيهِمْ بِحِجَارَةٍ',
    latinExample: 'tarmiihim bihijaaratin',
    letters: 'ب',
    ciriMushaf: 'Huruf Mim di akhir kata tanpa tanda sukun bertemu huruf Ba berharakat di kata berikutnya.',
    caraBaca: 'Rapatkan bibir dengan ringan sambil menahan dengung 2 harakat lalu lepaskan menuju pengucapan Ba.',
    kesalahanUmum: 'Membaca Mim terlalu jelas tanpa dengung seperti Izhar Syafawi.',
  },
  {
    id: 'idgham-mimi',
    category: 'Mim Sukun',
    title: 'Idgham Mimi',
    summary: 'Mim sukun bertemu Mim berharakat dilebur menjadi satu dengan dengung.',
    arabicExample: 'لَهُمْ مَغْفِرَةٌ',
    latinExample: 'lahum maghfiratun',
    letters: 'م',
    ciriMushaf: 'Mim pertama polos tanpa sukun bertemu Mim kedua bertasydid.',
    caraBaca: 'Satukan kedua Mim dalam satu tekanan lembut dan tahan dengung selama 2 harakat di rongga hidung.',
    kesalahanUmum: 'Memisahkan dua huruf Mim sehingga terdengar terputus.',
  },
  {
    id: 'izhar-syafawi',
    category: 'Mim Sukun',
    title: 'Izhar Syafawi',
    summary: 'Mim sukun bertemu selain Ba dan Mim dibaca jelas tanpa dengung panjang.',
    arabicExample: 'هُمْ فِيهَا',
    latinExample: 'hum fiihaa',
    letters: '26 huruf selain م dan ب',
    ciriMushaf: 'Mim bertanda sukun bertemu huruf selain Mim dan Ba (terutama waspada pada Fa dan Waw).',
    caraBaca: 'Tutup bibir tepat untuk huruf Mim secara singkat dan jelas, lalu segera pindah ke huruf berikutnya.',
    kesalahanUmum: 'Menyamarkan Mim ketika bertemu huruf Waw atau Fa yang makhrajnya berdekatan.',
  },
  // 9-10: Alif Lam
  {
    id: 'alif-lam-qamariyah',
    category: 'Alif Lam',
    title: 'Alif Lam Qamariyah',
    summary: 'Huruf Lam pada "al-" dibaca jelas karena bertemu 14 huruf qamariyah.',
    arabicExample: 'الْحَمْدُ',
    latinExample: 'al-hamdu',
    letters: 'ا ب غ ح ج ك و خ ف ع ق ي م هـ',
    ciriMushaf: 'Terdapat tanda sukun jelas di atas huruf Lam dan huruf sesudahnya tidak bertasydid.',
    caraBaca: 'Ucapkan bunyi "al-" dengan jelas dan singkat tanpa memantulkan atau menahan huruf Lam.',
    kesalahanUmum: 'Memanjangkan bunyi Lam atau memantulkannya seperti Qalqalah.',
  },
  {
    id: 'alif-lam-syamsiyah',
    category: 'Alif Lam',
    title: 'Alif Lam Syamsiyah',
    summary: 'Huruf Lam tidak dibaca melainkan dileburkan ke huruf syamsiyah bertasydid.',
    arabicExample: 'الشَّمْسُ',
    latinExample: 'asy-syamsu',
    letters: 'ت ث د ذ ر ز س ش ص ض ط ظ ل ن',
    ciriMushaf: 'Huruf Lam tanpa tanda sukun dan huruf sesudahnya memakai tanda tasydid (ّ).',
    caraBaca: 'Lewati huruf Lam lalu langsung tekan ke huruf berikutnya; bila bertemu Nun, tahan dengung 2 harakat.',
    kesalahanUmum: 'Masih menyuarakan huruf Lam secara samar sebelum masuk ke huruf syamsiyah.',
  },
  // 11-14: Hukum Mad
  {
    id: 'mad-thabii',
    category: 'Hukum Mad',
    title: 'Mad Thabi’i',
    summary: 'Mad asli sepanjang 2 harakat tanpa bertemu hamzah atau sukun.',
    arabicExample: 'قَالَ قِيلَ يَقُولُ',
    latinExample: 'qaala - qiila - yaquulu',
    letters: 'ا و ي',
    ciriMushaf: 'Fathah diikuti Alif, kasrah diikuti Ya sukun, atau dhammah diikuti Waw sukun.',
    caraBaca: 'Ayunkan suara tepat 2 ketukan alami (tidak kurang dan tidak lebih).',
    kesalahanUmum: 'Memendekkan menjadi 1 harakat saat membaca cepat atau memanjangkan terlalu lama.',
  },
  {
    id: 'mad-wajib-muttashil',
    category: 'Hukum Mad',
    title: 'Mad Wajib Muttashil',
    summary: 'Mad bertemu huruf Hamzah dalam satu kata, wajib dipanjangkan 4–5 harakat.',
    arabicExample: 'إِذَا جَاءَ',
    latinExample: 'idzaa jaa-a',
    ciriMushaf: 'Tanda garis gelombang mad (~) di atas huruf mad yang diikuti Hamzah dalam kata yang sama.',
    caraBaca: 'Panjangkan bacaan stabil selama 4 sampai 5 harakat sebelum mengucapkan Hamzah secara tegas.',
    kesalahanUmum: 'Membacanya terlalu pendek seperti Mad Thabi’i (2 harakat) atau berhenti terputus sebelum Hamzah.',
  },
  {
    id: 'mad-jaiz-munfashil',
    category: 'Hukum Mad',
    title: 'Mad Jaiz Munfashil',
    summary: 'Mad bertemu huruf Hamzah di lain kata, panjangnya 4–5 harakat (riwayat Hafsh).',
    arabicExample: 'إِنَّا أَعْطَيْنَاكَ',
    latinExample: "innaa a'thainaaka",
    ciriMushaf: 'Tanda mad (~) di akhir kata yang langsung bertemu huruf Alif/Hamzah di awal kata berikutnya.',
    caraBaca: 'Jaga konsistensi panjang 4–5 harakat (atau 2 harakat bila mengikuti qashr tertentu secara konsisten).',
    kesalahanUmum: 'Tidak konsisten panjangnya dalam satu halaman bacaan Al-Qur’an.',
  },
  {
    id: 'mad-arid-lissukun',
    category: 'Hukum Mad',
    title: 'Mad ‘Arid Lissukun',
    summary: 'Mad sebelum huruf akhir yang disukunkan karena berhenti (waqaf).',
    arabicExample: 'الْعَالَمِينَ',
    latinExample: "al-'aalamiin",
    ciriMushaf: 'Terjadi pada akhir ayat atau tanda waqaf dengan huruf mad tepat sebelum huruf terakhir.',
    caraBaca: 'Boleh dibaca 2, 4, atau 6 harakat secara konsisten lalu akhiri pada huruf terakhir dengan sukun.',
    kesalahanUmum: 'Mengubah-ubah panjang antara 2 dan 6 harakat secara acak dalam satu kali baca.',
  },
  // 15: Qalqalah
  {
    id: 'qalqalah',
    category: 'Qalqalah',
    title: 'Qalqalah Sughra & Kubra',
    summary: 'Pantulan suara pada 5 huruf sukun (ب ج د ط ق) di tengah atau akhir bacaan.',
    arabicExample: 'يَدْخُلُ • قُلْ هُوَ اللَّهُ أَحَدٌ',
    latinExample: 'yadkhulu • ahad',
    letters: 'ق ط ب ج د',
    ciriMushaf: 'Sughra terjadi di tengah kata (sukun asli); Kubra terjadi di akhir kata saat waqaf.',
    caraBaca: 'Pantulkan ringan dan cepat untuk Sughra, serta lebih mantap dan jelas untuk Kubra tanpa berubah menjadi vokal "e".',
    kesalahanUmum: 'Menambahkan vokal seperti "ahada" atau "yadekhulu", atau memantulkan huruf selain 5 huruf Qalqalah.',
  },
  // 16: Ghunnah & Sifat
  {
    id: 'ghunnah-musyaddadah',
    category: 'Ghunnah & Sifat',
    title: 'Ghunnah Musyaddadah',
    summary: 'Dengung wajib 2 harakat setiap kali bertemu Nun atau Mim bertasydid.',
    arabicExample: 'إِنَّ • ثُمَّ',
    latinExample: 'inna • tsumma',
    letters: 'نّ مّ',
    ciriMushaf: 'Huruf Nun atau Mim memiliki tanda tasydid (ّ) baik di tengah maupun di awal kata.',
    caraBaca: 'Tahan getaran suara lembut di pangkal hidung (Khaisyum) selama kurang lebih 2 harakat penuh.',
    kesalahanUmum: 'Melewati Nun/Mim bertasydid terlalu cepat tanpa merasakan resonansi di hidung.',
  },
  // 17: Tanda Waqaf
  {
    id: 'tanda-waqaf',
    category: 'Tanda Waqaf',
    title: 'Tanda Waqaf Utama',
    summary: 'Panduan berhenti dan melanjutkan napas agar makna ayat tetap terjaga utuh.',
    arabicExample: 'مـ • لا • ج • صلي • قلي',
    latinExample: 'lazim - mamnu’ - jaiz - washal - waqaf',
    ciriMushaf: 'Simbol huruf kecil di atas akhir kata di sepanjang mushaf Al-Qur’an.',
    caraBaca: 'مـ wajib berhenti; لا jangan berhenti; ج boleh berhenti/lanjut; قلي lebih utama berhenti; صلي lebih utama lanjut; ∴ ∴ berhenti di salah satu titik.',
    kesalahanUmum: 'Berhenti sembarangan di tempat bertanda لا sehingga mengubah atau memotong makna ayat.',
  },
];

export interface TajwidQuizQuestion {
  id: string;
  category: 'Makhraj' | 'Harakat' | 'Idzhar' | 'Idgham' | 'Ikhfa' | 'Iqlab' | 'Qalqalah' | 'Mad';
  question: string;
  arabic?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

/** Full 50-question bank covering makhraj, harakat, and core tajwid laws */
export const TAJWID_50_QUESTIONS: TajwidQuizQuestion[] = [
  // Makhraj (8)
  { id: 'tq-1', category: 'Makhraj', question: 'Dari manakah keluarnya huruf ب , م , و?', options: ['Dua bibir', 'Tenggorokan', 'Ujung lidah', 'Rongga hidung'], correctIndex: 0, explanation: 'Ba, Mim, dan Waw termasuk makhraj Asy-Syafatan (dua bibir).' },
  { id: 'tq-2', category: 'Makhraj', question: 'Huruf ع dan ح keluar dari...', options: ['Pangkal tenggorokan', 'Tengah tenggorokan', 'Tenggorokan atas', 'Dua bibir'], correctIndex: 1, explanation: 'Ain dan Ha berasal dari Wasthul Halq (tengah tenggorokan).' },
  { id: 'tq-3', category: 'Makhraj', question: 'Huruf خ dan غ termasuk makhraj...', options: ['Tenggorokan atas', 'Tengah lidah', 'Ujung lidah', 'Rongga mulut'], correctIndex: 0, explanation: 'Kha dan Ghain keluar dari Adnal Halq (tenggorokan atas).' },
  { id: 'tq-4', category: 'Makhraj', question: 'Makhraj Al-Khaisyum (rongga hidung) menghasilkan suara...', options: ['Qalqalah', 'Ghunnah (dengung)', 'Hams', 'Safir'], correctIndex: 1, explanation: 'Al-Khaisyum adalah tempat keluarnya bunyi dengung (ghunnah).' },
  { id: 'tq-5', category: 'Makhraj', question: 'Huruf ف keluar dari bibir bawah bagian dalam bertemu...', options: ['Gigi geraham', 'Ujung gigi seri atas', 'Langit-langit', 'Gusi bawah'], correctIndex: 1, explanation: 'Fa berasal dari perut bibir bawah yang menyentuh ujung gigi seri atas.' },
  { id: 'tq-6', category: 'Makhraj', question: 'Huruf ج , ش , ي keluar dari...', options: ['Pangkal lidah', 'Tengah lidah', 'Tepi lidah', 'Ujung lidah'], correctIndex: 1, explanation: 'Jim, Syin, dan Ya disebut huruf Syajariyah dari tengah lidah.' },
  { id: 'tq-7', category: 'Makhraj', question: 'Huruf ه dan ء keluar dari...', options: ['Pangkal tenggorokan', 'Tenggorokan atas', 'Dua bibir', 'Gusi atas'], correctIndex: 0, explanation: 'Hamzah dan Ha keluar dari Aqshal Halq (pangkal tenggorokan).' },
  { id: 'tq-8', category: 'Makhraj', question: 'Huruf ق keluar dari...', options: ['Ujung lidah', 'Pangkal lidah & langit-langit lunak', 'Dua bibir', 'Tengah tenggorokan'], correctIndex: 1, explanation: 'Qaf keluar dari pangkal lidah paling belakang mengenai langit-langit lunak.' },
  // Harakat (6)
  { id: 'tq-9', category: 'Harakat', question: 'Harakat garis miring di atas huruf yang berbunyi "a" disebut...', options: ['Kasrah', 'Fathah', 'Dhammah', 'Sukun'], correctIndex: 1, explanation: 'Fathah adalah tanda vokal "a" di atas huruf.' },
  { id: 'tq-10', category: 'Harakat', question: 'Harakat yang berbunyi "i" dan berada di bawah huruf disebut...', options: ['Fathah', 'Kasrah', 'Dhammah', 'Tasydid'], correctIndex: 1, explanation: 'Kasrah melambangkan bunyi "i".' },
  { id: 'tq-11', category: 'Harakat', question: 'Tanda seperti waw kecil di atas huruf yang berbunyi "u" disebut...', options: ['Dhammah', 'Tanwin', 'Waqaf', 'Sukun'], correctIndex: 0, explanation: 'Dhammah melambangkan vokal "u".' },
  { id: 'tq-12', category: 'Harakat', question: 'Tanda tasydid ( ّ ) menandakan huruf tersebut dibaca...', options: ['Dihilangkan', 'Ganda / ditekankan', 'Dipantulkan', 'Diberhentikan'], correctIndex: 1, explanation: 'Tasydid adalah gabungan huruf sukun dan berharakat yang sama.' },
  { id: 'tq-13', category: 'Harakat', question: 'Tanwin fathatain ( ً ) menghasilkan akhiran bunyi...', options: ['in', 'un', 'an', 'ah'], correctIndex: 2, explanation: 'Fathatain menghasilkan akhiran bunyi "-an".' },
  { id: 'tq-14', category: 'Harakat', question: 'Berapa ketukan huruf tunggal berharakat fathah biasa?', options: ['1 harakat', '2 harakat', '4 harakat', '6 harakat'], correctIndex: 0, explanation: 'Huruf pendek biasa selalu dibaca 1 harakat.' },
  // Idzhar (6)
  { id: 'tq-15', category: 'Idzhar', question: 'Berapa jumlah huruf Idzhar Halqi?', options: ['4 huruf', '5 huruf', '6 huruf', '15 huruf'], correctIndex: 2, explanation: 'Huruf Idzhar Halqi ada 6: ء ه ع ح غ خ.' },
  { id: 'tq-16', category: 'Idzhar', question: 'Contoh berikut mengandung hukum bacaan...', arabic: 'مِنْ خَوْفٍ', options: ['Idzhar Halqi', 'Ikhfa', 'Iqlab', 'Idgham'], correctIndex: 0, explanation: 'Nun sukun bertemu Kha (خ) dibaca jelas (Idzhar Halqi).' },
  { id: 'tq-17', category: 'Idzhar', question: 'Cara membaca hukum Idzhar Halqi adalah...', options: ['Dengung 2 harakat', 'Samar', 'Jelas tanpa dengung', 'Dipantulkan'], correctIndex: 2, explanation: 'Idzhar artinya jelas tanpa dengung tambahan.' },
  { id: 'tq-18', category: 'Idzhar', question: 'Hukum mim sukun bertemu selain م dan ب disebut...', options: ['Idzhar Syafawi', 'Ikhfa Syafawi', 'Idgham Mimi', 'Iqlab'], correctIndex: 0, explanation: 'Idzhar Syafawi dibaca jelas pada bibir.' },
  { id: 'tq-19', category: 'Idzhar', question: 'Bacaan berikut adalah contoh...', arabic: 'عَلِيمٌ حَكِيمٌ', options: ['Idzhar Halqi', 'Idgham Bighunnah', 'Iqlab', 'Mad Lazim'], correctIndex: 0, explanation: 'Tanwin dhammah bertemu Ha (ح) dibaca jelas.' },
  { id: 'tq-20', category: 'Idzhar', question: 'Manakah yang termasuk huruf Idzhar Halqi?', options: ['ع dan ح', 'ي dan و', 'ب', 'ل dan ر'], correctIndex: 0, explanation: 'Ain dan Ha berasal dari tenggorokan sehingga termasuk Idzhar Halqi.' },
  // Idgham (7)
  { id: 'tq-21', category: 'Idgham', question: 'Huruf Idgham Bighunnah disingkat menjadi...', options: ['ل ر', 'ي ن م و', 'ب ج د ط ق', 'ء ه ع ح غ خ'], correctIndex: 1, explanation: 'Huruf Idgham Bighunnah adalah Ya, Nun, Mim, Waw (يَنْمُو).' },
  { id: 'tq-22', category: 'Idgham', question: 'Huruf Idgham Bilaghunnah terdiri dari...', options: ['م dan ن', 'ل dan ر', 'و dan ي', 'ب dan م'], correctIndex: 1, explanation: 'Lam dan Ra dibaca melebur tanpa dengung.' },
  { id: 'tq-23', category: 'Idgham', question: 'Lafadz berikut mengandung hukum...', arabic: 'مَنْ يَعْمَلْ', options: ['Idgham Bighunnah', 'Idzhar', 'Iqlab', 'Qalqalah'], correctIndex: 0, explanation: 'Nun sukun bertemu Ya dilebur disertai dengung 2 harakat.' },
  { id: 'tq-24', category: 'Idgham', question: 'Lafadz berikut mengandung hukum...', arabic: 'مِنْ رَبِّهِمْ', options: ['Idgham Bilaghunnah', 'Idgham Bighunnah', 'Ikhfa', 'Iqlab'], correctIndex: 0, explanation: 'Nun sukun bertemu Ra dilebur tanpa dengung.' },
  { id: 'tq-25', category: 'Idgham', question: 'Mim sukun bertemu Mim berharakat disebut...', options: ['Idgham Mimi', 'Ikhfa Syafawi', 'Idzhar Syafawi', 'Qalqalah'], correctIndex: 0, explanation: 'Idgham Mimi (Mutamatsilain) didengungkan 2 harakat.' },
  { id: 'tq-26', category: 'Idgham', question: 'Berapa lama dengung pada Idgham Bighunnah?', options: ['1 harakat', '2 harakat', '4 harakat', '6 harakat'], correctIndex: 1, explanation: 'Ghunnah selalu ditahan sekitar 2 harakat.' },
  { id: 'tq-27', category: 'Idgham', question: 'Lafadz berikut termasuk hukum...', arabic: 'مِنْ لَدُنْهُ', options: ['Idgham Bilaghunnah', 'Iqlab', 'Idzhar Halqi', 'Ikhfa'], correctIndex: 0, explanation: 'Nun sukun bertemu Lam dibaca Idgham Bilaghunnah.' },
  // Ikhfa (6)
  { id: 'tq-28', category: 'Ikhfa', question: 'Berapa jumlah huruf Ikhfa Haqiqi?', options: ['6 huruf', '4 huruf', '15 huruf', '28 huruf'], correctIndex: 2, explanation: 'Ikhfa Haqiqi memiliki 15 huruf selain Idzhar, Idgham, dan Iqlab.' },
  { id: 'tq-29', category: 'Ikhfa', question: 'Arti kata "Ikhfa" dalam ilmu tajwid adalah...', options: ['Jelas', 'Samar', 'Membalik', 'Memantul'], correctIndex: 1, explanation: 'Ikhfa dibaca samar antara jelas dan melebur disertai dengung.' },
  { id: 'tq-30', category: 'Ikhfa', question: 'Lafadz berikut mengandung hukum...', arabic: 'أَنْفُسَهُمْ', options: ['Ikhfa Haqiqi', 'Idzhar Halqi', 'Iqlab', 'Idgham'], correctIndex: 0, explanation: 'Nun sukun bertemu Fa dibaca samar dan dengung 2 harakat.' },
  { id: 'tq-31', category: 'Ikhfa', question: 'Mim sukun bertemu huruf ب disebut...', options: ['Ikhfa Syafawi', 'Idzhar Syafawi', 'Idgham Mimi', 'Iqlab'], correctIndex: 0, explanation: 'Ikhfa Syafawi dibaca samar di bibir disertai dengung.' },
  { id: 'tq-32', category: 'Ikhfa', question: 'Lafadz berikut termasuk bacaan...', arabic: 'مِنْ قَبْلِ', options: ['Ikhfa Haqiqi (tebal)', 'Idzhar', 'Idgham Bilaghunnah', 'Iqlab'], correctIndex: 0, explanation: 'Nun sukun bertemu huruf Qaf (tebal) membuat dengung ikut tebal.' },
  { id: 'tq-33', category: 'Ikhfa', question: 'Manakah contoh Ikhfa Syafawi?', options: ['تَرْمِيهِمْ بِحِجَارَةٍ', 'لَهُمْ مَغْفِرَةٌ', 'هُمْ فِيهَا', 'مِنْ خَوْفٍ'], correctIndex: 0, explanation: 'Mim sukun bertemu Ba pada تَرْمِيهِمْ بِحِجَارَةٍ.' },
  // Iqlab (4)
  { id: 'tq-34', category: 'Iqlab', question: 'Berapa jumlah huruf Iqlab?', options: ['1 huruf (ب)', '2 huruf', '4 huruf', '6 huruf'], correctIndex: 0, explanation: 'Huruf Iqlab hanya satu, yaitu Ba (ب).' },
  { id: 'tq-35', category: 'Iqlab', question: 'Lafadz berikut mengandung hukum...', arabic: 'مِنْ بَعْدِ', options: ['Iqlab', 'Ikhfa', 'Idzhar', 'Idgham'], correctIndex: 0, explanation: 'Nun sukun bertemu Ba berubah bunyi menjadi Mim disertai dengung.' },
  { id: 'tq-36', category: 'Iqlab', question: 'Contoh tanwin bertemu Ba berikut adalah...', arabic: 'سَمِيعٌ بَصِيرٌ', options: ['Iqlab', 'Idzhar Halqi', 'Qalqalah', 'Mad Wajib'], correctIndex: 0, explanation: 'Tanwin bertemu Ba termasuk hukum Iqlab.' },
  { id: 'tq-37', category: 'Iqlab', question: 'Secara bahasa, "Iqlab" berarti...', options: ['Membalik / mengubah', 'Menjelaskan', 'Menyembunyikan', 'Memanjangkan'], correctIndex: 0, explanation: 'Bunyi nun mati/tanwin dibalik menjadi mim ringan.' },
  // Qalqalah (6)
  { id: 'tq-38', category: 'Qalqalah', question: 'Huruf Qalqalah yang berjumlah 5 adalah...', options: ['ب ج د ط ق', 'ا و ي', 'ل ر', 'م ن'], correctIndex: 0, explanation: 'Disingkat "Baju di Toko" (ب ج د ط ق).' },
  { id: 'tq-39', category: 'Qalqalah', question: 'Qalqalah di tengah kata karena sukun asli disebut...', options: ['Qalqalah Kubra', 'Qalqalah Sughra', 'Mad Thabi’i', 'Ghunnah'], correctIndex: 1, explanation: 'Qalqalah Sughra memantul ringan di tengah kata.' },
  { id: 'tq-40', category: 'Qalqalah', question: 'Qalqalah di akhir kata karena berhenti (waqaf) disebut...', options: ['Qalqalah Sughra', 'Qalqalah Kubra', 'Idgham', 'Iqlab'], correctIndex: 1, explanation: 'Qalqalah Kubra memantul lebih jelas di akhir kalimat.' },
  { id: 'tq-41', category: 'Qalqalah', question: 'Akhiran ayat ini mengandung hukum...', arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ', options: ['Qalqalah Kubra', 'Iqlab', 'Idgham Bighunnah', 'Mad Lazim'], correctIndex: 0, explanation: 'Huruf Dal ketika waqaf dipantulkan kuat.' },
  { id: 'tq-42', category: 'Qalqalah', question: 'Manakah kata yang mengandung Qalqalah Sughra?', options: ['يَدْخُلُ', 'مِنْهُ', 'أَنْفُسَهُمْ', 'إِنَّا'], correctIndex: 0, explanation: 'Huruf Dal sukun di tengah kata يَدْخُلُ.' },
  { id: 'tq-43', category: 'Qalqalah', question: 'Manakah yang BUKAN huruf Qalqalah?', options: ['س', 'ب', 'ط', 'ق'], correctIndex: 0, explanation: 'Sin (س) tidak termasuk 5 huruf Qalqalah.' },
  // Mad (7)
  { id: 'tq-44', category: 'Mad', question: 'Berapa panjang bacaan Mad Thabi’i (Asli)?', options: ['1 harakat', '2 harakat', '4 harakat', '6 harakat'], correctIndex: 1, explanation: 'Mad Thabi’i dibaca panjang tepat 2 harakat.' },
  { id: 'tq-45', category: 'Mad', question: 'Tiga huruf Mad adalah...', options: ['ا و ي', 'ب ج د', 'م ن', 'ل ر'], correctIndex: 0, explanation: 'Alif (setelah fathah), Waw sukun (setelah dhammah), Ya sukun (setelah kasrah).' },
  { id: 'tq-46', category: 'Mad', question: 'Mad bertemu hamzah dalam SATU kata disebut...', options: ['Mad Wajib Muttashil', 'Mad Jaiz Munfashil', 'Mad Thabi’i', 'Mad Iwadh'], correctIndex: 0, explanation: 'Mad Wajib Muttashil dibaca panjang 4–5 harakat.' },
  { id: 'tq-47', category: 'Mad', question: 'Mad bertemu hamzah di LAIN kata disebut...', options: ['Mad Wajib Muttashil', 'Mad Jaiz Munfashil', 'Mad Lazim', 'Mad Lin'], correctIndex: 1, explanation: 'Mad Jaiz Munfashil panjangnya 4–5 harakat (sebagian riwayat 2).' },
  { id: 'tq-48', category: 'Mad', question: 'Berapa panjang bacaan Mad Lazim Mutsaqqal Kalimi?', options: ['2 harakat', '3 harakat', '4 harakat', '6 harakat'], correctIndex: 3, explanation: 'Contohnya وَلَا الضَّالِّينَ dibaca panjang 6 harakat.' },
  { id: 'tq-49', category: 'Mad', question: 'Tanwin fathah di akhir ayat yang dibaca panjang 2 harakat saat waqaf disebut...', options: ['Mad Iwadh', 'Mad Wajib', 'Iqlab', 'Qalqalah'], correctIndex: 0, explanation: 'Contohnya عَلِيمًا dibaca ‘aliimaa.' },
  { id: 'tq-50', category: 'Mad', question: 'Mad yang muncul sebelum huruf akhir yang diwaqafkan disebut...', options: ['Mad Aridh Lissukun', 'Mad Thabi’i', 'Mad Shilah', 'Mad Badal'], correctIndex: 0, explanation: 'Panjang Mad Aridh Lissukun boleh 2, 4, atau 6 harakat.' },
];
