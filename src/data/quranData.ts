export interface VersePuzzle {
  surahNumber: number;
  surahName: string;
  meaning: string;
  ayahs: {
    ayahNumber: number;
    arabic: string;
    latin: string;
    translation: string;
    tokens: string[]; // Ordered word chunks
  }[];
}

export const SUSUN_KALAM_PUZZLES: VersePuzzle[] = [
  {
    surahNumber: 112,
    surahName: 'Al-Ikhlas',
    meaning: 'Keesaan Allah',
    ayahs: [
      {
        ayahNumber: 1,
        arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
        latin: 'Qul huwallaahu ahad',
        translation: 'Katakanlah (Muhammad), "Dialah Allah, Yang Maha Esa."',
        tokens: ['قُلْ', 'هُوَ', 'اللَّهُ', 'أَحَدٌ'],
      },
      {
        ayahNumber: 2,
        arabic: 'اللَّهُ الصَّمَدُ',
        latin: 'Allaahush-shamad',
        translation: 'Allah tempat meminta segala sesuatu.',
        tokens: ['اللَّهُ', 'الصَّمَدُ'],
      },
      {
        ayahNumber: 3,
        arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ',
        latin: 'Lam yalid wa lam yuulad',
        translation: '(Allah) tidak beranak dan tidak pula diperanakkan.',
        tokens: ['لَمْ', 'يَلِدْ', 'وَلَمْ', 'يُولَدْ'],
      },
      {
        ayahNumber: 4,
        arabic: 'وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
        latin: 'Wa lam yakun lahuu kufuwan ahad',
        translation: 'Dan tidak ada sesuatu yang setara dengan Dia.',
        tokens: ['وَلَمْ', 'يَكُنْ', 'لَهُ', 'كُفُوًا', 'أَحَدٌ'],
      },
    ],
  },
  {
    surahNumber: 103,
    surahName: "Al-'Asr",
    meaning: 'Masa',
    ayahs: [
      {
        ayahNumber: 1,
        arabic: 'وَالْعَصْرِ',
        latin: "Wal-'ashr",
        translation: 'Demi masa.',
        tokens: ['وَالْعَصْرِ'],
      },
      {
        ayahNumber: 2,
        arabic: 'إِنَّ الْإِنْسَانَ لَفِي خُسْرٍ',
        latin: 'Innal insaana lafii khusr',
        translation: 'Sungguh, manusia berada dalam kerugian.',
        tokens: ['إِنَّ', 'الْإِنْسَانَ', 'لَفِي', 'خُسْرٍ'],
      },
      {
        ayahNumber: 3,
        arabic: 'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ',
        latin: "Illalladziina aamanuu wa 'amilush-shaalihaat",
        translation: 'Kecuali orang-orang yang beriman dan mengerjakan kebajikan.',
        tokens: ['إِلَّا', 'الَّذِينَ', 'آمَنُوا', 'وَعَمِلُوا', 'الصَّالِحَاتِ'],
      },
    ],
  },
  {
    surahNumber: 108,
    surahName: 'Al-Kausar',
    meaning: 'Nikmat Berlimpah',
    ayahs: [
      {
        ayahNumber: 1,
        arabic: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ',
        latin: "Innaa a'thainaakal kautsar",
        translation: 'Sungguh, Kami telah memberimu nikmat yang banyak.',
        tokens: ['إِنَّا', 'أَعْطَيْنَاكَ', 'الْكَوْثَرَ'],
      },
      {
        ayahNumber: 2,
        arabic: 'فَصَلِّ لِرَبِّكَ وَانْحَرْ',
        latin: 'Fashalli lirabbika wanhar',
        translation: 'Maka laksanakanlah sholat karena Tuhanmu, dan berkurbanlah.',
        tokens: ['فَصَلِّ', 'لِرَبِّكَ', 'وَانْحَرْ'],
      },
      {
        ayahNumber: 3,
        arabic: 'إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ',
        latin: 'Inna syaani-aka huwal abtar',
        translation: 'Sungguh, orang-orang yang membencimu dialah yang terputus.',
        tokens: ['إِنَّ', 'شَانِئَكَ', 'هُوَ', 'الْأَبْتَرُ'],
      },
    ],
  },
  {
    surahNumber: 110,
    surahName: 'An-Nasr',
    meaning: 'Pertolongan',
    ayahs: [
      {
        ayahNumber: 1,
        arabic: 'إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ',
        latin: 'Idzaa jaa-a nashrullaahi wal-fath',
        translation: 'Apabila telah datang pertolongan Allah dan kemenangan.',
        tokens: ['إِذَا', 'جَاءَ', 'نَصْرُ', 'اللَّهِ', 'وَالْفَتْحُ'],
      },
      {
        ayahNumber: 2,
        arabic: 'وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا',
        latin: 'Wa ra-aitan-naasa yadkhuluuna fii diinillaahi afwaajaa',
        translation: 'Dan engkau melihat manusia berbondong-bondong masuk agama Allah.',
        tokens: ['وَرَأَيْتَ', 'النَّاسَ', 'يَدْخُلُونَ', 'فِي دِينِ اللَّهِ', 'أَفْوَاجًا'],
      },
      {
        ayahNumber: 3,
        arabic: 'فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ',
        latin: 'Fasabbih bihamdi rabbika wastaghfirh',
        translation: 'Maka bertasbihlah dengan memuji Tuhanmu dan mohonlah ampunan kepada-Nya.',
        tokens: ['فَسَبِّحْ', 'بِحَمْدِ', 'رَبِّكَ', 'وَاسْتَغْفِرْهُ'],
      },
    ],
  },
  {
    surahNumber: 113,
    surahName: 'Al-Falaq',
    meaning: 'Waktu Subuh',
    ayahs: [
      {
        ayahNumber: 1,
        arabic: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ',
        latin: "Qul a'uudzu birabbil falaq",
        translation: 'Katakanlah, "Aku berlindung kepada Tuhan yang menguasai subuh."',
        tokens: ['قُلْ', 'أَعُوذُ', 'بِرَبِّ', 'الْفَلَقِ'],
      },
      {
        ayahNumber: 2,
        arabic: 'مِنْ شَرِّ مَا خَلَقَ',
        latin: 'Min syarri maa khalaq',
        translation: 'Dari kejahatan makhluk yang Dia ciptakan.',
        tokens: ['مِنْ', 'شَرِّ', 'مَا', 'خَلَقَ'],
      },
      {
        ayahNumber: 3,
        arabic: 'وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ',
        latin: 'Wa min syarri ghaasiqin idzaa waqab',
        translation: 'Dan dari kejahatan malam apabila telah gelap gulita.',
        tokens: ['وَمِنْ', 'شَرِّ', 'غَاسِقٍ', 'إِذَا وَقَبَ'],
      },
    ],
  },
  {
    surahNumber: 114,
    surahName: 'An-Nas',
    meaning: 'Manusia',
    ayahs: [
      {
        ayahNumber: 1,
        arabic: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
        latin: "Qul a'uudzu birabbin-naas",
        translation: 'Katakanlah, "Aku berlindung kepada Tuhannya manusia."',
        tokens: ['قُلْ', 'أَعُوذُ', 'بِرَبِّ', 'النَّاسِ'],
      },
      {
        ayahNumber: 2,
        arabic: 'مَلِكِ النَّاسِ',
        latin: 'Malikin-naas',
        translation: 'Raja manusia.',
        tokens: ['مَلِكِ', 'النَّاسِ'],
      },
      {
        ayahNumber: 3,
        arabic: 'إِلَٰهِ النَّاسِ',
        latin: 'Ilaahin-naas',
        translation: 'Sembahan manusia.',
        tokens: ['إِلَٰهِ', 'النَّاسِ'],
      },
    ],
  },
  {
    surahNumber: 94,
    surahName: 'Al-Insyirah',
    meaning: 'Melapangkan',
    ayahs: [
      {
        ayahNumber: 1,
        arabic: 'أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ',
        latin: 'Alam nasyrah laka shadrak',
        translation: 'Bukankah Kami telah melapangkan dadamu?',
        tokens: ['أَلَمْ', 'نَشْرَحْ', 'لَكَ', 'صَدْرَكَ'],
      },
      {
        ayahNumber: 5,
        arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
        latin: "Fa-inna ma'al 'usri yusraa",
        translation: 'Maka sesungguhnya bersama kesulitan ada kemudahan.',
        tokens: ['فَإِنَّ', 'مَعَ', 'الْعُسْرِ', 'يُسْرًا'],
      },
      {
        ayahNumber: 6,
        arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
        latin: "Inna ma'al 'usri yusraa",
        translation: 'Sesungguhnya bersama kesulitan ada kemudahan.',
        tokens: ['إِنَّ', 'مَعَ', 'الْعُسْرِ', 'يُسْرًا'],
      },
    ],
  },
];

export interface FallbackAyah {
  numberInSurah: number;
  arabic: string;
  translation: string;
}

export const OFFLINE_QURAN_SURAHS: Record<number, FallbackAyah[]> = {
  1: [
    { numberInSurah: 1, arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', translation: 'Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.' },
    { numberInSurah: 2, arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', translation: 'Segala puji bagi Allah, Tuhan seluruh alam.' },
    { numberInSurah: 3, arabic: 'الرَّحْمَٰنِ الرَّحِيمِ', translation: 'Yang Maha Pengasih, Maha Penyayang.' },
    { numberInSurah: 4, arabic: 'مَالِكِ يَوْمِ الدِّينِ', translation: 'Pemilik hari pembalasan.' },
    { numberInSurah: 5, arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', translation: 'Hanya kepada Engkaulah kami menyembah dan hanya kepada Engkaulah kami mohon pertolongan.' },
    { numberInSurah: 6, arabic: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', translation: 'Tunjukilah kami jalan yang lurus.' },
    { numberInSurah: 7, arabic: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', translation: '(Yaitu) jalan orang-orang yang telah Engkau beri nikmat kepadanya; bukan (jalan) mereka yang dimurkai, dan bukan (pula jalan) mereka yang sesat.' },
  ],
  112: [
    { numberInSurah: 1, arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ', translation: 'Katakanlah (Muhammad), "Dialah Allah, Yang Maha Esa."' },
    { numberInSurah: 2, arabic: 'اللَّهُ الصَّمَدُ', translation: 'Allah tempat meminta segala sesuatu.' },
    { numberInSurah: 3, arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', translation: '(Allah) tidak beranak dan tidak pula diperanakkan.' },
    { numberInSurah: 4, arabic: 'وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ', translation: 'Dan tidak ada sesuatu yang setara dengan Dia.' },
  ],
  113: [
    { numberInSurah: 1, arabic: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', translation: 'Katakanlah, "Aku berlindung kepada Tuhan yang menguasai subuh."' },
    { numberInSurah: 2, arabic: 'مِنْ شَرِّ مَا خَلَقَ', translation: 'Dari kejahatan makhluk yang Dia ciptakan.' },
    { numberInSurah: 3, arabic: 'وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ', translation: 'Dan dari kejahatan malam apabila telah gelap gulita.' },
    { numberInSurah: 4, arabic: 'وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', translation: 'Dan dari kejahatan (perempuan-perempuan) penyihir yang meniup pada buhul-buhul (talinya).' },
    { numberInSurah: 5, arabic: 'وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ', translation: 'Dan dari kejahatan orang yang dengki apabila dia dengki.' },
  ],
  114: [
    { numberInSurah: 1, arabic: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', translation: 'Katakanlah, "Aku berlindung kepada Tuhannya manusia."' },
    { numberInSurah: 2, arabic: 'مَلِكِ النَّاسِ', translation: 'Raja manusia.' },
    { numberInSurah: 3, arabic: 'إِلَٰهِ النَّاسِ', translation: 'Sembahan manusia.' },
    { numberInSurah: 4, arabic: 'مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', translation: 'Dari kejahatan (bisikan) setan yang bersembunyi.' },
    { numberInSurah: 5, arabic: 'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', translation: 'Yang membisikkan (kejahatan) ke dalam dada manusia.' },
    { numberInSurah: 6, arabic: 'مِنَ الْجِنَّةِ وَالنَّاسِ', translation: 'Dari (golongan) jin dan manusia.' },
  ],
  103: [
    { numberInSurah: 1, arabic: 'وَالْعَصْرِ', translation: 'Demi masa.' },
    { numberInSurah: 2, arabic: 'إِنَّ الْإِنْسَانَ لَفِي خُسْرٍ', translation: 'Sungguh, manusia berada dalam kerugian.' },
    { numberInSurah: 3, arabic: 'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ', translation: 'Kecuali orang-orang yang beriman dan mengerjakan kebajikan serta saling menasihati untuk kebenaran dan saling menasihati untuk kesabaran.' },
  ],
};
