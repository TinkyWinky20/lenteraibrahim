export interface DailyVerse {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  arabic: string;
  latin: string;
  translation: string;
  reflection: string;
}

export const DAILY_VERSES: DailyVerse[] = [
  {
    surahNumber: 94,
    surahName: 'Al-Insyirah',
    ayahNumber: 6,
    arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    latin: "Inna ma'al 'usri yusraa",
    translation: 'Sesungguhnya bersama kesulitan ada kemudahan.',
    reflection: 'Setiap ujian datang beriringan dengan jalan keluar dari Allah.',
  },
  {
    surahNumber: 2,
    surahName: 'Al-Baqarah',
    ayahNumber: 286,
    arabic: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    latin: "Laa yukallifullaahu nafsan illaa wus'ahaa",
    translation: 'Allah tidak membebani seseorang melainkan sesuai dengan kesanggupannya.',
    reflection: 'Percayalah, langkah kecil hari ini sudah dicatat kebaikannya.',
  },
  {
    surahNumber: 13,
    surahName: "Ar-Ra'd",
    ayahNumber: 28,
    arabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    latin: 'Alaa bidzikrillaahi tathma-innul quluub',
    translation: 'Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.',
    reflection: 'Luangkan sejenak untuk dzikir di tengah kesibukan hari ini.',
  },
  {
    surahNumber: 14,
    surahName: 'Ibrahim',
    ayahNumber: 7,
    arabic: 'لَئِنْ شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    latin: "La-in syakartum la-aziidannakum",
    translation: 'Sesungguhnya jika kamu bersyukur, niscaya Aku akan menambah (nikmat) kepadamu.',
    reflection: 'Syukuri tiga nikmat sederhana yang kamu rasakan pagi ini.',
  },
  {
    surahNumber: 65,
    surahName: 'At-Talaq',
    ayahNumber: 3,
    arabic: 'وَمَنْ يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    latin: 'Wa may yatawakkal ‘alallaahi fahuwa hasbuh',
    translation: 'Barang siapa bertawakal kepada Allah, niscaya Allah akan mencukupkan (keperluan)nya.',
    reflection: 'Ikhtiar maksimal lalu serahkan hasilnya dengan hati lapang.',
  },
  {
    surahNumber: 93,
    surahName: 'Ad-Duha',
    ayahNumber: 5,
    arabic: 'وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ',
    latin: "Wa lasaufa yu'thiika rabbuka fatardhaa",
    translation: 'Dan sungguh, kelak Tuhanmu pasti memberikan karunia-Nya kepadamu, sehingga engkau menjadi puas.',
    reflection: 'Tetaplah berdoa; waktu Allah selalu yang paling tepat.',
  },
  {
    surahNumber: 2,
    surahName: 'Al-Baqarah',
    ayahNumber: 152,
    arabic: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    latin: 'Fadzkuruunii adzkurkum wasykuruu lii wa laa takfuruun',
    translation: 'Maka ingatlah kepada-Ku, Aku pun akan ingat kepadamu. Bersyukurlah kepada-Ku, dan janganlah kamu ingkar.',
    reflection: 'Kemuliaan terbesar seorang hamba adalah disebut oleh Rabb-nya.',
  },
];

export interface HijriMonthPrayer {
  monthNumber: number;
  monthName: string;
  arabic: string;
  latin: string;
  translation: string;
  virtue: string;
}

export const HIJRI_MONTH_PRAYERS: HijriMonthPrayer[] = [
  { monthNumber: 1, monthName: 'Muharram', arabic: 'اللَّهُمَّ اجْعَلْهُ عَامَ خَيْرٍ وَبَرَكَةٍ وَأَمَانٍ', latin: "Allaahummaj'alhu 'aama khairin wa barakatin wa amaan", translation: 'Ya Allah, jadikanlah tahun ini tahun kebaikan, keberkahan, dan keamanan.', virtue: 'Bulan haram yang dimuliakan, dianjurkan puasa Asyura (10 Muharram).' },
  { monthNumber: 2, monthName: 'Safar', arabic: 'اللَّهُمَّ بَارِكْ لَنَا فِي صَفَرٍ وَاخْتِمْهُ لَنَا بِخَيْرٍ', latin: 'Allaahumma baarik lanaa fii safarin wakhtimhu lanaa bikhair', translation: 'Ya Allah, berkahilah kami di bulan Safar dan tutupilah dengan kebaikan.', virtue: 'Meneguhkan tawakal dan menjauhi kepercayaan khurafat.' },
  { monthNumber: 3, monthName: 'Rabiul Awal', arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', latin: 'Allaahumma shalli wa sallim ‘alaa nabiyyinaa Muhammad', translation: 'Ya Allah, limpahkanlah shalawat dan salam atas Nabi kami Muhammad.', virtue: 'Bulan kelahiran Rasulullah ﷺ, perbanyak shalawat & meneladani akhlaknya.' },
  { monthNumber: 4, monthName: 'Rabiul Akhir', arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً', latin: 'Rabbanaa aatinaa fid-dunyaa hasanatan wa fil-aakhirati hasanah', translation: 'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat.', virtue: 'Waktu terbaik menjaga konsistensi amal harian & ilmu.' },
  { monthNumber: 5, monthName: 'Jumadil Awal', arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا', latin: "Allaahumma innii as-aluka 'ilman naafi'an wa rizqan thayyiban", translation: 'Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat dan rezeki yang baik.', virtue: 'Momentum memperkuat niat belajar & amal jariyah.' },
  { monthNumber: 6, monthName: 'Jumadil Akhir', arabic: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ', latin: 'Yaa muqallibal quluub tsabbit qalbii ‘alaa diinik', translation: 'Wahai Dzat yang membolak-balikkan hati, teguhkan hatiku di atas agama-Mu.', virtue: 'Menjaga keistiqomahan hati menjelang bulan-bulan mulia.' },
  { monthNumber: 7, monthName: 'Rajab', arabic: 'اللَّهُمَّ بَارِكْ لَنَا فِي رَجَبَ وَشَعْبَانَ وَبَلِّغْنَا رَمَضَانَ', latin: 'Allaahumma baarik lanaa fii rajaba wa sya’baana wa ballighnaa ramadhaan', translation: 'Ya Allah, berkahilah kami di bulan Rajab dan Sya\'ban serta sampaikanlah kami ke Ramadhan.', virtue: 'Bulan persiapan ruhani menuju Ramadhan.' },
  { monthNumber: 8, monthName: "Sya'ban", arabic: 'اللَّهُمَّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا', latin: 'Allaahummaghfir lii wa liwaalidayya warhamhumaa kamaa rabbayaanii shaghiiraa', translation: 'Ya Allah, ampunilah aku dan kedua orang tuaku, sayangilah mereka sebagaimana mereka merawatku sejak kecil.', virtue: 'Bulan diangkatnya amal, perbanyak puasa sunnah & doa.' },
  { monthNumber: 9, monthName: 'Ramadhan', arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي', latin: "Allaahumma innaka 'afuwwun tuhibbul 'afwa fa'fu 'annii", translation: 'Ya Allah, sesungguhnya Engkau Maha Pemaaf dan menyukai pemaafan, maka maafkanlah aku.', virtue: 'Bulan turunnya Al-Qur\'an, pahala amal dilipatgandakan.' },
  { monthNumber: 10, monthName: 'Syawal', arabic: 'تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ صَالِحَ الْأَعْمَالِ', latin: "Taqabbalallaahu minnaa wa minkum shaalihal a'maal", translation: 'Semoga Allah menerima amal-amal shalih dari kami dan dari kalian.', virtue: 'Dianjurkan menyempurnakan dengan puasa enam hari Syawal.' },
  { monthNumber: 11, monthName: 'Dzulqaidah', arabic: 'اللَّهُمَّ يَسِّرْ أُمُورَنَا وَارْزُقْنَا حَجًّا مَبْرُورًا', latin: 'Allaahumma yassir umuuranaa warzuqnaa hajjan mabruuraa', translation: 'Ya Allah, mudahkanlah urusan kami dan karuniakanlah haji yang mabrur.', virtue: 'Termasuk empat bulan haram yang penuh keberkahan.' },
  { monthNumber: 12, monthName: 'Dzulhijjah', arabic: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَهَ إِلَّا اللَّهُ', latin: 'Allaahu akbar Allaahu akbar laa ilaaha illallaah', translation: 'Allah Mahabesar, Allah Mahabesar, tiada Tuhan selain Allah.', virtue: '10 hari pertama Dzulhijjah adalah hari-hari paling dicintai Allah untuk beramal.' },
];

export function getDailyVerse(date = new Date()): DailyVerse {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  return DAILY_VERSES[Math.abs(dayOfYear) % DAILY_VERSES.length];
}
