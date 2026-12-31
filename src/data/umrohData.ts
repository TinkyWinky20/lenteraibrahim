export type UmrohSubPage =
  | 'hub'
  | 'counter'
  | 'manasik'
  | 'doa'
  | 'checklist'
  | 'ziarah'
  | 'darurat';

export interface UmrohSubMenuCard {
  id: Exclude<UmrohSubPage, 'hub'>;
  title: string;
  subtitle: string;
  iconSrc: string;
  iconBg: string;
  iconBorder: string;
}

export const UMROH_ICON_PATHS = {
  counter: '/assets/aistudio/image_d6b0729c.webp',
  manasik: '/assets/aistudio/image_f2d8c382.webp',
  doa: '/assets/aistudio/image_05fd6ba4.webp',
  checklist: '/assets/aistudio/image_0bad8cde.webp',
  ziarah: '/assets/aistudio/image_b0d7acb6.webp',
  darurat: '/assets/aistudio/image_b3d9a6af.webp',
} as const;

export const UMROH_SUBMENU_CARDS: UmrohSubMenuCard[] = [
  {
    id: 'counter',
    title: "Counter Thawaf & Sa'i",
    subtitle: 'Putaran 1–7 + Doa',
    iconSrc: UMROH_ICON_PATHS.counter,
    iconBg: '#D8EEF8',
    iconBorder: '#9ECAE1',
  },
  {
    id: 'manasik',
    title: 'Manasik Lengkap',
    subtitle: '6 Langkah Berurutan',
    iconSrc: UMROH_ICON_PATHS.manasik,
    iconBg: '#FEF0B8',
    iconBorder: '#E5CA6A',
  },
  {
    id: 'doa',
    title: 'Doa Umroh & Ziarah',
    subtitle: 'Makkah & Madinah',
    iconSrc: UMROH_ICON_PATHS.doa,
    iconBg: '#FDE1C4',
    iconBorder: '#E5B486',
  },
  {
    id: 'checklist',
    title: 'Checklist Persiapan',
    subtitle: 'Larangan Ihram',
    iconSrc: UMROH_ICON_PATHS.checklist,
    iconBg: '#CBE5CE',
    iconBorder: '#93C499',
  },
  {
    id: 'ziarah',
    title: 'Ziarah Makkah & Madinah',
    subtitle: 'Tempat Penting & Adab',
    iconSrc: UMROH_ICON_PATHS.ziarah,
    iconBg: '#C7EAE1',
    iconBorder: '#8CCCB9',
  },
  {
    id: 'darurat',
    title: 'Darurat & Bahasa Arab',
    subtitle: 'Kamus Harian & Kontak KJRI',
    iconSrc: UMROH_ICON_PATHS.darurat,
    iconBg: '#F8CEB2',
    iconBorder: '#E2A47F',
  },
];

export interface ManasikStepItem {
  step: number;
  id: string;
  shortTitle: string;
  title: string;
  summary: string;
  ketentuan: string[];
  readingTitle: string;
  arabic: string;
  latin: string;
  translation: string;
  iconBg: string;
  iconBorder: string;
}

export const UMROH_MANASIK_STEPS: ManasikStepItem[] = [
  {
    step: 1,
    id: 'miqat',
    shortTitle: 'Miqat & Niat Ihram',
    title: 'Miqat & Niat Ihram',
    summary:
      'Memulai ibadah umroh dengan bersuci (mandi sunnah), mengenakan pakaian ihram sesuai syariat, dan melafalkan niat umroh di batas miqat yang ditentukan.',
    ketentuan: [
      'Mandi sunnah ihram, memotong kuku, dan merapikan rambut/kumis sebelum berniat.',
      'Pria mengenakan dua lembar kain ihram putih tanpa jahitan (izar & rida) serta alas kaki yang menampakkan punggung kaki dan jari.',
      'Wanita mengenakan pakaian muslimah longgar menutup aurat (tanpa cadar/niqab dan tanpa sarung tangan saat berihram).',
      'Sholat sunnah ihram 2 rakaat bila tidak bertepatan dengan waktu terlarang, lalu berniat umroh tepat di miqat (Bir Ali, Yalamlam, Qarnul Manazil, atau di atas pesawat sebelum garis miqat).',
      'Sejak niat ihram diucapkan, seluruh larangan ihram langsung berlaku hingga selesai tahallul.',
    ],
    readingTitle: 'Niat Ihram Umroh',
    arabic: 'لَبَّيْكَ اللَّهُمَّ عُمْرَةً',
    latin: 'Labbaikallaahumma ‘umratan.',
    translation: 'Aku penuhi panggilan-Mu ya Allah untuk melaksanakan ibadah umroh.',
    iconBg: '#FEF3C7',
    iconBorder: '#E5CA6A',
  },
  {
    step: 2,
    id: 'talbiyah',
    shortTitle: 'Bacaan Talbiyah',
    title: 'Bacaan Talbiyah',
    summary:
      'Memperbanyak lantunan talbiyah sepanjang perjalanan dari miqat menuju Masjidil Haram sebagai bentuk pengagungan dan kesiapan memenuhi panggilan Allah.',
    ketentuan: [
      'Disunnahkan membaca talbiyah berulang kali sepanjang perjalanan menuju Makkah hingga hendak memulai thawaf.',
      'Jamaah pria melantunkannya dengan suara agak nyaring; jamaah wanita membacanya cukup terdengar oleh diri sendiri.',
      'Lanjutkan bacaan talbiyah dengan shalawat kepada Nabi Muhammad ﷺ dan doa memohon ridha Allah serta perlindungan dari api neraka.',
      'Bacaan talbiyah dihentikan saat tiba di Hajar Aswad untuk memulai putaran pertama thawaf.',
    ],
    readingTitle: 'Bacaan Talbiyah Lengkap',
    arabic:
      'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
    latin:
      'Labbaikallaahumma labbaik, labbaika laa syariika laka labbaik. Innal hamda wan-ni‘mata laka wal-mulk, laa syariika lak.',
    translation:
      'Aku penuhi panggilan-Mu ya Allah, aku penuhi panggilan-Mu. Tiada sekutu bagi-Mu, aku penuhi panggilan-Mu. Sesungguhnya segala puji, nikmat, dan kerajaan hanya milik-Mu. Tiada sekutu bagi-Mu.',
    iconBg: '#E3EFEA',
    iconBorder: '#93C499',
  },
  {
    step: 3,
    id: 'thawaf',
    shortTitle: 'Thawaf 7 Putaran',
    title: 'Thawaf 7 Putaran',
    summary:
      'Mengelilingi Ka’bah sebanyak 7 putaran berlawanan arah jarum jam (posisi Ka’bah di sebelah kiri) dengan dimulai dan diakhiri sejajar Hajar Aswad.',
    ketentuan: [
      'Wajib dalam keadaan suci dari hadats kecil dan besar (berwudhu) serta menutup aurat.',
      'Bagi pria, disunnahkan melakukan idhthiba’ (membuka bahu kanan) selama thawaf umroh dan raml (berjalan cepat/lari-lari kecil) pada 3 putaran pertama bila memungkinkan.',
      'Mulai dari garis sejajar Hajar Aswad sambil menghadap/memberi isyarat tangan kanan ke arah Hajar Aswad lalu mengucapkan "Bismillaahi wallaahu akbar".',
      'Hijr Ismail termasuk bagian dari Ka’bah, sehingga thawaf wajib dilakukan di luar dinding Hijr Ismail.',
      'Di antara Rukun Yamani dan Hajar Aswad sangat dianjurkan memperbanyak doa Sapu Jagat (Rabbanaa aatinaa fid-dunyaa hasanah...).',
    ],
    readingTitle: 'Doa di Antara Rukun Yamani & Hajar Aswad',
    arabic:
      'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    latin:
      'Rabbanaa aatinaa fid-dunyaa hasanatan wa fil-aakhirati hasanatan wa qinaa ‘adzaaban-naar.',
    translation:
      'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, serta lindungilah kami dari siksa neraka.',
    iconBg: '#D8EEF8',
    iconBorder: '#9ECAE1',
  },
  {
    step: 4,
    id: 'maqam',
    shortTitle: 'Maqam Ibrahim & Zamzam',
    title: 'Sholat di Maqam Ibrahim & Minum Air Zamzam',
    summary:
      'Setelah menuntaskan 7 putaran thawaf, pria menutup kembali bahu kanannya, lalu menunaikan sholat sunnah thawaf 2 rakaat dan meminum air Zamzam disertai doa.',
    ketentuan: [
      'Bagi pria, rapikan kembali kain ihram untuk menutup kedua bahu sebelum melaksanakan sholat.',
      'Sholat sunnah thawaf 2 rakaat dilaksanakan di belakang Maqam Ibrahim. Jika area sangat padat, sah dilakukan di bagian mana pun di dalam Masjidil Haram.',
      'Disunnahkan membaca Surah Al-Kafirun pada rakaat pertama dan Surah Al-Ikhlas pada rakaat kedua setelah Al-Fatihah.',
      'Menuju keran air Zamzam, bacalah Basmalah, minum dengan tenang (disunnahkan tiga kali tegukan sambil menghadap Ka’bah), dan panjatkan doa kebaikan.',
    ],
    readingTitle: 'Doa Minum Air Zamzam',
    arabic:
      'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا وَاسِعًا وَشِفَاءً مِنْ كُلِّ دَاءٍ',
    latin:
      'Allaahumma innii as-aluka ‘ilman naafi‘an wa rizqan waasi‘an wa syifaa-an min kulli daa-in.',
    translation:
      'Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang luas, dan kesembuhan dari segala penyakit.',
    iconBg: '#FDE1C4',
    iconBorder: '#E5B486',
  },
  {
    step: 5,
    id: 'sai',
    shortTitle: "Sa'i Shafa–Marwah",
    title: "Sa'i Shafa–Marwah 7 Lintasan",
    summary:
      'Berjalan dari Bukit Shafa menuju Bukit Marwah sebanyak 7 kali lintasan (hitungan ganjil dari Shafa ke Marwah, genap dari Marwah ke Shafa, dan berakhir di Bukit Marwah).',
    ketentuan: [
      'Saat mendekati Bukit Shafa pertama kali, bacalah ayat "Innash-shafaa wal-marwata min sya‘aa-irillaah..." lalu naik menghadap Ka’bah untuk berdoa.',
      'Perjalanan dari Shafa ke Marwah dihitung 1 lintasan; kembali dari Marwah ke Shafa dihitung lintasan ke-2, demikian seterusnya hingga lintasan ke-7 berakhir di Marwah.',
      'Di area di antara dua lampu neon hijau, jamaah pria disunnahkan berlari kecil; jamaah wanita cukup berjalan biasa.',
      'Disarankan tetap berwudhu agar lebih utama, namun apabila batal wudhu saat Sa’i tetap sah untuk diteruskan.',
      'Perbanyak dzikir, tasbih, shalawat, dan doa pribadi sepanjang perjalanan Sa’i.',
    ],
    readingTitle: 'Bacaan Mengawali Sa’i di Bukit Shafa',
    arabic:
      'إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ ۖ فَمَنْ حَجَّ الْبَيْتَ أَوِ اعْتَمَرَ فَلَا جُنَاحَ عَلَيْهِ أَنْ يَطَّوَّفَ بِهِمَا',
    latin:
      'Innash-shafaa wal-marwata min sya‘aa-irillaah, faman hajjal baita awi‘tamara falaa junaaha ‘alaihi an yaththawwafa bihimaa.',
    translation:
      'Sesungguhnya Shafa dan Marwah adalah sebagian dari syiar Allah. Maka barang siapa beribadah haji ke Baitullah atau berumroh, tidak ada dosa baginya mengerjakan sa’i di antara keduanya.',
    iconBg: '#C7EAE1',
    iconBorder: '#8CCCB9',
  },
  {
    step: 6,
    id: 'tahallul',
    shortTitle: 'Tahallul',
    title: 'Tahallul (Memotong Rambut)',
    summary:
      'Mencukur atau memendekkan rambut setelah menyelesaikan lintasan ke-7 di Bukit Marwah sebagai penanda tuntasnya rangkaian ibadah umroh dan terlepasnya larangan ihram.',
    ketentuan: [
      'Laki-laki: Lebih utama mencukur gundul (halq), atau memendekkan rambut secara merata di seluruh bagian kepala (taqshir).',
      'Perempuan: Cukup menggunting ujung rambut sepanjang sekitar satu ruas jari (1–2 cm) secara tertutup agar tidak terlihat oleh bukan mahram.',
      'Mulailah memotong dari sisi kepala bagian kanan sambil bertakbir dan bersyukur kepada Allah.',
      'Setelah tahallul, seluruh larangan ihram berakhir dan jamaah dapat kembali mengenakan pakaian biasa serta memanjatkan doa syukur.',
    ],
    readingTitle: 'Doa Syukur Setelah Tahallul',
    arabic:
      'الْحَمْدُ لِلَّهِ الَّذِي قَضَى عَنَّا نُسُكَنَا، اللَّهُمَّ زِدْنَا إِيمَانًا وَيَقِينًا وَعَوْنًا وَاغْفِرْ لَنَا وَلِوَالِدَيْنَا',
    latin:
      'Alhamdulillaahil-ladzii qadhaa ‘annaa nusukanaa. Allaahumma zidnaa iimaanan wa yaqiinan wa ‘awnan waghfir lanaa wa liwaalidainaa.',
    translation:
      'Segala puji bagi Allah yang telah memudahkan kami menyelesaikan ibadah kami. Ya Allah, tambahkanlah kepada kami iman, keyakinan, dan pertolongan, serta ampunilah kami dan kedua orang tua kami.',
    iconBg: '#F8CEB2',
    iconBorder: '#E2A47F',
  },
];

export interface LapDuaItem {
  lap: number;
  label: string;
  arabic: string;
  latin: string;
  translation: string;
}

export const THAWAF_MAIN_DOA = {
  title: 'Doa Utama Rukun Yamani – Hajar Aswad',
  arabic:
    'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
  latin:
    'Rabbanaa aatinaa fid-dunyaa hasanatan wa fil-aakhirati hasanatan wa qinaa ‘adzaaban-naar.',
  translation:
    'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, serta lindungilah kami dari siksa neraka.',
};

export const SAI_MAIN_DOA = {
  title: 'Doa Utama di Bukit Shafa & Marwah',
  arabic:
    'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
  latin:
    'Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa ‘alaa kulli syai-in qadiir.',
  translation:
    'Tiada Tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya segala kerajaan dan segala pujian, dan Dia Mahakuasa atas segala sesuatu.',
};

export const THAWAF_LAP_DUAS: LapDuaItem[] = [
  {
    lap: 1,
    label: 'Putaran 1 · Hajar Aswad → Hajar Aswad',
    arabic:
      'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَٰهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ',
    latin:
      'Subhaanallaahi walhamdulillaahi wa laa ilaaha illallaahu wallaahu akbar, wa laa haula wa laa quwwata illaa billaahil ‘aliyyil ‘azhiim.',
    translation:
      'Mahasuci Allah, segala puji bagi Allah, tiada Tuhan selain Allah, Allah Mahabesar. Tiada daya dan upaya kecuali dengan pertolongan Allah Yang Mahatinggi lagi Mahaagung.',
  },
  {
    lap: 2,
    label: 'Putaran 2 · Hajar Aswad → Hajar Aswad',
    arabic:
      'اللَّهُمَّ إِنَّ هَٰذَا الْبَيْتَ بَيْتُكَ وَالْحَرَمَ حَرَمُكَ وَالْأَمْنَ أَمْنُكَ، فَحَرِّمْ لَحْمِي وَدَمِي وَشَعْرِي وَبَشَرِي عَلَى النَّارِ',
    latin:
      'Allaahumma inna haadzal baita baituka wal-harama haramuka wal-amna amnuka, faharrim lahmii wa damii wa sya‘rii wa basyarii ‘alan-naar.',
    translation:
      'Ya Allah, sungguh rumah ini adalah rumah-Mu, tanah haram ini tanah haram-Mu, dan keamanan ini milik-Mu. Haramkanlah daging, darah, rambut, dan kulitku dari api neraka.',
  },
  {
    lap: 3,
    label: 'Putaran 3 · Hajar Aswad → Hajar Aswad',
    arabic:
      'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الشَّكِّ وَالشِّرْكِ وَالشِّقَاقِ وَالنِّفَاقِ وَسُوءِ الْأَخْلَاقِ',
    latin:
      'Allaahumma innii a‘uudzu bika minasy-syakki wasy-syirki wasy-syiqaaqi wan-nifaaqi wa suu-il akhlaaq.',
    translation:
      'Ya Allah, aku berlindung kepada-Mu dari keraguan, kesyirikan, perpecahan, kemunafikan, dan akhlak yang buruk.',
  },
  {
    lap: 4,
    label: 'Putaran 4 · Hajar Aswad → Hajar Aswad',
    arabic:
      'اللَّهُمَّ اجْعَلْهُ عُمْرَةً مَبْرُورَةً وَسَعْيًا مَشْكُورًا وَذَنْبًا مَغْفُورًا وَعَمَلًا صَالِحًا مَقْبُولًا',
    latin:
      'Allaahummaj‘alhu ‘umratan mabruuratan wa sa‘yan masykuuran wa dzanban maghfuuran wa ‘amalan shaalihan maqbuulaa.',
    translation:
      'Ya Allah, jadikanlah ini umroh yang mabrur, sa’i yang disyukuri, dosa yang diampuni, serta amal shalih yang diterima.',
  },
  {
    lap: 5,
    label: 'Putaran 5 · Hajar Aswad → Hajar Aswad',
    arabic:
      'اللَّهُمَّ أَظِلَّنِي تَحْتَ ظِلِّ عَرْشِكَ يَوْمَ لَا ظِلَّ إِلَّا ظِلُّكَ وَاسْقِنِي مِنْ حَوْضِ نَبِيِّكَ مُحَمَّدٍ ﷺ',
    latin:
      'Allaahumma azhillanii tahta zhilli ‘arsyika yauma laa zhilla illaa zhilluka wasqinii min haudhi nabiyyika Muhammadin ﷺ.',
    translation:
      'Ya Allah, naungilah aku di bawah naungan ‘Arsy-Mu pada hari tiada naungan selain naungan-Mu, dan berilah aku minum dari telaga Nabi-Mu Muhammad ﷺ.',
  },
  {
    lap: 6,
    label: 'Putaran 6 · Hajar Aswad → Hajar Aswad',
    arabic:
      'اللَّهُمَّ إِنَّ لَكَ عَلَيَّ حُقُوقًا كَثِيرَةً فِيمَا بَيْنِي وَبَيْنَكَ، فَاغْفِرْ لِي مَا كَانَ لَكَ وَتَحَمَّلْ عَنِّي',
    latin:
      'Allaahumma inna laka ‘alayya huquuqan katsiiratan fiimaa bainii wa bainak, faghfir lii maa kaana laka wa tahammal ‘annii.',
    translation:
      'Ya Allah, sungguh aku memiliki banyak kewajiban terhadap-Mu, maka ampunilah kekuranganku dan lapangkanlah urusanku.',
  },
  {
    lap: 7,
    label: 'Putaran 7 · Hajar Aswad → Hajar Aswad',
    arabic:
      'اللَّهُمَّ إِنِّي أَسْأَلُكَ إِيمَانًا كَامِلًا وَيَقِينًا صَادِقًا وَرِزْقًا وَاسِعًا وَقَلْبًا خَاشِعًا وَلِسَانًا ذَاكِرًا',
    latin:
      'Allaahumma innii as-aluka iimaanan kaamilan wa yaqiinan shaadiqan wa rizqan waasi‘an wa qalban khaasyi‘an wa lisaanan dzaakiraa.',
    translation:
      'Ya Allah, aku memohon kepada-Mu iman yang sempurna, keyakinan yang jujur, rezeki yang luas, hati yang khusyuk, dan lisan yang senantiasa berdzikir.',
  },
];

export const SAI_LAP_DUAS: LapDuaItem[] = [
  {
    lap: 1,
    label: 'Lintasan 1 · Shafa → Marwah',
    arabic:
      'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ، رَبِّ اغْفِرْ وَارْحَمْ وَاهْدِنِي السَّبِيلَ الْأَقْوَمَ',
    latin:
      'Allaahu akbar, Allaahu akbar, Allaahu akbar wa lillaahil hamd. Rabbighfir warham wahdinis-sabiilal aqwam.',
    translation:
      'Allah Mahabesar, segala puji bagi Allah. Ya Tuhanku, ampunilah, rahmatilah, dan tunjukilah aku jalan yang paling lurus.',
  },
  {
    lap: 2,
    label: 'Lintasan 2 · Marwah → Shafa',
    arabic:
      'رَبِّ اغْفِرْ وَارْحَمْ وَتَجَاوَزْ عَمَّا تَعْلَمُ إِنَّكَ أَنْتَ الْأَعَزُّ الْأَكْرَمُ',
    latin:
      'Rabbighfir warham wa tajaawaz ‘ammaa ta‘lamu innaka antal a‘azzul akram.',
    translation:
      'Ya Tuhanku, ampunilah, rahmatilah, dan maafkanlah segala dosa yang Engkau ketahui. Sungguh Engkau Mahaperkasa lagi Mahamulia.',
  },
  {
    lap: 3,
    label: 'Lintasan 3 · Shafa → Marwah',
    arabic:
      'رَبَّنَا أَتْمِمْ لَنَا نُورَنَا وَاغْفِرْ لَنَا إِنَّكَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    latin:
      'Rabbanaa atmim lanaa nuuranaa waghfir lanaa innaka ‘alaa kulli syai-in qadiir.',
    translation:
      'Ya Tuhan kami, sempurnakanlah cahaya kami dan ampunilah kami. Sungguh Engkau Mahakuasa atas segala sesuatu.',
  },
  {
    lap: 4,
    label: 'Lintasan 4 · Marwah → Shafa',
    arabic:
      'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ خَيْرِ مَا تَعْلَمُ وَأَعُوذُ بِكَ مِنْ شَرِّ مَا تَعْلَمُ وَأَسْتَغْفِرُكَ مِنْ كُلِّ مَا تَعْلَمُ',
    latin:
      'Allaahumma innii as-aluka min khairi maa ta‘lamu wa a‘uudzu bika min syarri maa ta‘lamu wa astaghfiruka min kulli maa ta‘lam.',
    translation:
      'Ya Allah, aku memohon kepada-Mu kebaikan dari apa yang Engkau ketahui, berlindung dari keburukan yang Engkau ketahui, dan memohon ampunan atas segala kesalahan.',
  },
  {
    lap: 5,
    label: 'Lintasan 5 · Shafa → Marwah',
    arabic:
      'رَبَّنَا اغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِي أَمْرِنَا وَثَبِّتْ أَقْدَامَنَا',
    latin:
      'Rabbanaghfir lanaa dzunuubanaa wa israafanaa fii amrinaa wa tsabbit aqdaamanaa.',
    translation:
      'Ya Tuhan kami, ampunilah dosa-dosa kami dan tindakan berlebih-lebihan kami, serta teguhkanlah pendirian kami.',
  },
  {
    lap: 6,
    label: 'Lintasan 6 · Marwah → Shafa',
    arabic:
      'اللَّهُمَّ حَبِّبْ إِلَيْنَا الْإِيمَانَ وَزَيِّنْهُ فِي قُلُوبِنَا وَكَرِّهْ إِلَيْنَا الْكُفْرَ وَالْفُسُوقَ وَالْعِصْيَانَ',
    latin:
      'Allaahumma habbib ilainal iimaana wa zayyinhu fii quluubinaa wa karrih ilainal kufra wal-fusuuqa wal-‘ishyaan.',
    translation:
      'Ya Allah, jadikanlah kami mencintai keimanan dan hiasilah ia di dalam hati kami, serta jauhkanlah kami dari kekufuran, kefasikan, dan kemaksiatan.',
  },
  {
    lap: 7,
    label: 'Lintasan 7 · Shafa → Marwah (Tahallul)',
    arabic:
      'اللَّهُمَّ تَقَبَّلْ مِنَّا وَعَافِنَا وَاعْفُ عَنَّا وَعَلَى طَاعَتِكَ وَشُكْرِكَ أَعِنَّا',
    latin:
      'Allaahumma taqabbal minnaa wa ‘aafinaa wa‘fu ‘annaa wa ‘alaa thaa‘atika wa syukrika a‘innaa.',
    translation:
      'Ya Allah, terimalah amal ibadah kami, sehatkanlah, maafkanlah kami, serta tolonglah kami agar senantiasa taat dan bersyukur kepada-Mu.',
  },
];

export interface UmrohDoaItem {
  id: string;
  title: string;
  category: 'Safar' | 'Makkah' | 'Masjid' | 'Madinah';
  arabic: string;
  latin: string;
  translation: string;
}

export const UMROH_DOA_LIST: UmrohDoaItem[] = [
  {
    id: 'safar',
    title: 'Doa Naik Kendaraan / Safar',
    category: 'Safar',
    arabic:
      'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ',
    latin:
      'Subhaanal-ladzii sakhkhara lanaa haadzaa wa maa kunnaa lahu muqriniina wa innaa ilaa rabbinaa lamunqalibuun.',
    translation:
      'Mahasuci Tuhan yang telah menundukkan semua ini bagi kami padahal sebelumnya kami tidak mampu menguasainya, dan sesungguhnya hanya kepada Tuhan kamilah kami akan kembali.',
  },
  {
    id: 'niat-umroh',
    title: 'Niat Ihram Umroh',
    category: 'Makkah',
    arabic: 'لَبَّيْكَ اللَّهُمَّ عُمْرَةً',
    latin: 'Labbaikallaahumma ‘umratan.',
    translation: 'Aku penuhi panggilan-Mu ya Allah untuk melaksanakan ibadah umroh.',
  },
  {
    id: 'talbiyah',
    title: 'Bacaan Talbiyah',
    category: 'Makkah',
    arabic:
      'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
    latin:
      'Labbaikallaahumma labbaik, labbaika laa syariika laka labbaik. Innal hamda wan-ni‘mata laka wal-mulk, laa syariika lak.',
    translation:
      'Aku penuhi panggilan-Mu ya Allah, tiada sekutu bagi-Mu. Sesungguhnya segala puji, nikmat, dan kerajaan hanya milik-Mu.',
  },
  {
    id: 'masuk-makkah',
    title: 'Doa Masuk Kota Makkah',
    category: 'Makkah',
    arabic:
      'اللَّهُمَّ هَٰذَا حَرَمُكَ وَأَمْنُكَ فَحَرِّمْ لَحْمِي وَدَمِي وَشَعْرِي وَبَشَرِي عَلَى النَّارِ وَآمِنِّي مِنْ عَذَابِكَ يَوْمَ تَبْعَثُ عِبَادَكَ',
    latin:
      'Allaahumma haadzaa haramuka wa amnuka faharrim lahmii wa damii wa sya‘rii wa basyarii ‘alan-naari wa aaminnii min ‘adzaabika yauma tab‘atsu ‘ibaadak.',
    translation:
      'Ya Allah, kota ini adalah tanah haram-Mu dan tempat aman-Mu. Haramkanlah daging, darah, rambut, dan kulitku dari api neraka, serta amankanlah aku dari azab-Mu pada hari Engkau membangkitkan hamba-hamba-Mu.',
  },
  {
    id: 'lihat-kabah',
    title: "Doa Ketika Melihat Ka'bah",
    category: 'Makkah',
    arabic:
      'اللَّهُمَّ زِدْ هَٰذَا الْبَيْتَ تَشْرِيفًا وَتَعْظِيمًا وَتَكْرِيمًا وَمَهَابَةً، وَزِدْ مَنْ شَرَّفَهُ وَكَرَّمَهُ مِمَّنْ حَجَّهُ أَوِ اعْتَمَرَهُ تَشْرِيفًا وَتَكْرِيمًا وَتَعْظِيمًا وَبِرًّا',
    latin:
      'Allaahumma zid haadzal baita tasyriifan wa ta‘zhiiman wa takriiman wa mahaabah, wa zid man syarrafahu wa karramahu mimman hajjahu awi‘tamarahu tasyriifan wa takriiman wa ta‘zhiiman wa birraa.',
    translation:
      'Ya Allah, tambahkanlah kemuliaan, keagungan, kehormatan, dan kewibawaan pada Baitullah ini. Tambahkan pula kemuliaan dan kebaikan bagi siapa saja yang memuliakannya dari kalangan orang yang berhaji atau berumroh.',
  },
  {
    id: 'masuk-masjid',
    title: 'Doa Masuk Masjidil Haram & Masjid Nabawi',
    category: 'Masjid',
    arabic:
      'بِسْمِ اللَّهِ وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    latin:
      'Bismillaahi wash-shalaatu was-salaamu ‘alaa rasuulillaah. Allaahummaftah lii abwaaba rahmatik.',
    translation:
      'Dengan nama Allah, shalawat dan salam atas Rasulullah. Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.',
  },
  {
    id: 'keluar-masjid',
    title: 'Doa Keluar Masjid',
    category: 'Masjid',
    arabic:
      'بِسْمِ اللَّهِ وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    latin:
      'Bismillaahi wash-shalaatu was-salaamu ‘alaa rasuulillaah. Allaahumma innii as-aluka min fadhlik.',
    translation:
      'Dengan nama Allah, shalawat dan salam atas Rasulullah. Ya Allah, sesungguhnya aku memohon kepada-Mu sebagian dari karunia-Mu.',
  },
  {
    id: 'zamzam',
    title: 'Doa Minum Air Zamzam',
    category: 'Makkah',
    arabic:
      'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا وَاسِعًا وَشِفَاءً مِنْ كُلِّ دَاءٍ',
    latin:
      'Allaahumma innii as-aluka ‘ilman naafi‘an wa rizqan waasi‘an wa syifaa-an min kulli daa-in.',
    translation:
      'Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang luas, dan kesembuhan dari segala penyakit.',
  },
  {
    id: 'salam-rasul',
    title: 'Salam di Makam Rasulullah ﷺ',
    category: 'Madinah',
    arabic:
      'السَّلَامُ عَلَيْكَ يَا رَسُولَ اللَّهِ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْكَ يَا نَبِيَّ اللَّهِ، السَّلَامُ عَلَيْكَ يَا خِيرَةَ اللَّهِ مِنْ خَلْقِهِ',
    latin:
      'Assalaamu ‘alaika yaa rasuulallaahi wa rahmatullaahi wa barakaatuh. Assalaamu ‘alaika yaa nabiyyallaah, assalaamu ‘alaika yaa khiiratallaahi min khalqih.',
    translation:
      'Semoga keselamatan, rahmat Allah, dan keberkahan-Nya senantiasa tercurah kepadamu wahai Rasulullah. Salam atasmu wahai Nabi Allah, salam atasmu wahai makhluk pilihan Allah.',
  },
];

export interface ChecklistGroup {
  id: string;
  title: string;
  items: { id: string; label: string }[];
}

export const UMROH_CHECKLIST_GROUPS: ChecklistGroup[] = [
  {
    id: 'dokumen',
    title: 'Dokumen & Administrasi',
    items: [
      { id: 'um-doc-paspor', label: 'Paspor asli (masa berlaku min. 6–7 bulan)' },
      { id: 'um-doc-visa', label: 'Visa Umroh & tiket pesawat PP (cetak & digital)' },
      { id: 'um-doc-vaksin', label: 'Sertifikat vaksin Meningitis / Polio' },
      { id: 'um-doc-uang', label: 'Uang Riyal (SAR) & kartu debit/kredit aktif' },
    ],
  },
  {
    id: 'pakaian',
    title: 'Perlengkapan Ihram & Pakaian',
    items: [
      { id: 'um-pak-ihram', label: '2 set kain ihram + sabuk (pria) / mukena & gamis putih (wanita)' },
      { id: 'um-pak-harian', label: 'Pakaian harian ringan & jaket tipis (malam Madinah dingin)' },
      { id: 'um-pak-sandal', label: 'Sandal nyaman (anti-slip) & kantong penyimpanan sandal' },
      { id: 'um-pak-kecil', label: 'Tas selempang kecil untuk paspor, ponsel & sajadah tipis' },
    ],
  },
  {
    id: 'obat',
    title: 'Obat & Perawatan Diri',
    items: [
      { id: 'um-obt-pribadi', label: 'Obat pribadi rutin & surat dokter (bila perlu)' },
      { id: 'um-obt-umum', label: 'Obat flu, demam, maag, plester kaki & oralit' },
      { id: 'um-obt-kulit', label: 'Pelembap bibir, lotion & sabun non-parfum (saat ihram)' },
      { id: 'um-obt-masker', label: 'Masker medis, botol semprot air & kacamata hitam' },
    ],
  },
];

export const TOTAL_DEFAULT_CHECKLIST = UMROH_CHECKLIST_GROUPS.reduce(
  (sum, g) => sum + g.items.length,
  0
);

export const LARANGAN_IHRAM_SECTIONS = [
  {
    title: 'Larangan Umum (Pria & Wanita)',
    tone: 'emerald' as const,
    items: [
      'Memakai wewangian atau parfum pada tubuh maupun pakaian ihram.',
      'Memotong kuku atau mencabut/menggunting rambut tubuh sebelum tahallul.',
      'Melakukan akad nikah, meminang, atau berhubungan suami-istri.',
      'Berburu hewan darat liar atau memotong tanaman di tanah haram.',
      'Bertengkar, berkata kasar, atau melakukan perbuatan maksiat.',
    ],
  },
  {
    title: 'Khusus Pria',
    tone: 'amber' as const,
    items: [
      'Mengenakan pakaian berjahit yang membentuk tubuh (baju, celana, kaus dalam).',
      'Menutup kepala secara langsung dengan peci, topi, atau sorban.',
      'Memakai sepatu atau alas kaki yang menutup mata kaki dan jari kaki.',
    ],
  },
  {
    title: 'Khusus Wanita',
    tone: 'rose' as const,
    items: [
      'Menutup wajah menggunakan cadar (niqab) saat sedang berihram.',
      'Mengenakan sarung tangan yang menutupi telapak dan jari tangan.',
    ],
  },
];

export interface ZiarahPlace {
  id: string;
  name: string;
  city: 'Makkah' | 'Madinah';
  subtitle: string;
  description: string;
  adab: string;
}

export const ZIARAH_PLACES: ZiarahPlace[] = [
  {
    id: 'kabah',
    name: "Ka'bah, Multazam, Hijr Ismail & Maqam Ibrahim",
    city: 'Makkah',
    subtitle: 'Pusat Kiblat & Area Mustajab di Masjidil Haram',
    description:
      "Baitullah pertama yang dibangun untuk manusia sebagai pusat ibadah umat Islam. Di sekitarnya terdapat Multazam (dinding antara Hajar Aswad dan pintu Ka'bah), Hijr Ismail yang termasuk bagian Ka'bah, serta Maqam Ibrahim tempat pijakan Nabi Ibrahim AS.",
    adab: 'Jaga kekhusyukan, tidak saling mendorong atau menyakiti jamaah lain untuk mencium Hajar Aswad. Bila padat, cukup beri isyarat tangan kanan dan berdoa dari kejauhan.',
  },
  {
    id: 'arafah',
    name: 'Jabal Rahmah & Padang Arafah',
    city: 'Makkah',
    subtitle: 'Situs Wukuf & Pertemuan Nabi Adam dan Hawa',
    description:
      'Bukit berbatu di Padang Arafah sekitar 20 km dari Masjidil Haram. Tempat yang dikenal sebagai lokasi pertemuan Nabi Adam AS dan Siti Hawa serta salah satu puncak pelaksanaan ibadah haji.',
    adab: 'Perbanyak doa, dzikir, dan memohon ampunan kepada Allah dengan menghadap kiblat. Hindari tradisi menulis nama di batu atau tugu.',
  },
  {
    id: 'jabal-nur',
    name: 'Jabal Nur & Jabal Tsur',
    city: 'Makkah',
    subtitle: 'Gua Hira (Wahyu Pertama) & Gua Tsur (Hijrah)',
    description:
      'Jabal Nur menyimpan Gua Hira tempat Rasulullah ﷺ menerima wahyu pertama (Surah Al-‘Alaq: 1–5). Sementara Jabal Tsur adalah tempat persembunyian beliau bersama Abu Bakar Ash-Shiddiq RA saat hijrah ke Madinah.',
    adab: 'Cukup menziarahi dari bawah untuk mengambil hikmah sejarah perjuangan Nabi. Bagi yang mendaki, pastikan kondisi fisik prima dan mengutamakan keselamatan.',
  },
  {
    id: 'tanim',
    name: "Masjid 'Aisyah (Tan'im) & Ji'ranah",
    city: 'Makkah',
    subtitle: 'Lokasi Miqat Bagi Jamaah di Dalam Kota Makkah',
    description:
      "Dua lokasi bersejarah di pinggiran tanah halal Makkah yang biasa dijadikan titik mengambil miqat bagi jamaah yang ingin melaksanakan umroh sunnah tambahan setelah berada di Makkah.",
    adab: 'Sholat sunnah tahiyyatul masjid dan sholat sunnah ihram 2 rakaat sebelum berniat umroh, lalu perbanyak talbiyah menuju Masjidil Haram.',
  },
  {
    id: 'nabawi',
    name: 'Masjid Nabawi & Raudhah',
    city: 'Madinah',
    subtitle: 'Masjid Nabi ﷺ & Taman di Antara Taman-Taman Surga',
    description:
      'Masjid agung yang dibangun langsung oleh Rasulullah ﷺ dan para sahabat. Satu kali sholat di Masjid Nabawi bernilai lebih baik dari seribu sholat di masjid lainnya kecuali Masjidil Haram. Di dalamnya terdapat Raudhah dan makam Rasulullah ﷺ beserta dua sahabat mulia.',
    adab: 'Siapkan izin masuk Raudhah (aplikasi Nusuk), ucapkan salam kepada Rasulullah ﷺ dengan suara lembut dan sopan, serta hindari mengusap pagar makam atau berdesakan.',
  },
  {
    id: 'quba',
    name: 'Masjid Quba',
    city: 'Madinah',
    subtitle: 'Masjid Pertama yang Dibangun atas Dasar Takwa',
    description:
      'Masjid pertama dalam sejarah Islam yang dibangun saat hijrah Rasulullah ﷺ ke Madinah. Bersuci dari rumah/hotel lalu sholat 2 rakaat di Masjid Quba berpahala seperti melaksanakan satu kali umroh.',
    adab: 'Berwudhulah dari penginapan sebelum berangkat agar memperoleh keutamaan pahala umroh, lalu tunaikan sholat sunnah 2 rakaat dengan tenang.',
  },
  {
    id: 'uhud-baqi',
    name: 'Jabal Uhud & Pemakaman Baqi',
    city: 'Madinah',
    subtitle: 'Bukit yang Mencintai Nabi & Makam Para Sahabat',
    description:
      'Jabal Uhud menjadi saksi pengorbanan 70 syuhada Uhud termasuk Sayyidina Hamzah RA. Pemakaman Baqi terletak di sisi timur Masjid Nabawi, tempat peristirahatan ribuan sahabat dan keluarga Rasulullah ﷺ.',
    adab: 'Ucapkan salam kepada ahli kubur, doakan ampunan bagi para syuhada dan sahabat, serta jaga ketenangan sebagai pengingat akhirat.',
  },
];

export interface EmergencyContact {
  id: string;
  label: string;
  number: string;
  dial: string;
  whatsapp?: string;
  note: string;
  urgent?: boolean;
}

export const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: 'kjri-hotline',
    label: 'Hotline Perlindungan WNI KJRI Jeddah',
    number: '+966 50 360 9667',
    dial: '+966503609667',
    whatsapp: '966503609667',
    note: 'Layanan 24 jam jamaah Indonesia (hilang paspor, darurat, sakit)',
    urgent: true,
  },
  {
    id: 'kjri-kantor',
    label: 'Kantor KJRI Jeddah',
    number: '+966 12 671 1271',
    dial: '+966126711271',
    note: 'Administrasi konsuler & layanan jamaah Indonesia',
  },
  {
    id: 'terpadu',
    label: 'Darurat Terpadu Makkah & Madinah',
    number: '911',
    dial: '911',
    note: 'Pusat panggilan darurat terpadu (polisi, ambulans, damkar)',
    urgent: true,
  },
  {
    id: 'ambulans',
    label: 'Ambulans / Bulan Sabit Merah',
    number: '997',
    dial: '997',
    note: 'Pertolongan medis darurat (Saudi Red Crescent)',
  },
  {
    id: 'polisi',
    label: 'Polisi Arab Saudi',
    number: '999',
    dial: '999',
    note: 'Laporan keamanan, kehilangan barang, atau tersesat',
  },
  {
    id: 'kemenkes',
    label: 'Pusat Layanan Kesehatan Kemenkes Saudi',
    number: '937',
    dial: '937',
    note: 'Konsultasi medis & informasi rumah sakit 24 jam',
  },
];

export type PhraseCategory =
  | 'Masjid & Arah'
  | 'Belanja & Makan'
  | 'Hotel & Transport'
  | 'Darurat';

export interface ArabicPhrase {
  id: string;
  category: PhraseCategory;
  meaning: string;
  arabic: string;
  latin: string;
}

export const ARABIC_PHRASES: ArabicPhrase[] = [
  // Masjid & Arah
  {
    id: 'm1',
    category: 'Masjid & Arah',
    meaning: 'Di mana pintu masuk Masjidil Haram?',
    arabic: 'أَيْنَ بَابُ دُخُولِ الْمَسْجِدِ الْحَرَامِ؟',
    latin: 'Aina baabu dukhuulil masjidil haraam?',
  },
  {
    id: 'm2',
    category: 'Masjid & Arah',
    meaning: 'Di mana tempat wudhu dan kamar mandi?',
    arabic: 'أَيْنَ مَكَانُ الْوُضُوءِ وَدَوْرَةُ الْمِيَاهِ؟',
    latin: 'Aina makaanul wudhuu-i wa dauratul miyaah?',
  },
  {
    id: 'm3',
    category: 'Masjid & Arah',
    meaning: 'Di mana lokasi air Zamzam?',
    arabic: 'أَيْنَ مَكَانُ مَاءِ زَمْزَمَ؟',
    latin: 'Aina makaanu maa-i zamzam?',
  },
  {
    id: 'm4',
    category: 'Masjid & Arah',
    meaning: 'Lurus terus, lalu belok kanan / kiri',
    arabic: 'عَلَى طُولٍ، ثُمَّ يَمِينًا / يَسَارًا',
    latin: '‘Alaa thuulin, tsumma yamiinan / yasaaran.',
  },
  {
    id: 'm5',
    category: 'Masjid & Arah',
    meaning: 'Maaf, saya jamaah dari Indonesia',
    arabic: 'عَفْوًا، أَنَا حَاجٌّ مِنْ إِنْدُونِيسِيَا',
    latin: '‘Afwan, anaa haajjun min Induuniisiyaa.',
  },
  // Belanja & Makan
  {
    id: 'b1',
    category: 'Belanja & Makan',
    meaning: 'Berapa harga barang ini?',
    arabic: 'بِكَمْ هَٰذَا؟',
    latin: 'Bikam haadzaa?',
  },
  {
    id: 'b2',
    category: 'Belanja & Makan',
    meaning: 'Boleh kurang harganya sedikit?',
    arabic: 'هَلْ يُمْكِنُ تَخْفِيضُ السِّعْرِ قَلِيلًا؟',
    latin: 'Hal yumkinu takhfiidhus-si‘ri qaliilan?',
  },
  {
    id: 'b3',
    category: 'Belanja & Makan',
    meaning: 'Saya mau air minum dan kurma',
    arabic: 'أُرِيدُ مَاءً وَتَمْرًا مِنْ فَضْلِكَ',
    latin: 'Uriidu maa-an wa tamran min fadhlik.',
  },
  {
    id: 'b4',
    category: 'Belanja & Makan',
    meaning: 'Makanannya tidak pedas, ya',
    arabic: 'الطَّعَامُ بِدُونِ فُلْفُلٍ مِنْ فَضْلِكَ',
    latin: 'Ath-tha‘aamu biduuni fulfulin min fadhlik.',
  },
  {
    id: 'b5',
    category: 'Belanja & Makan',
    meaning: 'Terima kasih banyak, semoga berkah',
    arabic: 'شُكْرًا جَزِيلًا، بَارَكَ اللَّهُ فِيكَ',
    latin: 'Syukran jaziilan, baarakallaahu fiik.',
  },
  // Hotel & Transport
  {
    id: 'h1',
    category: 'Hotel & Transport',
    meaning: 'Antarkan saya ke hotel ini, tolong',
    arabic: 'وَصِّلْنِي إِلَى هَٰذَا الْفُنْدُقِ مِنْ فَضْلِكَ',
    latin: 'Washshilnii ilaa haadzal funduqi min fadhlik.',
  },
  {
    id: 'h2',
    category: 'Hotel & Transport',
    meaning: 'Di mana halte bus / taksi terdekat?',
    arabic: 'أَيْنَ مَوْقِفُ الْحَافِلَةِ / التَّاكْسِي؟',
    latin: 'Aina mauqiful haafilati / at-taaksii?',
  },
  {
    id: 'h3',
    category: 'Hotel & Transport',
    meaning: 'Berapa ongkos sampai bandara Jeddah?',
    arabic: 'كَمِ الْأُجْرَةُ إِلَى مَطَارِ جِدَّةَ؟',
    latin: 'Kamil ujratu ilaa mathaari Jiddah?',
  },
  {
    id: 'h4',
    category: 'Hotel & Transport',
    meaning: 'Tolong bersihkan kamar saya',
    arabic: 'مِنْ فَضْلِكَ نَظِّفْ غُرْفَتِي',
    latin: 'Min fadhlik nazhzhif ghurfatii.',
  },
  // Darurat
  {
    id: 'd1',
    category: 'Darurat',
    meaning: 'Tolong saya! Saya tersesat dari rombongan',
    arabic: 'سَاعِدْنِي مِنْ فَضْلِكَ! أَنَا تَائِهٌ عَنِ الْمَجْمُوعَةِ',
    latin: 'Saa‘idnii min fadhlik! Anaa taa-ihun ‘anil majmuu‘ah.',
  },
  {
    id: 'd2',
    category: 'Darurat',
    meaning: 'Saya butuh dokter / ambulans segera',
    arabic: 'أَحْتَاجُ إِلَى طَبِيبٍ / إِسْعَافٍ فَوْرًا',
    latin: 'Ahtaaju ilaa thabiibin / is‘aafin fawraa.',
  },
  {
    id: 'd3',
    category: 'Darurat',
    meaning: 'Paspor / tas saya hilang',
    arabic: 'لَقَدْ فَقَدْتُ جَوَازَ السَّفَرِ / حَقِيبَتِي',
    latin: 'Laqad faqadtu jawaazas-safari / haqiibatii.',
  },
  {
    id: 'd4',
    category: 'Darurat',
    meaning: 'Tolong hubungi Kedutaan / KJRI Indonesia',
    arabic: 'مِنْ فَضْلِكَ اتَّصِلْ بِالْقُنْصُلِيَّةِ الْإِنْدُونِيسِيَّةِ',
    latin: 'Min fadhlik ittashil bil-qunshuliyyatil Induuniisiyyah.',
  },
  {
    id: 'd5',
    category: 'Darurat',
    meaning: 'Saya merasa pusing dan lemas',
    arabic: 'أَشْعُرُ بِدُوَارٍ وَتَعَبٍ شَدِيدٍ',
    latin: 'Asy‘uru biduwaarin wa ta‘abin syadiid.',
  },
];
