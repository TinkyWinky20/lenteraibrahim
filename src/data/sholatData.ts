export type SholatCategoryId = 'wajib' | 'sunnah-rutin' | 'sunnah-khusus' | 'insidental';
export type SholatPoseKey =
  | 'takbir'
  | 'berdiri'
  | 'rukuk'
  | 'itidal'
  | 'sujud'
  | 'duduk'
  | 'tasyahud-akhir'
  | 'salam'
  | 'jenazah-laki'
  | 'jenazah-perempuan'
  | 'jenazah-salam';

export type NiatPositionKey = 'munfarid' | 'makmum' | 'imam';

export interface SholatCategoryMeta {
  id: SholatCategoryId;
  label: string;
  badgeLabel: string;
  shortDesc: string;
  count: number;
  iconBg: string;
  iconBorder: string;
  accent: string;
}

export const SHOLAT_CATEGORIES: SholatCategoryMeta[] = [
  {
    id: 'wajib',
    label: 'Sholat Wajib',
    badgeLabel: 'WAJIB',
    shortDesc: '5 waktu, Jumat & Jamak Qashar',
    count: 7,
    iconBg: '#E3EFEA',
    iconBorder: '#93C499',
    accent: '#1F6352',
  },
  {
    id: 'sunnah-rutin',
    label: 'Sholat Sunnah Rutin',
    badgeLabel: 'SUNNAH',
    shortDesc: 'Rawatib, Dhuha, Tahajud, Witir & Tahiyatul Masjid',
    count: 5,
    iconBg: '#FEF3C7',
    iconBorder: '#E5CA6A',
    accent: '#B45309',
  },
  {
    id: 'sunnah-khusus',
    label: 'Sholat Sunnah Khusus',
    badgeLabel: 'SUNNAH',
    shortDesc: 'Hajat, Istikharah, Taubat & Tasbih',
    count: 4,
    iconBg: '#D8EEF8',
    iconBorder: '#9ECAE1',
    accent: '#1D4ED8',
  },
  {
    id: 'insidental',
    label: 'Sholat Insidental',
    badgeLabel: 'INSIDENTAL',
    shortDesc: 'Idul Fitri, Idul Adha, Gerhana, Istisqa, Jenazah & Ghaib',
    count: 6,
    iconBg: '#FDE1C4',
    iconBorder: '#E5B486',
    accent: '#9A3412',
  },
];

export interface BasicSholatStep {
  step: number;
  id: string;
  title: string;
  pose: SholatPoseKey;
  arabic: string;
  latin: string;
  translation: string;
  tataCara: string;
  rujukan: string;
}

export const BASIC_SHOLAT_STEPS: BasicSholatStep[] = [
  {
    step: 1,
    id: 'takbiratul-ihram',
    title: 'Takbiratul Ihram',
    pose: 'takbir',
    arabic: 'اللَّهُ أَكْبَرُ',
    latin: 'Allaahu akbar.',
    translation: 'Allah Mahabesar.',
    tataCara:
      'Berdiri tegak menghadap kiblat, pandangan ke tempat sujud. Angkat kedua tangan sejajar bahu atau daun telinga sambil menghadirkan niat di dalam hati dan melafalkan takbir.',
    rujukan: 'HR. Bukhari & Muslim',
  },
  {
    step: 2,
    id: 'doa-iftitah',
    title: 'Doa Iftitah',
    pose: 'berdiri',
    arabic:
      'اللَّهُ أَكْبَرُ كَبِيرًا وَالْحَمْدُ لِلَّهِ كَثِيرًا وَسُبْحَانَ اللَّهِ بُكْرَةً وَأَصِيلًا، إِنِّي وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَاوَاتِ وَالْأَرْضَ حَنِيفًا مُسْلِمًا وَمَا أَنَا مِنَ الْمُشْرِكِينَ',
    latin:
      'Allaahu akbar kabiiran wal-hamdu lillaahi katsiiran wa subhaanallaahi bukratan wa ashiilaa. Innii wajjahtu wajhiya lilladzii fatharas-samaawaati wal-ardha haniifan musliman wa maa anaa minal musyrikiin.',
    translation:
      'Allah Mahabesar dengan sebesar-besarnya, segala puji yang banyak bagi Allah, dan Mahasuci Allah pagi dan petang. Sesungguhnya aku hadapkan wajahku kepada Tuhan pencipta langit dan bumi dengan lurus lagi berserah diri.',
    tataCara:
      'Letakkan telapak tangan kanan di atas punggung tangan kiri di atas dada/pusar. Dibaca lirih (sirr) pada rakaat pertama setelah takbiratul ihram.',
    rujukan: 'HR. Muslim / Kemenag RI',
  },
  {
    step: 3,
    id: 'al-fatihah',
    title: 'Surah Al-Fatihah',
    pose: 'berdiri',
    arabic:
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    latin:
      'Bismillaahir-rahmaanir-rahiim. Al-hamdu lillaahi rabbil ‘aalamiin. Ar-rahmaanir-rahiim. Maaliki yaumid-diin. Iyyaaka na‘budu wa iyyaaka nasta‘iin. Ihdinash-shiraathal mustaqiim. Shiraathal-ladziina an‘amta ‘alaihim ghairil maghdhuubi ‘alaihim wa ladh-dhaalliin. (Aamiin)',
    translation:
      'Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang. Segala puji bagi Allah, Tuhan seluruh alam... (hingga: bukan jalan mereka yang dimurkai dan bukan pula jalan mereka yang sesat).',
    tataCara:
      'Rukun wajib yang dibaca pada setiap rakaat dengan tartil dan memperhatikan makhraj serta tasydidnya. Diakhiri dengan ucapan "Aamiin".',
    rujukan: 'HR. Bukhari & Muslim',
  },
  {
    step: 4,
    id: 'surah-pendek',
    title: 'Surah Pendek',
    pose: 'berdiri',
    arabic:
      'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
    latin:
      'Qul huwallaahu ahad. Allaahush-shamad. Lam yalid wa lam yuulad. Wa lam yakul lahu kufuwan ahad.',
    translation:
      'Katakanlah (Muhammad): Dialah Allah Yang Maha Esa. Allah tempat meminta segala sesuatu. Dia tidak beranak dan tidak pula diperanakkan. Dan tidak ada sesuatu yang setara dengan Dia.',
    tataCara:
      'Sunnah dibaca pada rakaat pertama dan kedua setelah Al-Fatihah. Contoh di atas adalah Surah Al-Ikhlas; boleh membaca surah atau ayat Al-Qur’an lainnya.',
    rujukan: 'HR. Bukhari & Muslim / Kemenag RI',
  },
  {
    step: 5,
    id: 'rukuk',
    title: 'Rukuk',
    pose: 'rukuk',
    arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ',
    latin: 'Subhaana rabbiyal ‘azhiimi wa bihamdih. (3×)',
    translation:
      'Mahasuci Tuhanku Yang Mahaagung dan segala puji bagi-Nya.',
    tataCara:
      'Membungkuk hingga punggung dan kepala rata/lurus (sekitar 90°), kedua telapak tangan memegang lutut dengan jari agak direnggangkan. Lakukan dengan tenang (tuma’ninah).',
    rujukan: 'HR. Abu Dawud & Kemenag RI',
  },
  {
    step: 6,
    id: 'itidal',
    title: "I'tidal",
    pose: 'itidal',
    arabic: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا وَلَكَ الْحَمْدُ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ',
    latin:
      'Sami‘allaahu liman hamidah. Rabbanaa wa lakal hamdu hamdan katsiiran thayyiban mubaarakan fiih.',
    translation:
      'Allah mendengar orang yang memuji-Nya. Ya Tuhan kami, bagi-Mu segala puji dengan pujian yang banyak, baik, dan penuh keberkahan.',
    tataCara:
      'Bangkit dari rukuk hingga berdiri tegak kembali sambil mengangkat kedua tangan seperti takbiratul ihram, lalu tenangkan sejenak (tuma’ninah).',
    rujukan: 'HR. Bukhari & Muslim',
  },
  {
    step: 7,
    id: 'sujud',
    title: 'Sujud',
    pose: 'sujud',
    arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ',
    latin: 'Subhaana rabbiyal a‘laa wa bihamdih. (3×)',
    translation:
      'Mahasuci Tuhanku Yang Mahatinggi dan segala puji bagi-Nya.',
    tataCara:
      'Tempelkan 7 anggota sujud pada tempat sholat: dahi (beserta hidung), kedua telapak tangan, kedua lutut, dan ujung jari kedua kaki menghadap kiblat. Renggangkan siku dari lambung.',
    rujukan: 'HR. Bukhari & Muslim / Kemenag RI',
  },
  {
    step: 8,
    id: 'duduk-dua-sujud',
    title: 'Duduk di Antara Dua Sujud',
    pose: 'duduk',
    arabic:
      'رَبِّ اغْفِرْ لِي وَارْحَمْنِي وَاجْبُرْنِي وَارْفَعْنِي وَارْزُقْنِي وَاهْدِنِي وَعَافِنِي وَاعْفُ عَنِّي',
    latin:
      'Rabbighfir lii warhamnii wajburnii warfa‘nii warzuqnii wahdinii wa ‘aafinii wa‘fu ‘annii.',
    translation:
      'Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupilah kekuranganku, angkatlah derajatku, berilah aku rezeki, tunjukilah aku, sehatkanlah aku, dan maafkanlah aku.',
    tataCara:
      'Duduk iftirasy (menduduki telapak kaki kiri sementara telapak kaki kanan ditegakkan). Letakkan kedua telapak tangan di atas paha dekat lutut.',
    rujukan: 'HR. Tirmidzi & Abu Dawud',
  },
  {
    step: 9,
    id: 'tasyahud-awal',
    title: 'Tasyahud Awal',
    pose: 'duduk',
    arabic:
      'التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    latin:
      'At-tahiyyaatul mubaarakaatush-shalawaatuth-thayyibaatu lillaah. Assalaamu ‘alaika ayyuhan-nabiyyu wa rahmatullaahi wa barakaatuh. Assalaamu ‘alainaa wa ‘alaa ‘ibaadillaahish-shaalihiin. Asyhadu an laa ilaaha illallaah wa asyhadu anna Muhammadar rasuulullaah. Allaahumma shalli ‘alaa Muhammad.',
    translation:
      'Segala penghormatan, keberkahan, shalawat, dan kebaikan adalah milik Allah. Semoga keselamatan, rahmat, dan berkah Allah atasmu wahai Nabi... Aku bersaksi tiada Tuhan selain Allah dan Muhammad adalah utusan Allah.',
    tataCara:
      'Duduk iftirasy pada akhir rakaat kedua sholat 3 atau 4 rakaat. Angkat jari telunjuk tangan kanan saat mengucapkan "illallaah" dan arahkan pandangan ke telunjuk.',
    rujukan: 'HR. Muslim / Kemenag RI',
  },
  {
    step: 10,
    id: 'tasyahud-akhir',
    title: 'Tasyahud Akhir',
    pose: 'tasyahud-akhir',
    arabic:
      'التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
    latin:
      'At-tahiyyaatul mubaarakaatush-shalawaatuth-thayyibaatu lillaah. Assalaamu ‘alaika ayyuhan-nabiyyu wa rahmatullaahi wa barakaatuh. Assalaamu ‘alainaa wa ‘alaa ‘ibaadillaahish-shaalihiin. Asyhadu an laa ilaaha illallaah wa asyhadu anna Muhammadar rasuulullaah.',
    translation:
      'Segala penghormatan, keberkahan, shalawat, dan kebaikan adalah milik Allah. Salam atasmu wahai Nabi, salam atas kami dan hamba-hamba Allah yang shalih. Aku bersaksi tiada Tuhan selain Allah dan Muhammad utusan Allah.',
    tataCara:
      'Duduk tawarruk (kaki kiri dimasukkan di bawah tulang kering kanan, pinggul menyentuh lantai, telapak kaki kanan ditegakkan). Dilanjutkan langsung dengan Shalawat Ibrahimiyah.',
    rujukan: 'HR. Bukhari & Muslim',
  },
  {
    step: 11,
    id: 'shalawat-ibrahimiyah',
    title: 'Shalawat Ibrahimiyah',
    pose: 'tasyahud-akhir',
    arabic:
      'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    latin:
      'Allaahumma shalli ‘alaa Muhammadin wa ‘alaa aali Muhammad, kamaa shallaita ‘alaa Ibraahiima wa ‘alaa aali Ibraahiim. Wa baarik ‘alaa Muhammadin wa ‘alaa aali Muhammad, kamaa baarakta ‘alaa Ibraahiima wa ‘alaa aali Ibraahiim, fil ‘aalamiina innaka hamiidum majiid.',
    translation:
      'Ya Allah, limpahkanlah shalawat atas Nabi Muhammad dan keluarganya sebagaimana Engkau melimpahkannya atas Nabi Ibrahim dan keluarganya. Dan berkahilah Muhammad dan keluarganya sebagaimana Engkau memberkahi Ibrahim dan keluarganya di seluruh alam. Sesungguhnya Engkau Maha Terpuji lagi Maha Mulia.',
    tataCara:
      'Tetap dalam posisi duduk tawarruk setelah menyelesaikan syahadat pada tasyahud akhir sebelum membaca doa perlindungan sebelum salam.',
    rujukan: 'HR. Bukhari & Muslim',
  },
  {
    step: 12,
    id: 'doa-sebelum-salam',
    title: 'Doa Sebelum Salam',
    pose: 'tasyahud-akhir',
    arabic:
      'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ، وَمِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ',
    latin:
      'Allaahumma innii a‘uudzu bika min ‘adzaabi jahannam, wa min ‘adzaabil qabri, wa min fitnatil mahyaa wal-mamaat, wa min syarri fitnatil masiihid-dajjaal.',
    translation:
      'Ya Allah, sesungguhnya aku berlindung kepada-Mu dari siksa neraka Jahanam, dari azab kubur, dari fitnah kehidupan dan kematian, serta dari keburukan fitnah Al-Masih Dajjal.',
    tataCara:
      'Disunnahkan dibaca di akhir tasyahud akhir tepat sebelum menoleh mengucapkan salam. Boleh pula menambahkan doa kebaikan pribadi lainnya.',
    rujukan: 'HR. Muslim',
  },
  {
    step: 13,
    id: 'salam',
    title: 'Salam',
    pose: 'salam',
    arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
    latin: 'Assalaamu ‘alaikum wa rahmatullaah.',
    translation:
      'Semoga keselamatan dan rahmat Allah senantiasa tercurah atas kalian.',
    tataCara:
      'Menolehkan kepala ke kanan hingga terlihat pipi kanan oleh orang di belakang sambil mengucap salam pertama (rukun), lalu menoleh ke kiri mengucapkan salam kedua (sunnah).',
    rujukan: 'HR. Muslim / Kemenag RI',
  },
];

export interface NiatVariant {
  arabic: string;
  latin: string;
  translation: string;
}

export interface SholatDetailItem {
  id: string;
  category: SholatCategoryId;
  categoryLabel: 'WAJIB' | 'SUNNAH' | 'INSIDENTAL';
  name: string;
  rakaatBadge: string;
  rakaatCount: number;
  time: string;
  summary: string;
  allowPositions: NiatPositionKey[];
  niat: Record<NiatPositionKey, NiatVariant>;
  isJenazahFlow?: boolean;
  isGhaib?: boolean;
  specialNotes?: string[];
  extraStepsInfo?: string;
}

function makeStandardNiat(
  arabBase: string,
  latinBase: string,
  meaningBase: string,
  supportsJamaah = true
): Record<NiatPositionKey, NiatVariant> {
  return {
    munfarid: {
      arabic: `${arabBase} لِلَّهِ تَعَالَى`,
      latin: `${latinBase} lillaahi ta‘aalaa.`,
      translation: `${meaningBase} karena Allah Ta‘ala.`,
    },
    makmum: {
      arabic: supportsJamaah ? `${arabBase} مَأْمُومًا لِلَّهِ تَعَالَى` : `${arabBase} لِلَّهِ تَعَالَى`,
      latin: supportsJamaah ? `${latinBase} ma’muuman lillaahi ta‘aalaa.` : `${latinBase} lillaahi ta‘aalaa.`,
      translation: supportsJamaah
        ? `${meaningBase} sebagai makmum karena Allah Ta‘ala.`
        : `${meaningBase} karena Allah Ta‘ala.`,
    },
    imam: {
      arabic: supportsJamaah ? `${arabBase} إِمَامًا لِلَّهِ تَعَالَى` : `${arabBase} لِلَّهِ تَعَالَى`,
      latin: supportsJamaah ? `${latinBase} imaaman lillaahi ta‘aalaa.` : `${latinBase} lillaahi ta‘aalaa.`,
      translation: supportsJamaah
        ? `${meaningBase} sebagai imam karena Allah Ta‘ala.`
        : `${meaningBase} karena Allah Ta‘ala.`,
    },
  };
}

export const ALL_SHOLAT_LIST: SholatDetailItem[] = [
  // ---------- SHOLAT WAJIB (7) ----------
  {
    id: 'subuh',
    category: 'wajib',
    categoryLabel: 'WAJIB',
    name: 'Sholat Subuh',
    rakaatBadge: '2 Rakaat',
    rakaatCount: 2,
    time: 'Terbit fajar shadiq hingga menjelang terbit matahari',
    summary: 'Sholat fardhu pembuka hari. Bacaan Al-Fatihah dan surah dikeraskan (jahr), serta disunnahkan membaca Qunut pada i’tidal rakaat ke-2 menurut Mazhab Syafi’i.',
    allowPositions: ['munfarid', 'makmum', 'imam'],
    niat: makeStandardNiat(
      'أُصَلِّي فَرْضَ الصُّبْحِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً',
      'Ushallii fardhash-shubhi rak‘ataini mustaqbilal qiblati adaa’an',
      'Aku berniat sholat fardhu Subuh dua rakaat menghadap kiblat'
    ),
    specialNotes: ['Rakaat 1 & 2 bacaan dijaharkan (dikeraskan).', 'Disunnahkan membaca doa Qunut setelah i’tidal rakaat ke-2.'],
  },
  {
    id: 'dzuhur',
    category: 'wajib',
    categoryLabel: 'WAJIB',
    name: 'Sholat Dzuhur',
    rakaatBadge: '4 Rakaat',
    rakaatCount: 4,
    time: 'Tergelincir matahari hingga bayangan benda sama panjang',
    summary: 'Sholat fardhu tengah hari sebanyak 4 rakaat dengan seluruh bacaan dipelankan (sirr). Memiliki tasyahud awal pada rakaat ke-2.',
    allowPositions: ['munfarid', 'makmum', 'imam'],
    niat: makeStandardNiat(
      'أُصَلِّي فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً',
      'Ushallii fardhazh-zhuhri arba‘a raka‘aatin mustaqbilal qiblati adaa’an',
      'Aku berniat sholat fardhu Dzuhur empat rakaat menghadap kiblat'
    ),
  },
  {
    id: 'ashar',
    category: 'wajib',
    categoryLabel: 'WAJIB',
    name: 'Sholat Ashar',
    rakaatBadge: '4 Rakaat',
    rakaatCount: 4,
    time: 'Bayangan melebihi panjang benda hingga matahari terbenam',
    summary: 'Sholat pertengahan (ash-shalatul wustha) sebanyak 4 rakaat dengan bacaan sirr yang sangat ditekankan untuk dijaga tepat waktu.',
    allowPositions: ['munfarid', 'makmum', 'imam'],
    niat: makeStandardNiat(
      'أُصَلِّي فَرْضَ الْعَصْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً',
      'Ushallii fardhal ‘ashri arba‘a raka‘aatin mustaqbilal qiblati adaa’an',
      'Aku berniat sholat fardhu Ashar empat rakaat menghadap kiblat'
    ),
  },
  {
    id: 'maghrib',
    category: 'wajib',
    categoryLabel: 'WAJIB',
    name: 'Sholat Maghrib',
    rakaatBadge: '3 Rakaat',
    rakaatCount: 3,
    time: 'Terbenam matahari hingga hilangnya cahaya merah di ufuk barat',
    summary: 'Sholat fardhu 3 rakaat saat senja. Rakaat 1–2 bacaan dijaharkan, rakaat ke-3 dipelankan (sirr).',
    allowPositions: ['munfarid', 'makmum', 'imam'],
    niat: makeStandardNiat(
      'أُصَلِّي فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً',
      'Ushallii fardhal maghribi tsalaatsa raka‘aatin mustaqbilal qiblati adaa’an',
      'Aku berniat sholat fardhu Maghrib tiga rakaat menghadap kiblat'
    ),
  },
  {
    id: 'isya',
    category: 'wajib',
    categoryLabel: 'WAJIB',
    name: 'Sholat Isya',
    rakaatBadge: '4 Rakaat',
    rakaatCount: 4,
    time: 'Hilangnya syafaq merah hingga terbit fajar shadiq',
    summary: 'Sholat fardhu malam hari sebanyak 4 rakaat. Rakaat 1–2 dikeraskan (jahr), sedangkan rakaat 3–4 dipelankan (sirr).',
    allowPositions: ['munfarid', 'makmum', 'imam'],
    niat: makeStandardNiat(
      'أُصَلِّي فَرْضَ الْعِشَاءِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً',
      'Ushallii fardhal ‘isyaa’i arba‘a raka‘aatin mustaqbilal qiblati adaa’an',
      'Aku berniat sholat fardhu Isya empat rakaat menghadap kiblat'
    ),
  },
  {
    id: 'jumat',
    category: 'wajib',
    categoryLabel: 'WAJIB',
    name: 'Sholat Jumat',
    rakaatBadge: '2 Rakaat + 2 Khutbah',
    rakaatCount: 2,
    time: 'Waktu Dzuhur pada hari Jumat secara berjamaah',
    summary: 'Wajib bagi muslim laki-laki mukim sebagai pengganti Sholat Dzuhur di hari Jumat. Didahului dua khutbah yang wajib disimak dengan tenang.',
    allowPositions: ['makmum', 'imam'],
    niat: {
      munfarid: {
        arabic: 'أُصَلِّي فَرْضَ الْجُمُعَةِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ مَأْمُومًا لِلَّهِ تَعَالَى',
        latin: 'Ushallii fardhal jumu‘ati rak‘ataini mustaqbilal qiblati ma’muuman lillaahi ta‘aalaa.',
        translation: 'Aku berniat sholat fardhu Jumat dua rakaat menghadap kiblat sebagai makmum karena Allah Ta‘ala.',
      },
      makmum: {
        arabic: 'أُصَلِّي فَرْضَ الْجُمُعَةِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ مَأْمُومًا لِلَّهِ تَعَالَى',
        latin: 'Ushallii fardhal jumu‘ati rak‘ataini mustaqbilal qiblati ma’muuman lillaahi ta‘aalaa.',
        translation: 'Aku berniat sholat fardhu Jumat dua rakaat menghadap kiblat sebagai makmum karena Allah Ta‘ala.',
      },
      imam: {
        arabic: 'أُصَلِّي فَرْضَ الْجُمُعَةِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ إِمَامًا لِلَّهِ تَعَالَى',
        latin: 'Ushallii fardhal jumu‘ati rak‘ataini mustaqbilal qiblati imaaman lillaahi ta‘aalaa.',
        translation: 'Aku berniat sholat fardhu Jumat dua rakaat menghadap kiblat sebagai imam karena Allah Ta‘ala.',
      },
    },
    specialNotes: ['Tidak sah dikerjakan sendirian (munfarid); wajib berjamaah.', 'Mendengarkan dua khutbah Jumat tanpa berbicara.'],
  },
  {
    id: 'jamak-qashar',
    category: 'wajib',
    categoryLabel: 'WAJIB',
    name: 'Sholat Jamak & Qashar',
    rakaatBadge: 'Safar (2+2 Rakaat)',
    rakaatCount: 2,
    time: 'Saat perjalanan jauh (safar ±82–89 km) sesuai syarat rukhsah',
    summary: 'Keringanan dari Allah bagi musafir untuk menggabungkan Dzuhur–Ashar atau Maghrib–Isya (Jamak) serta meringkas sholat 4 rakaat menjadi 2 rakaat (Qashar).',
    allowPositions: ['munfarid', 'makmum', 'imam'],
    niat: makeStandardNiat(
      'أُصَلِّي فَرْضَ الظُّهْرِ رَكْعَتَيْنِ قَصْرًا مَجْمُوعًا إِلَيْهِ الْعَصْرُ',
      'Ushallii fardhazh-zhuhri rak‘ataini qashran majmuu‘an ilaihil ‘ashru',
      'Aku berniat sholat fardhu Dzuhur dua rakaat secara qashar dan dijamak dengan Ashar'
    ),
    specialNotes: [
      'Jamak Taqdim: dikerjakan di waktu sholat pertama (Dzuhur / Maghrib).',
      'Jamak Ta’khir: dikerjakan di waktu sholat kedua (Ashar / Isya).',
      'Sholat Subuh dan Maghrib tidak boleh diqashar.',
    ],
  },

  // ---------- SHOLAT SUNNAH RUTIN (5) ----------
  {
    id: 'rawatib',
    category: 'sunnah-rutin',
    categoryLabel: 'SUNNAH',
    name: 'Sholat Rawatib',
    rakaatBadge: "Qabliyah & Ba'diyah",
    rakaatCount: 2,
    time: 'Sebelum (Qabliyah) dan sesudah (Ba’diyah) sholat fardhu',
    summary: 'Sholat sunnah pengiring sholat wajib. Yang muakkad berjumlah 12 rakaat: 2 sebelum Subuh, 4 sebelum & 2 sesudah Dzuhur, 2 sesudah Maghrib, serta 2 sesudah Isya.',
    allowPositions: ['munfarid'],
    niat: makeStandardNiat(
      'أُصَلِّي سُنَّةَ قَبْلِيَّةِ / بَعْدِيَّةِ الصَّلَاةِ رَكْعَتَيْنِ',
      'Ushallii sunnata qabliyyati / ba‘diyyatish-shalaati rak‘ataini',
      'Aku berniat sholat sunnah sebelum/sesudah sholat fardhu dua rakaat',
      false
    ),
  },
  {
    id: 'dhuha',
    category: 'sunnah-rutin',
    categoryLabel: 'SUNNAH',
    name: 'Sholat Dhuha',
    rakaatBadge: '2–12 Rakaat',
    rakaatCount: 2,
    time: 'Matahari naik sepenggalah (±15 menit setelah terbit) s/d sebelum Dzuhur',
    summary: 'Sholat sunnah pagi yang menjadi bentuk sedekah bagi seluruh persendian tubuh. Dikerjakan 2 rakaat per salam.',
    allowPositions: ['munfarid'],
    niat: makeStandardNiat(
      'أُصَلِّي سُنَّةَ الضُّحَى رَكْعَتَيْنِ',
      'Ushallii sunnatadh-dhuhaa rak‘ataini',
      'Aku berniat sholat sunnah Dhuha dua rakaat',
      false
    ),
    specialNotes: ['Disunnahkan membaca Surah Asy-Syams pada rakaat 1 dan Adh-Dhuha pada rakaat 2.'],
  },
  {
    id: 'tahajud',
    category: 'sunnah-rutin',
    categoryLabel: 'SUNNAH',
    name: 'Sholat Tahajud',
    rakaatBadge: 'Qiyamul Lail',
    rakaatCount: 2,
    time: 'Malam hari setelah tidur hingga sebelum Subuh (utama sepertiga malam akhir)',
    summary: 'Sholat malam paling utama setelah sholat fardhu. Minimal 2 rakaat tanpa batas maksimal, ditutup dengan Sholat Witir.',
    allowPositions: ['munfarid', 'makmum', 'imam'],
    niat: makeStandardNiat(
      'أُصَلِّي سُنَّةَ التَّهَجُّدِ رَكْعَتَيْنِ',
      'Ushallii sunnatat-tahajjudi rak‘ataini',
      'Aku berniat sholat sunnah Tahajud dua rakaat'
    ),
  },
  {
    id: 'witir',
    category: 'sunnah-rutin',
    categoryLabel: 'SUNNAH',
    name: 'Sholat Witir',
    rakaatBadge: '1–11 Rakaat',
    rakaatCount: 1,
    time: 'Setelah Sholat Isya hingga menjelang terbit fajar Subuh',
    summary: 'Sholat penutup malam dengan jumlah rakaat ganjil (1, 3, 5, hingga 11 rakaat).',
    allowPositions: ['munfarid', 'makmum', 'imam'],
    niat: makeStandardNiat(
      'أُصَلِّي سُنَّةَ الْوِتْرِ رَكْعَةً',
      'Ushallii sunnatal witri rak‘atan',
      'Aku berniat sholat sunnah Witir satu rakaat'
    ),
    specialNotes: ['Jika 3 rakaat, boleh dilakukan 2 rakaat salam + 1 rakaat salam.'],
  },
  {
    id: 'tahiyatul-masjid',
    category: 'sunnah-rutin',
    categoryLabel: 'SUNNAH',
    name: 'Sholat Tahiyatul Masjid',
    rakaatBadge: '2 Rakaat',
    rakaatCount: 2,
    time: 'Saat baru memasuki masjid sebelum duduk',
    summary: 'Bentuk penghormatan kepada rumah Allah ketika memasuki masjid sebelum duduk.',
    allowPositions: ['munfarid'],
    niat: makeStandardNiat(
      'أُصَلِّي سُنَّةَ تَحِيَّةِ الْمَسْجِدِ رَكْعَتَيْنِ',
      'Ushallii sunnata tahiyyatil masjidi rak‘ataini',
      'Aku berniat sholat sunnah Tahiyatul Masjid dua rakaat',
      false
    ),
  },

  // ---------- SHOLAT SUNNAH KHUSUS (4) ----------
  {
    id: 'hajat',
    category: 'sunnah-khusus',
    categoryLabel: 'SUNNAH',
    name: 'Sholat Hajat',
    rakaatBadge: '2 Rakaat',
    rakaatCount: 2,
    time: 'Kapan saja selain waktu terlarang (utama malam hari)',
    summary: 'Sholat sunnah untuk memohon pertolongan Allah agar dikabulkan hajat dunia maupun akhirat yang baik.',
    allowPositions: ['munfarid'],
    niat: makeStandardNiat(
      'أُصَلِّي سُنَّةَ الْحَاجَةِ رَكْعَتَيْنِ',
      'Ushallii sunnatal haajati rak‘ataini',
      'Aku berniat sholat sunnah Hajat dua rakaat',
      false
    ),
  },
  {
    id: 'istikharah',
    category: 'sunnah-khusus',
    categoryLabel: 'SUNNAH',
    name: 'Sholat Istikharah',
    rakaatBadge: '2 Rakaat',
    rakaatCount: 2,
    time: 'Saat menghadapi pilihan penting selain waktu terlarang',
    summary: 'Memohon petunjuk pilihan terbaik kepada Allah disertai doa Istikharah setelah salam.',
    allowPositions: ['munfarid'],
    niat: makeStandardNiat(
      'أُصَلِّي سُنَّةَ الْاِسْتِخَارَةِ رَكْعَتَيْنِ',
      'Ushallii sunnatal istikhaarati rak‘ataini',
      'Aku berniat sholat sunnah Istikharah dua rakaat',
      false
    ),
  },
  {
    id: 'taubat',
    category: 'sunnah-khusus',
    categoryLabel: 'SUNNAH',
    name: 'Sholat Taubat',
    rakaatBadge: '2 Rakaat',
    rakaatCount: 2,
    time: 'Kapan saja saat bertaubat memohon ampunan kepada Allah',
    summary: 'Sholat sunnah sebagai bentuk penyesalan tulus atas dosa, berazam tidak mengulanginya, dan memperbanyak istighfar.',
    allowPositions: ['munfarid'],
    niat: makeStandardNiat(
      'أُصَلِّي سُنَّةَ التَّوْبَةِ رَكْعَتَيْنِ',
      'Ushallii sunnatat-taubati rak‘ataini',
      'Aku berniat sholat sunnah Taubat dua rakaat',
      false
    ),
  },
  {
    id: 'tasbih',
    category: 'sunnah-khusus',
    categoryLabel: 'SUNNAH',
    name: 'Sholat Tasbih',
    rakaatBadge: '4 Rakaat • 300 Tasbih',
    rakaatCount: 4,
    time: 'Kapan saja (dianjurkan minimal sebulan atau setahun sekali)',
    summary: 'Sholat sunnah 4 rakaat dengan total 300 kali bacaan tasbih ("Subhaanallaahi wal-hamdu lillaahi wa laa ilaaha illallaahu wallaahu akbar"), yakni 75 kali per rakaat.',
    allowPositions: ['munfarid', 'makmum', 'imam'],
    niat: makeStandardNiat(
      'أُصَلِّي سُنَّةَ التَّسْبِيحِ أَرْبَعَ رَكَعَاتٍ',
      'Ushallii sunnatat-tasbiihi arba‘a raka‘aatin',
      'Aku berniat sholat sunnah Tasbih empat rakaat'
    ),
    specialNotes: [
      '75 tasbih tiap rakaat: 15× setelah surah, 10× rukuk, 10× i’tidal, 10× sujud 1, 10× duduk antara dua sujud, 10× sujud 2, 10× duduk sebelum berdiri/tasyahud.',
    ],
  },

  // ---------- SHOLAT INSIDENTAL (6) ----------
  {
    id: 'idul-fitri',
    category: 'insidental',
    categoryLabel: 'INSIDENTAL',
    name: 'Sholat Idul Fitri',
    rakaatBadge: '2 Rakaat',
    rakaatCount: 2,
    time: 'Pagi 1 Syawal (setelah matahari terbit sepenggalah s/d sebelum Dzuhur)',
    summary: 'Sholat hari raya umat Islam dengan 7 takbir tambahan pada rakaat pertama dan 5 takbir pada rakaat kedua, disusul khutbah.',
    allowPositions: ['makmum', 'imam', 'munfarid'],
    niat: makeStandardNiat(
      'أُصَلِّي سُنَّةً لِعِيدِ الْفِطْرِ رَكْعَتَيْنِ',
      'Ushallii sunnatan li‘iidil fithri rak‘ataini',
      'Aku berniat sholat sunnah Idul Fitri dua rakaat'
    ),
    specialNotes: ['Rakaat 1: 7 takbir setelah takbiratul ihram.', 'Rakaat 2: 5 takbir setelah takbir intiqal.'],
  },
  {
    id: 'idul-adha',
    category: 'insidental',
    categoryLabel: 'INSIDENTAL',
    name: 'Sholat Idul Adha',
    rakaatBadge: '2 Rakaat',
    rakaatCount: 2,
    time: 'Pagi 10 Dzulhijjah (lebih awal dari Idul Fitri)',
    summary: 'Sholat hari raya kurban dengan 7 takbir tambahan di rakaat pertama dan 5 takbir di rakaat kedua, disusul dua khutbah.',
    allowPositions: ['makmum', 'imam', 'munfarid'],
    niat: makeStandardNiat(
      'أُصَلِّي سُنَّةً لِعِيدِ الْأَضْحَى رَكْعَتَيْنِ',
      'Ushallii sunnatan li‘iidil adh-haa rak‘ataini',
      'Aku berniat sholat sunnah Idul Adha dua rakaat'
    ),
    specialNotes: ['Disunnahkan tidak makan sebelum berangkat hingga selesai sholat.'],
  },
  {
    id: 'gerhana',
    category: 'insidental',
    categoryLabel: 'INSIDENTAL',
    name: 'Sholat Gerhana',
    rakaatBadge: '2 Rakaat (4 Rukuk)',
    rakaatCount: 2,
    time: 'Selama berlangsungnya gerhana matahari (Kusuf) atau bulan (Khusuf)',
    summary: 'Sholat sunnah muakkad berjamaah ketika terjadi gerhana. Setiap rakaat terdiri atas 2 kali berdiri, 2 kali Al-Fatihah, dan 2 kali rukuk.',
    allowPositions: ['makmum', 'imam', 'munfarid'],
    niat: makeStandardNiat(
      'أُصَلِّي سُنَّةً لِكُسُوفِ الشَّمْسِ / لِخُسُوفِ الْقَمَرِ رَكْعَتَيْنِ',
      'Ushallii sunnatan likusuufisy-syamsi / likhusuufil qamari rak‘ataini',
      'Aku berniat sholat sunnah Gerhana matahari/bulan dua rakaat'
    ),
  },
  {
    id: 'istisqa',
    category: 'insidental',
    categoryLabel: 'INSIDENTAL',
    name: 'Sholat Istisqa',
    rakaatBadge: '2 Rakaat',
    rakaatCount: 2,
    time: 'Saat kemarau panjang untuk memohon turunnya hujan berkah',
    summary: 'Dikerjakan berjamaah di lapangan terbuka dengan penuh kerendahan hati, takbir 7× (rakaat 1) dan 5× (rakaat 2), disertai khutbah doa.',
    allowPositions: ['makmum', 'imam'],
    niat: makeStandardNiat(
      'أُصَلِّي سُنَّةَ الْاِسْتِسْقَاءِ رَكْعَتَيْنِ',
      'Ushallii sunnatal istisqaa’i rak‘ataini',
      'Aku berniat sholat sunnah Istisqa dua rakaat'
    ),
  },
  {
    id: 'jenazah',
    category: 'insidental',
    categoryLabel: 'INSIDENTAL',
    name: 'Sholat Jenazah',
    rakaatBadge: '4 Takbir',
    rakaatCount: 1,
    time: 'Saat ada jenazah muslim yang telah dimandikan & dikafani',
    summary: 'Fardhu kifayah dengan 4 kali takbir tanpa rukuk dan sujud. Pilih jenis jenazah di bawah untuk menyesuaikan posisi imam & kata ganti (dhamir).',
    allowPositions: ['makmum', 'imam', 'munfarid'],
    isJenazahFlow: true,
    isGhaib: false,
    niat: makeStandardNiat(
      'أُصَلِّي عَلَى هَٰذَا الْمَيِّتِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ',
      'Ushallii ‘alaa haadzal mayyiti arba‘a takbiiraatin fardhal kifaayati',
      'Aku berniat menyolatkan jenazah ini empat takbir fardhu kifayah'
    ),
  },
  {
    id: 'ghaib',
    category: 'insidental',
    categoryLabel: 'INSIDENTAL',
    name: 'Sholat Ghaib',
    rakaatBadge: '4 Takbir',
    rakaatCount: 1,
    time: 'Untuk jenazah muslim yang berada di tempat jauh',
    summary: 'Tata cara sama seperti Sholat Jenazah (4 takbir tanpa rukuk/sujud) namun jenazah tidak berada di hadapan mushalli.',
    allowPositions: ['makmum', 'imam', 'munfarid'],
    isJenazahFlow: true,
    isGhaib: true,
    niat: makeStandardNiat(
      'أُصَلِّي عَلَى الْمَيِّتِ الْغَائِبِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ',
      'Ushallii ‘alal mayyitil ghaa’ibi arba‘a takbiiraatin fardhal kifaayati',
      'Aku berniat sholat ghaib empat takbir fardhu kifayah'
    ),
  },
];

export interface PracticeStep {
  title: string;
  pose: SholatPoseKey;
  arabic: string;
  latin: string;
  translation: string;
  note: string;
}

export function getJenazahNiatVariant(
  gender: 'laki' | 'perempuan',
  isGhaib: boolean,
  pos: NiatPositionKey
): NiatVariant {
  const isMale = gender === 'laki';
  const posArab = pos === 'makmum' ? 'مَأْمُومًا ' : pos === 'imam' ? 'إِمَامًا ' : '';
  const posLatin = pos === 'makmum' ? 'ma’muuman ' : pos === 'imam' ? 'imaaman ' : '';
  const posId = pos === 'makmum' ? ' sebagai makmum' : pos === 'imam' ? ' sebagai imam' : '';

  if (isGhaib) {
    return {
      arabic: isMale
        ? `أُصَلِّي عَلَى الْمَيِّتِ الْغَائِبِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ ${posArab}لِلَّهِ تَعَالَى`
        : `أُصَلِّي عَلَى الْمَيِّتَةِ الْغَائِبَةِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ ${posArab}لِلَّهِ تَعَالَى`,
      latin: isMale
        ? `Ushallii ‘alal mayyitil ghaa’ibi arba‘a takbiiraatin fardhal kifaayati ${posLatin}lillaahi ta‘aalaa.`
        : `Ushallii ‘alal mayyitatil ghaa’ibati arba‘a takbiiraatin fardhal kifaayati ${posLatin}lillaahi ta‘aalaa.`,
      translation: `Aku berniat sholat ghaib atas jenazah ${isMale ? 'laki-laki' : 'perempuan'} empat takbir fardhu kifayah${posId} karena Allah Ta‘ala.`,
    };
  }
  return {
    arabic: isMale
      ? `أُصَلِّي عَلَى هَٰذَا الْمَيِّتِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ ${posArab}لِلَّهِ تَعَالَى`
      : `أُصَلِّي عَلَى هَٰذِهِ الْمَيِّتَةِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ ${posArab}لِلَّهِ تَعَالَى`,
    latin: isMale
      ? `Ushallii ‘alaa haadzal mayyiti arba‘a takbiiraatin fardhal kifaayati ${posLatin}lillaahi ta‘aalaa.`
      : `Ushallii ‘alaa haadzihil mayyitati arba‘a takbiiraatin fardhal kifaayati ${posLatin}lillaahi ta‘aalaa.`,
    translation: `Aku berniat menyolatkan jenazah ${isMale ? 'laki-laki' : 'perempuan'} ini empat takbir fardhu kifayah${posId} karena Allah Ta‘ala.`,
  };
}

export function buildPrayerPracticeSteps(
  sholat: SholatDetailItem,
  rakaat: number,
  jenazahGender: 'laki' | 'perempuan'
): PracticeStep[] {
  // Special 4-Takbir flow for Jenazah & Ghaib
  if (sholat.isJenazahFlow) {
    const isMale = jenazahGender === 'laki';
    const pose: SholatPoseKey = isMale ? 'jenazah-laki' : 'jenazah-perempuan';
    return [
      {
        title: 'Takbir Pertama — Membaca Al-Fatihah',
        pose,
        arabic: BASIC_SHOLAT_STEPS[2].arabic,
        latin: BASIC_SHOLAT_STEPS[2].latin,
        translation: 'Membaca Surah Al-Fatihah secara lengkap dengan lirih (sirr).',
        note: isMale
          ? 'Posisi imam berdiri sejajar kepala jenazah laki-laki.'
          : 'Posisi imam berdiri sejajar pinggang (tengah badan) jenazah perempuan.',
      },
      {
        title: 'Takbir Kedua — Shalawat Ibrahimiyah',
        pose,
        arabic: BASIC_SHOLAT_STEPS[10].arabic,
        latin: BASIC_SHOLAT_STEPS[10].latin,
        translation: BASIC_SHOLAT_STEPS[10].translation,
        note: 'Mengangkat tangan sejajar bahu saat takbir kedua lalu bersedekap membaca shalawat.',
      },
      {
        title: `Takbir Ketiga — Doa Jenazah (${isMale ? 'Dhamir -hu' : 'Dhamir -haa'})`,
        pose,
        arabic: isMale
          ? 'اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ'
          : 'اللَّهُمَّ اغْفِرْ لَهَا وَارْحَمْهَا وَعَافِهَا وَاعْفُ عَنْهَا',
        latin: isMale
          ? 'Allaahummaghfir lahu warhamhu wa ‘aafihi wa‘fu ‘anhu.'
          : 'Allaahummaghfir lahaa warhamhaa wa ‘aafihaa wa‘fu ‘anhaa.',
        translation: `Ya Allah, ampunilah ${isMale ? 'dia (laki-laki)' : 'dia (perempuan)'}, rahmatilah, sejahterakanlah, dan maafkanlah kesalahannya.`,
        note: `Gunakan akhiran ${isMale ? '-hu (laki-laki)' : '-haa (perempuan)'} secara tepat.`,
      },
      {
        title: `Takbir Keempat — Doa Penutup (${isMale ? 'Dhamir -hu' : 'Dhamir -haa'})`,
        pose,
        arabic: isMale
          ? 'اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهُ وَلَا تَفْتِنَّا بَعْدَهُ وَاغْفِرْ لَنَا وَلَهُ'
          : 'اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهَا وَلَا تَفْتِنَّا بَعْدَهَا وَاغْفِرْ لَنَا وَلَهَا',
        latin: isMale
          ? 'Allaahumma laa tahrimnaa ajrahu wa laa taftinnaa ba‘dahu waghfir lanaa wa lahu.'
          : 'Allaahumma laa tahrimnaa ajrahaa wa laa taftinnaa ba‘dahaa waghfir lanaa wa lahaa.',
        translation: `Ya Allah, janganlah Engkau halangi pahalanya bagi kami, jangan beri kami fitnah sepeninggalnya, serta ampunilah kami dan ${isMale ? 'dia (laki-laki)' : 'dia (perempuan)'}.`,
        note: 'Dilanjutkan dengan salam menoleh ke kanan lalu ke kiri.',
      },
      {
        title: 'Salam Penutup',
        pose: 'jenazah-salam',
        arabic: BASIC_SHOLAT_STEPS[12].arabic,
        latin: BASIC_SHOLAT_STEPS[12].latin,
        translation: BASIC_SHOLAT_STEPS[12].translation,
        note: 'Menoleh ke kanan dan ke kiri mengakhiri sholat.',
      },
    ];
  }

  const total = sholat.rakaatCount;
  const isFirst = rakaat === 1;
  const isLast = rakaat === total;
  const isMiddleTasyahud = total >= 3 && rakaat === 2;
  const steps: PracticeStep[] = [];

  if (isFirst) {
    steps.push({
      title: 'Takbiratul Ihram',
      pose: 'takbir',
      arabic: BASIC_SHOLAT_STEPS[0].arabic,
      latin: BASIC_SHOLAT_STEPS[0].latin,
      translation: BASIC_SHOLAT_STEPS[0].translation,
      note: 'Hadirkan niat di dalam hati bersamaan dengan takbir pertama.',
    });
    if (sholat.id === 'idul-fitri' || sholat.id === 'idul-adha' || sholat.id === 'istisqa') {
      steps.push({
        title: '7 Takbir Tambahan',
        pose: 'takbir',
        arabic: 'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَٰهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ',
        latin: 'Subhaanallaahi wal-hamdu lillaahi wa laa ilaaha illallaahu wallaahu akbar.',
        translation: 'Mahasuci Allah, segala puji bagi Allah, tiada Tuhan selain Allah, Allah Mahabesar.',
        note: 'Dibaca di sela antara masing-masing dari 7 takbir tambahan pada rakaat pertama.',
      });
    }
    steps.push({
      title: 'Doa Iftitah',
      pose: 'berdiri',
      arabic: BASIC_SHOLAT_STEPS[1].arabic,
      latin: BASIC_SHOLAT_STEPS[1].latin,
      translation: BASIC_SHOLAT_STEPS[1].translation,
      note: BASIC_SHOLAT_STEPS[1].tataCara,
    });
  } else if (sholat.id === 'idul-fitri' || sholat.id === 'idul-adha' || sholat.id === 'istisqa') {
    steps.push({
      title: '5 Takbir Tambahan (Rakaat ke-2)',
      pose: 'takbir',
      arabic: 'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَٰهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ',
      latin: 'Subhaanallaahi wal-hamdu lillaahi wa laa ilaaha illallaahu wallaahu akbar.',
      translation: 'Mahasuci Allah, segala puji bagi Allah, tiada Tuhan selain Allah, Allah Mahabesar.',
      note: 'Bertakbir 5 kali di awal rakaat kedua sebelum membaca Surah Al-Fatihah.',
    });
  }

  steps.push({
    title: 'Surah Al-Fatihah',
    pose: 'berdiri',
    arabic: BASIC_SHOLAT_STEPS[2].arabic,
    latin: BASIC_SHOLAT_STEPS[2].latin,
    translation: BASIC_SHOLAT_STEPS[2].translation,
    note:
      rakaat <= 2 && ['subuh', 'maghrib', 'isya', 'jumat', 'idul-fitri', 'idul-adha'].includes(sholat.id)
        ? 'Dibaca dengan suara nyaring (jahr) oleh imam.'
        : 'Rukun wajib pada setiap rakaat.',
  });

  if (rakaat <= 2 || sholat.id === 'tasbih') {
    steps.push({
      title: 'Surah Pendek',
      pose: 'berdiri',
      arabic: BASIC_SHOLAT_STEPS[3].arabic,
      latin: BASIC_SHOLAT_STEPS[3].latin,
      translation: BASIC_SHOLAT_STEPS[3].translation,
      note:
        sholat.id === 'tasbih'
          ? 'Setelah surah pendek, baca tasbih 15× sebelum rukuk.'
          : BASIC_SHOLAT_STEPS[3].tataCara,
    });
  }

  steps.push({
    title: sholat.id === 'gerhana' ? 'Rukuk Pertama' : 'Rukuk',
    pose: 'rukuk',
    arabic: BASIC_SHOLAT_STEPS[4].arabic,
    latin: BASIC_SHOLAT_STEPS[4].latin,
    translation: BASIC_SHOLAT_STEPS[4].translation,
    note:
      sholat.id === 'tasbih'
        ? 'Baca tasbih sholat 3×, lalu tambahkan tasbih 10× sebelum bangkit.'
        : BASIC_SHOLAT_STEPS[4].tataCara,
  });

  steps.push({
    title: "I'tidal",
    pose: 'itidal',
    arabic:
      sholat.id === 'subuh' && rakaat === 2
        ? 'اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ'
        : BASIC_SHOLAT_STEPS[5].arabic,
    latin:
      sholat.id === 'subuh' && rakaat === 2
        ? 'Allaahummahdinii fiiman hadait, wa ‘aafinii fiiman ‘aafait, wa tawallanii fiiman tawallait... (Doa Qunut)'
        : BASIC_SHOLAT_STEPS[5].latin,
    translation:
      sholat.id === 'subuh' && rakaat === 2
        ? 'Ya Allah, berilah aku petunjuk di antara orang yang Engkau beri petunjuk, berilah kesehatan, dan lindungilah aku...'
        : BASIC_SHOLAT_STEPS[5].translation,
    note:
      sholat.id === 'subuh' && rakaat === 2
        ? 'Pada i’tidal rakaat ke-2 Sholat Subuh, disunnahkan mengangkat kedua tangan membaca Doa Qunut.'
        : sholat.id === 'tasbih'
        ? 'Setelah membaca bacaan i’tidal, tambahkan tasbih 10×.'
        : BASIC_SHOLAT_STEPS[5].tataCara,
  });

  if (sholat.id === 'gerhana') {
    steps.push({
      title: 'Berdiri Kedua & Rukuk Kedua',
      pose: 'rukuk',
      arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ',
      latin: 'Membaca Al-Fatihah & surah kedua, lalu rukuk kedua dengan tuma’ninah.',
      translation: 'Mahasuci Tuhanku Yang Mahaagung dan segala puji bagi-Nya.',
      note: 'Khusus Sholat Gerhana: tiap rakaat memiliki 2 kali berdiri dan 2 kali rukuk.',
    });
  }

  steps.push(
    {
      title: 'Sujud Pertama',
      pose: 'sujud',
      arabic: BASIC_SHOLAT_STEPS[6].arabic,
      latin: BASIC_SHOLAT_STEPS[6].latin,
      translation: BASIC_SHOLAT_STEPS[6].translation,
      note: sholat.id === 'tasbih' ? 'Setelah bacaan sujud, tambahkan tasbih 10×.' : BASIC_SHOLAT_STEPS[6].tataCara,
    },
    {
      title: 'Duduk di Antara Dua Sujud',
      pose: 'duduk',
      arabic: BASIC_SHOLAT_STEPS[7].arabic,
      latin: BASIC_SHOLAT_STEPS[7].latin,
      translation: BASIC_SHOLAT_STEPS[7].translation,
      note: sholat.id === 'tasbih' ? 'Setelah doa duduk, tambahkan tasbih 10×.' : BASIC_SHOLAT_STEPS[7].tataCara,
    },
    {
      title: 'Sujud Kedua',
      pose: 'sujud',
      arabic: BASIC_SHOLAT_STEPS[6].arabic,
      latin: BASIC_SHOLAT_STEPS[6].latin,
      translation: BASIC_SHOLAT_STEPS[6].translation,
      note: sholat.id === 'tasbih' ? 'Tambahkan tasbih 10× lalu duduk istirahat singkat dan baca tasbih 10× lagi.' : BASIC_SHOLAT_STEPS[6].tataCara,
    }
  );

  if (isMiddleTasyahud) {
    steps.push({
      title: 'Tasyahud Awal',
      pose: 'duduk',
      arabic: BASIC_SHOLAT_STEPS[8].arabic,
      latin: BASIC_SHOLAT_STEPS[8].latin,
      translation: BASIC_SHOLAT_STEPS[8].translation,
      note: BASIC_SHOLAT_STEPS[8].tataCara,
    });
  }

  if (isLast) {
    steps.push(
      {
        title: 'Tasyahud Akhir & Shalawat',
        pose: 'tasyahud-akhir',
        arabic: BASIC_SHOLAT_STEPS[10].arabic,
        latin: `${BASIC_SHOLAT_STEPS[9].latin} ${BASIC_SHOLAT_STEPS[10].latin}`,
        translation: `${BASIC_SHOLAT_STEPS[9].translation} ${BASIC_SHOLAT_STEPS[10].translation}`,
        note: BASIC_SHOLAT_STEPS[9].tataCara,
      },
      {
        title: 'Doa Sebelum Salam',
        pose: 'tasyahud-akhir',
        arabic: BASIC_SHOLAT_STEPS[11].arabic,
        latin: BASIC_SHOLAT_STEPS[11].latin,
        translation: BASIC_SHOLAT_STEPS[11].translation,
        note: BASIC_SHOLAT_STEPS[11].tataCara,
      },
      {
        title: 'Salam Penutup',
        pose: 'salam',
        arabic: BASIC_SHOLAT_STEPS[12].arabic,
        latin: BASIC_SHOLAT_STEPS[12].latin,
        translation: BASIC_SHOLAT_STEPS[12].translation,
        note: BASIC_SHOLAT_STEPS[12].tataCara,
      }
    );
  }

  return steps;
}
