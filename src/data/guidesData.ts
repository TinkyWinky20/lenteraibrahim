export interface GuideStep {
  id: string;
  step: number;
  title: string;
  summary: string;
  arabic?: string;
  latin?: string;
  translation?: string;
  notes?: string[];
}

export interface SholatPrayerEntry {
  id: string;
  group: 'wajib' | 'sunnah' | 'insidental';
  name: string;
  rakaat: string;
  time: string;
  niatArabic?: string;
  niatLatin?: string;
  niatTranslation?: string;
  steps?: string[];
  summary: string;
  isJenazahFlow?: boolean; // Triggers male/female choice screen
  isGhaib?: boolean;
}

export const SHOLAT_COLLECTION: SholatPrayerEntry[] = [
  // Sholat Wajib (5)
  {
    id: 'subuh', group: 'wajib', name: 'Sholat Subuh', rakaat: '2 Rakaat', time: 'Terbit fajar s/d terbit matahari',
    niatArabic: 'أُصَلِّي فَرْضَ الصُّبْحِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى',
    niatLatin: 'Ushallii fardhash-shubhi rak’ataini mustaqbilal qiblati adaa-an lillaahi ta’aalaa.',
    niatTranslation: 'Aku berniat sholat fardhu Subuh dua rakaat menghadap kiblat karena Allah Ta’ala.',
    summary: 'Bacaan Al-Fatihah dan surah dijaharkan (dikeraskan). Disunnahkan membaca Qunut menurut sebagian mazhab.',
  },
  {
    id: 'dzuhur', group: 'wajib', name: 'Sholat Dzuhur', rakaat: '4 Rakaat', time: 'Tergelincir matahari s/d bayangan sama panjang',
    niatArabic: 'أُصَلِّي فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى',
    niatLatin: 'Ushallii fardhazh-zhuhri arba’a raka’aatin mustaqbilal qiblati adaa-an lillaahi ta’aalaa.',
    niatTranslation: 'Aku berniat sholat fardhu Dzuhur empat rakaat menghadap kiblat karena Allah Ta’ala.',
    summary: 'Seluruh bacaan disirrkan (dipelankan). Memiliki tasyahud awal di rakaat ke-2 dan tasyahud akhir di rakaat ke-4.',
  },
  {
    id: 'ashar', group: 'wajib', name: 'Sholat Ashar', rakaat: '4 Rakaat', time: 'Bayangan melebihi benda s/d terbenam matahari',
    niatArabic: 'أُصَلِّي فَرْضَ الْعَصْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى',
    niatLatin: 'Ushallii fardhal ‘ashri arba’a raka’aatin mustaqbilal qiblati adaa-an lillaahi ta’aalaa.',
    niatTranslation: 'Aku berniat sholat fardhu Ashar empat rakaat menghadap kiblat karena Allah Ta’ala.',
    summary: 'Sholat pertengahan (ash-shalatul wustha) yang sangat ditekankan untuk dijaga tepat waktu.',
  },
  {
    id: 'maghrib', group: 'wajib', name: 'Sholat Maghrib', rakaat: '3 Rakaat', time: 'Terbenam matahari s/d hilangnya syafaq merah',
    niatArabic: 'أُصَلِّي فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى',
    niatLatin: 'Ushallii fardhal maghribi tsalaatsa raka’aatin mustaqbilal qiblati adaa-an lillaahi ta’aalaa.',
    niatTranslation: 'Aku berniat sholat fardhu Maghrib tiga rakaat menghadap kiblat karena Allah Ta’ala.',
    summary: 'Rakaat 1–2 bacaan dikeraskan (jahr), rakaat ke-3 dipelankan (sirr).',
  },
  {
    id: 'isya', group: 'wajib', name: 'Sholat Isya', rakaat: '4 Rakaat', time: 'Hilangnya cahaya merah s/d fajar shadiq',
    niatArabic: 'أُصَلِّي فَرْضَ الْعِشَاءِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى',
    niatLatin: 'Ushallii fardhal ‘isyaa-i arba’a raka’aatin mustaqbilal qiblati adaa-an lillaahi ta’aalaa.',
    niatTranslation: 'Aku berniat sholat fardhu Isya empat rakaat menghadap kiblat karena Allah Ta’ala.',
    summary: 'Rakaat 1–2 dikeraskan (jahr), rakaat 3–4 dipelankan (sirr).',
  },
  // Sholat Sunnah
  { id: 'tahajud', group: 'sunnah', name: 'Sholat Tahajud', rakaat: 'Minimal 2 Rakaat (genap)', time: 'Malam hari setelah tidur', niatArabic: 'أُصَلِّي سُنَّةَ التَّهَجُّدِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى', niatLatin: 'Ushallii sunnatat-tahajjudi rak’ataini lillaahi ta’aalaa.', niatTranslation: 'Aku berniat sholat sunnah Tahajud dua rakaat karena Allah Ta’ala.', summary: 'Sholat malam paling utama setelah sholat fardhu, dianjurkan di sepertiga malam terakhir.' },
  { id: 'dhuha', group: 'sunnah', name: 'Sholat Dhuha', rakaat: '2–8 Rakaat (salam tiap 2)', time: 'Matahari naik sepenggalah s/d sebelum Dzuhur', niatArabic: 'أُصَلِّي سُنَّةَ الضُّحَى رَكْعَتَيْنِ لِلَّهِ تَعَالَى', niatLatin: 'Ushallii sunnatadh-dhuhaa rak’ataini lillaahi ta’aalaa.', niatTranslation: 'Aku berniat sholat sunnah Dhuha dua rakaat karena Allah Ta’ala.', summary: 'Merupakan bentuk sedekah bagi seluruh persendian tubuh manusia.' },
  { id: 'rawatib', group: 'sunnah', name: 'Sholat Rawatib', rakaat: '12 Rakaat Muakkad', time: 'Mengiringi sholat fardhu', niatArabic: 'أُصَلِّي سُنَّةَ قَبْلِيَّةِ / بَعْدِيَّةِ ... رَكْعَتَيْنِ لِلَّهِ تَعَالَى', niatLatin: 'Ushallii sunnata qabliyyati/ba’diyyati ... rak’ataini lillaahi ta’aalaa.', niatTranslation: 'Aku berniat sholat sunnah sebelum/sesudah fardhu dua rakaat karena Allah Ta’ala.', summary: '2 sebelum Subuh, 4 sebelum & 2 sesudah Dzuhur, 2 sesudah Maghrib, 2 sesudah Isya.' },
  { id: 'witir', group: 'sunnah', name: 'Sholat Witir', rakaat: 'Ganjil (1, 3, 5, ...)', time: 'Setelah Isya s/d sebelum Subuh', niatArabic: 'أُصَلِّي سُنَّةَ الْوِتْرِ رَكْعَةً / ثَلَاثَ رَكَعَاتٍ لِلَّهِ تَعَالَى', niatLatin: 'Ushallii sunnatal witri rak’atan / tsalaatsa raka’aatin lillaahi ta’aalaa.', niatTranslation: 'Aku berniat sholat sunnah Witir karena Allah Ta’ala.', summary: 'Penutup sholat malam dengan jumlah rakaat ganjil.' },
  { id: 'istikharah', group: 'sunnah', name: 'Sholat Istikharah', rakaat: '2 Rakaat', time: 'Kapan saja selain waktu terlarang', niatArabic: 'أُصَلِّي سُنَّةَ الْاِسْتِخَارَةِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى', niatLatin: 'Ushallii sunnatal istikhaarati rak’ataini lillaahi ta’aalaa.', niatTranslation: 'Aku berniat sholat sunnah Istikharah dua rakaat karena Allah Ta’ala.', summary: 'Memohon petunjuk pilihan terbaik dari Allah saat menghadapi keputusan penting.' },
  { id: 'taubat', group: 'sunnah', name: 'Sholat Taubat', rakaat: '2 Rakaat', time: 'Kapan saja saat bertaubat', niatArabic: 'أُصَلِّي سُنَّةَ التَّوْبَةِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى', niatLatin: 'Ushallii sunnatat-taubati rak’ataini lillaahi ta’aalaa.', niatTranslation: 'Aku berniat sholat sunnah Taubat dua rakaat karena Allah Ta’ala.', summary: 'Dilakukan dengan penyesalan tulus dan istighfar memohon ampunan Allah.' },
  { id: 'hajat', group: 'sunnah', name: 'Sholat Hajat', rakaat: '2 Rakaat', time: 'Malam atau siang hari', niatArabic: 'أُصَلِّي سُنَّةَ الْحَاجَةِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى', niatLatin: 'Ushallii sunnatal haajati rak’ataini lillaahi ta’aalaa.', niatTranslation: 'Aku berniat sholat sunnah Hajat dua rakaat karena Allah Ta’ala.', summary: 'Memohon kepada Allah agar dimudahkan hajat dunia maupun akhirat.' },
  { id: 'idul', group: 'sunnah', name: 'Sholat Idul Fitri & Idul Adha', rakaat: '2 Rakaat', time: 'Pagi 1 Syawal & 10 Dzulhijjah', niatArabic: 'أُصَلِّي سُنَّةً لِعِيدِ الْفِطْرِ / الْأَضْحَى رَكْعَتَيْنِ لِلَّهِ تَعَالَى', niatLatin: 'Ushallii sunnatan li’iidil fithri / li’iidil adh-haa rak’ataini lillaahi ta’aalaa.', niatTranslation: 'Aku berniat sholat sunnah Idul Fitri / Idul Adha dua rakaat karena Allah Ta’ala.', summary: '7 takbir di rakaat pertama dan 5 takbir di rakaat kedua setelah takbiratul ihram, disusul khutbah.' },
  // Sholat Insidental
  {
    id: 'jenazah', group: 'insidental', name: 'Sholat Jenazah', rakaat: '4 Takbir (tanpa ruku’/sujud)', time: 'Saat ada jenazah muslim',
    summary: 'Fardhu kifayah. Ketuk untuk memilih Jenazah Laki-laki atau Perempuan agar bacaan & dhamir otomatis tepat.',
    isJenazahFlow: true, isGhaib: false,
  },
  {
    id: 'ghaib', group: 'insidental', name: 'Sholat Ghaib', rakaat: '4 Takbir (tanpa ruku’/sujud)', time: 'Untuk jenazah yang berada di tempat jauh',
    summary: 'Tata cara sama seperti sholat jenazah namun jenazah tidak di hadapan mushalli. Ketuk untuk memilih jenis jenazah.',
    isJenazahFlow: true, isGhaib: true,
  },
  {
    id: 'gerhana', group: 'insidental', name: 'Sholat Gerhana (Kusuf/Khusuf)', rakaat: '2 Rakaat (4 ruku’)', time: 'Selama terjadi gerhana matahari/bulan',
    niatArabic: 'أُصَلِّي سُنَّةً لِكُسُوفِ الشَّمْسِ / لِخُسُوفِ الْقَمَرِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى',
    niatLatin: 'Ushallii sunnatan likusuufisy-syamsi / likhusuufil qamari rak’ataini lillaahi ta’aalaa.',
    niatTranslation: 'Aku berniat sholat sunnah gerhana matahari/bulan dua rakaat karena Allah Ta’ala.',
    summary: 'Tiap rakaat memiliki 2 kali berdiri, 2 kali membaca Al-Fatihah, dan 2 kali ruku’.',
  },
  {
    id: 'istisqa', group: 'insidental', name: 'Sholat Istisqa', rakaat: '2 Rakaat', time: 'Saat kemarau panjang memohon hujan',
    niatArabic: 'أُصَلِّي سُنَّةَ الْاِسْتِسْقَاءِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى',
    niatLatin: 'Ushallii sunnatal istisqaa-i rak’ataini lillaahi ta’aalaa.',
    niatTranslation: 'Aku berniat sholat sunnah Istisqa dua rakaat karena Allah Ta’ala.',
    summary: 'Dilaksanakan berjamaah di lapangan terbuka dengan kerendahan hati memohon turunnya hujan berkah.',
  },
];

export const SHOLAT_RUKUN_READINGS: GuideStep[] = [
  { id: 'sh-1', step: 1, title: 'Takbiratul Ihram', summary: 'Mengangkat kedua tangan sejajar bahu/telinga sambil bertakbir.', arabic: 'اللَّهُ أَكْبَرُ', latin: 'Allaahu akbar', translation: 'Allah Mahabesar.' },
  { id: 'sh-2', step: 2, title: 'Al-Fatihah', summary: 'Rukun wajib pada setiap rakaat sholat.', arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', latin: 'Alhamdulillaahi rabbil ‘aalamiin...', translation: 'Segala puji bagi Allah, Tuhan seluruh alam...' },
  { id: 'sh-3', step: 3, title: 'Ruku’ & Tuma’ninah', summary: 'Membungkuk lurus dengan tangan memegang lutut.', arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ', latin: 'Subhaana rabbiyal ‘azhiimi wa bihamdih (3×)', translation: 'Mahasuci Tuhanku Yang Mahaagung dan segala puji bagi-Nya.' },
  { id: 'sh-4', step: 4, title: 'I’tidal', summary: 'Bangkit tegak kembali dengan tenang.', arabic: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ · رَبَّنَا وَلَكَ الْحَمْدُ', latin: 'Sami’allaahu liman hamidah · Rabbanaa wa lakal hamd', translation: 'Allah mendengar orang yang memuji-Nya. Bagi-Mu segala puji.' },
  { id: 'sh-5', step: 5, title: 'Sujud Dua Kali', summary: 'Menempelkan 7 anggota sujud dengan tuma’ninah.', arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ', latin: 'Subhaana rabbiyal a’laa wa bihamdih (3×)', translation: 'Mahasuci Tuhanku Yang Mahatinggi dan segala puji bagi-Nya.' },
  { id: 'sh-6', step: 6, title: 'Duduk Antara Dua Sujud', summary: 'Duduk tenang membaca doa ampunan.', arabic: 'رَبِّ اغْفِرْ لِي وَارْحَمْنِي وَاجْبُرْنِي وَارْفَعْنِي وَارْزُقْنِي وَاهْدِنِي وَعَافِنِي وَاعْفُ عَنِّي', latin: 'Rabbighfir lii warhamnii wajburnii warfa’nii warzuqnii wahdinii wa ‘aafinii wa’fu ‘annii', translation: 'Ya Tuhanku ampuni aku, rahmati, cukupi, angkat derajatku, beri rezeki, petunjuk, kesehatan, dan maafkan aku.' },
  { id: 'sh-7', step: 7, title: 'Tasyahud Akhir & Shalawat', summary: 'Membaca tahiyat lengkap dan shalawat Ibrahimiyah.', arabic: 'التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ', latin: 'At-tahiyyaatul mubaarakaatush-shalawaatuth-thayyibaatu lillaah...', translation: 'Segala kehormatan, keberkahan, shalawat, dan kebaikan adalah milik Allah.' },
  { id: 'sh-8', step: 8, title: 'Salam', summary: 'Menoleh ke kanan lalu ke kiri mengucapkan salam.', arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ', latin: 'Assalaamu ‘alaikum wa rahmatullaah', translation: 'Semoga keselamatan dan rahmat Allah atas kalian.' },
];

export function getJenazahPrayerDetails(gender: 'laki' | 'perempuan', isGhaib: boolean) {
  const isMale = gender === 'laki';
  const title = `${isGhaib ? 'Sholat Ghaib' : 'Sholat Jenazah'} — Jenazah ${isMale ? 'Laki-laki' : 'Perempuan'}`;
  const imamPos = isMale
    ? 'Posisi Imam: Berdiri sejajar dengan kepala jenazah laki-laki.'
    : 'Posisi Imam: Berdiri sejajar dengan pinggang (tengah badan) jenazah perempuan.';

  const niatArabic = isGhaib
    ? isMale
      ? 'أُصَلِّي عَلَى الْمَيِّتِ الْغَائِبِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ لِلَّهِ تَعَالَى'
      : 'أُصَلِّي عَلَى الْمَيِّتَةِ الْغَائِبَةِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ لِلَّهِ تَعَالَى'
    : isMale
    ? 'أُصَلِّي عَلَى هَٰذَا الْمَيِّتِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ لِلَّهِ تَعَالَى'
    : 'أُصَلِّي عَلَى هَٰذِهِ الْمَيِّتَةِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ لِلَّهِ تَعَالَى';

  const niatLatin = isGhaib
    ? isMale
      ? 'Ushallii ‘alal mayyitil ghaa-ibi arba’a takbiiraatin fardhal kifaayati lillaahi ta’aalaa.'
      : 'Ushallii ‘alal mayyitatil ghaa-ibati arba’a takbiiraatin fardhal kifaayati lillaahi ta’aalaa.'
    : isMale
    ? 'Ushallii ‘alaa haadzal mayyiti arba’a takbiiraatin fardhal kifaayati lillaahi ta’aalaa.'
    : 'Ushallii ‘alaa haadzihil mayyitati arba’a takbiiraatin fardhal kifaayati lillaahi ta’aalaa.';

  const takbir3Arabic = isMale
    ? 'اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ'
    : 'اللَّهُمَّ اغْفِرْ لَهَا وَارْحَمْهَا وَعَافِهَا وَاعْفُ عَنْهَا';
  const takbir3Latin = isMale
    ? 'Allaahummaghfir lahu warhamhu wa ‘aafihi wa’fu ‘anhu.'
    : 'Allaahummaghfir lahaa warhamhaa wa ‘aafihaa wa’fu ‘anhaa.';

  const takbir4Arabic = isMale
    ? 'اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهُ وَلَا تَفْتِنَّا بَعْدَهُ وَاغْفِرْ لَنَا وَلَهُ'
    : 'اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهَا وَلَا تَفْتِنَّا بَعْدَهَا وَاغْفِرْ لَنَا وَلَهَا';
  const takbir4Latin = isMale
    ? 'Allaahumma laa tahrimnaa ajrahu wa laa taftinnaa ba’dahu waghfir lanaa wa lahu.'
    : 'Allaahumma laa tahrimnaa ajrahaa wa laa taftinnaa ba’dahaa waghfir lanaa wa lahaa.';

  return { title, imamPos, niatArabic, niatLatin, takbir3Arabic, takbir3Latin, takbir4Arabic, takbir4Latin };
}

export interface JenazahStage {
  stage: number;
  id: string;
  title: string;
  summary: string;
  details: string[];
  niatMale?: { arabic: string; latin: string };
  niatFemale?: { arabic: string; latin: string };
  doa?: { title: string; arabic: string; latin: string; translation: string };
  showPracticeBtn?: boolean;
}

export const JENAZAH_STAGES: JenazahStage[] = [
  {
    stage: 1,
    id: 'mandi',
    title: 'Memandikan Jenazah',
    summary: 'Wajib dilakukan dengan penuh adab, menjaga aurat, dan membasuh seluruh tubuh secara ganjil (3× atau 5×).',
    details: [
      'Syarat yang memandikan: Muslim, berakal, baligh, amanah, dan sesama jenis (kecuali suami/istri).',
      'Alat yang disiapkan: Air bersih, daun bidara/sabun, kapur barus, sarung tangan, kain penutup aurat, dan handuk.',
      'Langkah: Tutup aurat, bersihkan kotoran, wudhukan jenazah, basuh kepala hingga kaki dari kanan lalu kiri secara ganjil (bilasan terakhir campur kapur barus).',
    ],
    niatMale: { arabic: 'نَوَيْتُ الْغُسْلَ أَدَاءً عَنْ هَٰذَا الْمَيِّتِ لِلَّهِ تَعَالَى', latin: 'Nawaitul ghusla adaa-an ‘an haadzal mayyiti lillaahi ta’aalaa.' },
    niatFemale: { arabic: 'نَوَيْتُ الْغُسْلَ أَدَاءً عَنْ هَٰذِهِ الْمَيِّتَةِ لِلَّهِ تَعَالَى', latin: 'Nawaitul ghusla adaa-an ‘an haadzihil mayyitati lillaahi ta’aalaa.' },
  },
  {
    stage: 2,
    id: 'kafan',
    title: 'Mengkafani Jenazah',
    summary: 'Membungkus jenazah dengan kain putih bersih yang telah diberi wewangian secukupnya.',
    details: [
      'Laki-laki: 3 lapis kain kafan putih yang menutupi seluruh tubuh.',
      'Perempuan: 5 lapis kain (kain basahan/sarung, baju kurung, kerudung kepala, dan 2 lembar kain pembungkus luar).',
      'Urutan: Bentangkan tali pengikat (5–7 tali), susun lapisan kafan yang ditaburi kapur barus, letakkan jenazah, tutup lipatan satu per satu, lalu ikat simpul di sisi kiri.',
    ],
  },
  {
    stage: 3,
    id: 'sholat',
    title: 'Menyolatkan Jenazah',
    summary: 'Fardhu kifayah dengan 4 takbir tanpa ruku’ dan sujud: (1) Al-Fatihah, (2) Shalawat Ibrahimiyah, (3) Doa jenazah, (4) Doa penutup & Salam.',
    details: [
      'Berdiri menghadap kiblat di belakang imam dengan shaf ganjil bila memungkinkan.',
      'Dhamir doa menyesuaikan jenis kelamin jenazah (-hu untuk laki-laki, -haa untuk perempuan).',
    ],
    showPracticeBtn: true,
  },
  {
    stage: 4,
    id: 'kubur',
    title: 'Menguburkan Jenazah',
    summary: 'Memasukkan jenazah ke liang lahat menghadap kiblat, melepas tali kafan, menutup tanah, dan mendoakan keteguhannya.',
    details: [
      'Turunkan jenazah dari arah kaki kubur sambil membaca doa meletakkan jenazah.',
      'Miringkan badan ke sisi kanan menghadap arah kiblat, buka simpul tali kafan.',
      'Setelah ditutup tanah, berdiri sejenak mendoakan ampunan dan keteguhan dalam menjawab pertanyaan kubur.',
    ],
    doa: {
      title: 'Doa Saat Meletakkan Jenazah ke Liang Lahat',
      arabic: 'بِسْمِ اللَّهِ وَعَلَى مِلَّةِ رَسُولِ اللَّهِ',
      latin: 'Bismillaahi wa ‘alaa millati rasuulillaah.',
      translation: 'Dengan nama Allah dan di atas agama Rasulullah ﷺ.',
    },
  },
];

export const UMROH_STEPS: GuideStep[] = [
  { id: 'um-1', step: 1, title: 'Ihram & Miqat', summary: 'Mandi sunnah, mengenakan pakaian ihram, niat umroh di miqat, lalu memperbanyak bacaan Talbiyah.', arabic: 'لَبَّيْكَ اللَّهُمَّ عُمْرَةً · لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ', latin: 'Labbaikallaahumma ‘umratan · Labbaikallaahumma labbaik, laa syariika laka labbaik', translation: 'Aku penuhi panggilan-Mu ya Allah untuk berumroh. Tiada sekutu bagi-Mu.' },
  { id: 'um-2', step: 2, title: 'Thawaf 7 Putaran', summary: 'Mengelilingi Ka’bah 7 kali berlawanan arah jarum jam dimulai dan diakhiri sejajar Hajar Aswad.', arabic: 'بِسْمِ اللَّهِ وَاللَّهُ أَكْبَرُ', latin: 'Bismillaahi wallaahu akbar', translation: 'Dengan nama Allah dan Allah Mahabesar.' },
  { id: 'um-3', step: 3, title: 'Sholat di Maqam Ibrahim & Minum Zamzam', summary: 'Setelah thawaf, sholat sunnah 2 rakaat di belakang Maqam Ibrahim lalu minum air Zamzam disertai doa.', arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا وَاسِعًا وَشِفَاءً مِنْ كُلِّ دَاءٍ', latin: 'Allaahumma innii as-aluka ‘ilman naafi’an wa rizqan waasi’an wa syifaa-an min kulli daa-in', translation: 'Ya Allah, aku memohon ilmu bermanfaat, rezeki luas, dan kesembuhan dari segala penyakit.' },
  { id: 'um-4', step: 4, title: "Sa'i Shafa–Marwah 7 Kali", summary: 'Berjalan 7 lintasan dari bukit Shafa menuju Marwah dengan dzikir dan doa (berakhir di Marwah).', arabic: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ', latin: 'Innash-shafaa wal-marwata min sya’aa-irillaah', translation: 'Sesungguhnya Shafa dan Marwah adalah sebagian dari syiar Allah.' },
  { id: 'um-5', step: 5, title: 'Tahallul', summary: 'Mencukur rambut (pendek merata/gundul bagi laki-laki, sepanjang ruas jari bagi perempuan) sebagai penanda selesai umroh.', notes: ['Setelah tahallul, seluruh larangan ihram telah selesai.'] },
];

export const THAWAF_LAP_DUAS = [
  'Putaran 1: Subhaanallaahi walhamdulillaahi wa laa ilaaha illallaahu wallaahu akbar.',
  'Putaran 2: Rabbanaa aatinaa fid-dunyaa hasanatan wa fil-aakhirati hasanatan wa qinaa ‘adzaaban-naar.',
  'Putaran 3: Allaahumma innii a’uudzu bika minasy-syakki wasy-syirki wasy-syiqaaqi wan-nifaaq.',
  'Putaran 4: Allaahummaj’alhu hajjan/‘umratan mabruuran wa sa’yan masykuuran wa dzanban maghfuuraa.',
  'Putaran 5: Allaahumma azhillanii tahta zhilli ‘arsyika yauma laa zhilla illaa zhilluka.',
  'Putaran 6: Allaahumma inna laka ‘alayya huquuqan katsiiratan faghfir lii warhamnii.',
  'Putaran 7: Allaahumma innii as-aluka iimaanan kaamilan wa yaqiinan shaadiqan wa rizqan waasi’aa.',
];

export const TANAH_SUCI_DOAS = [
  { title: 'Doa Melihat Ka’bah', arabic: 'اللَّهُمَّ زِدْ هَٰذَا الْبَيْتَ تَشْرِيفًا وَتَعْظِيمًا وَتَكْرِيمًا وَمَهَابَةً', latin: 'Allaahumma zid haadzal baita tasyriifan wa ta’zhiiman wa takriiman wa mahaabah.', translation: 'Ya Allah, tambahkanlah kemuliaan, keagungan, kehormatan, dan kewibawaan pada Baitullah ini.' },
  { title: 'Doa di Antara Rukun Yamani & Hajar Aswad', arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', latin: 'Rabbanaa aatinaa fid-dunyaa hasanatan wa fil-aakhirati hasanatan wa qinaa ‘adzaaban-naar.', translation: 'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat serta lindungilah kami dari siksa neraka.' },
  { title: 'Doa Minum Air Zamzam', arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا وَاسِعًا وَشِفَاءً مِنْ كُلِّ دَاءٍ', latin: 'Allaahumma innii as-aluka ‘ilman naafi’an wa rizqan waasi’an wa syifaa-an min kulli daa-in.', translation: 'Ya Allah, aku memohon ilmu bermanfaat, rezeki luas, dan kesembuhan dari segala penyakit.' },
];
