import type { CityInfo, LevelTier, BadgeItem, PrayerMethod } from '../types';

export const BRAND_LOGO_PATH = '/assets/aistudio/Lentera_Ibrahim_63f0a979.webp';

export interface PrayerMethodMeta {
  id: PrayerMethod;
  label: string;
  shortLabel: string;
  desc: string;
  aladhanCode: number;
}

export const PRAYER_METHODS: PrayerMethodMeta[] = [
  {
    id: 'kemenag',
    label: 'Kemenag RI',
    shortLabel: 'Kemenag RI',
    desc: 'Indonesia • Subuh 20°, Isya 18°, ihtiyat 2-3 menit',
    aladhanCode: 20,
  },
  {
    id: 'mwl',
    label: 'Muslim World League',
    shortLabel: 'MWL',
    desc: 'Eropa & umum • Subuh 18°, Isya 17°',
    aladhanCode: 3,
  },
  {
    id: 'umm-al-qura',
    label: 'Umm al-Qura',
    shortLabel: 'Umm al-Qura',
    desc: 'Arab Saudi • Subuh 18,5°, Isya 90 menit setelah Maghrib',
    aladhanCode: 4,
  },
  {
    id: 'jakim',
    label: 'JAKIM / MUIS',
    shortLabel: 'JAKIM / MUIS',
    desc: 'Malaysia & Singapura • Subuh 20°, Isya 18°',
    aladhanCode: 17,
  },
  {
    id: 'diyanet',
    label: 'Diyanet',
    shortLabel: 'Diyanet',
    desc: 'Turki • Subuh 18°, Isya 17°',
    aladhanCode: 13,
  },
  {
    id: 'isna',
    label: 'ISNA',
    shortLabel: 'ISNA',
    desc: 'Amerika Utara • Subuh 15°, Isya 15°',
    aladhanCode: 2,
  },
  {
    id: 'egypt',
    label: 'Mesir (Egyptian GAS)',
    shortLabel: 'Mesir (GAS)',
    desc: 'Mesir & Afrika • Subuh 19,5°, Isya 17,5°',
    aladhanCode: 5,
  },
  {
    id: 'moonsighting',
    label: 'Moonsighting Committee',
    shortLabel: 'Moonsighting',
    desc: 'Inggris & lintang tinggi • Penyesuaian musim',
    aladhanCode: 15,
  },
];

export function getPrayerMethodMeta(method: PrayerMethod): PrayerMethodMeta {
  return PRAYER_METHODS.find((m) => m.id === method) ?? PRAYER_METHODS[0];
}

export const CITIES: CityInfo[] = [
  // Sumatera & Aceh
  { id: 'banda-aceh', name: 'Banda Aceh', region: 'Aceh', country: 'Indonesia', countryCode: 'ID', lat: 5.5483, lng: 95.3238, timezone: 'Asia/Jakarta' },
  { id: 'lhokseumawe', name: 'Lhokseumawe', region: 'Aceh', country: 'Indonesia', countryCode: 'ID', lat: 5.1801, lng: 97.1507, timezone: 'Asia/Jakarta' },
  { id: 'medan', name: 'Medan', region: 'Sumatera Utara', country: 'Indonesia', countryCode: 'ID', lat: 3.5952, lng: 98.6722, timezone: 'Asia/Jakarta' },
  { id: 'tanjungbalai', name: 'Tanjungbalai', region: 'Sumatera Utara', country: 'Indonesia', countryCode: 'ID', lat: 2.9667, lng: 99.8, timezone: 'Asia/Jakarta' },
  { id: 'pematangsiantar', name: 'Pematangsiantar', region: 'Sumatera Utara', country: 'Indonesia', countryCode: 'ID', lat: 2.9595, lng: 99.0687, timezone: 'Asia/Jakarta' },
  { id: 'binjai', name: 'Binjai', region: 'Sumatera Utara', country: 'Indonesia', countryCode: 'ID', lat: 3.6001, lng: 98.4854, timezone: 'Asia/Jakarta' },
  { id: 'tebing-tinggi', name: 'Tebing Tinggi', region: 'Sumatera Utara', country: 'Indonesia', countryCode: 'ID', lat: 3.3285, lng: 99.1625, timezone: 'Asia/Jakarta' },
  { id: 'padang', name: 'Padang', region: 'Sumatera Barat', country: 'Indonesia', countryCode: 'ID', lat: -0.9471, lng: 100.4172, timezone: 'Asia/Jakarta' },
  { id: 'pekanbaru', name: 'Pekanbaru', region: 'Riau', country: 'Indonesia', countryCode: 'ID', lat: 0.5071, lng: 101.4478, timezone: 'Asia/Jakarta' },
  { id: 'jambi', name: 'Jambi', region: 'Jambi', country: 'Indonesia', countryCode: 'ID', lat: -1.6101, lng: 103.6131, timezone: 'Asia/Jakarta' },
  { id: 'palembang', name: 'Palembang', region: 'Sumatera Selatan', country: 'Indonesia', countryCode: 'ID', lat: -2.9761, lng: 104.7754, timezone: 'Asia/Jakarta' },
  { id: 'bengkulu', name: 'Bengkulu', region: 'Bengkulu', country: 'Indonesia', countryCode: 'ID', lat: -3.7928, lng: 102.2608, timezone: 'Asia/Jakarta' },
  { id: 'bandar-lampung', name: 'Bandar Lampung', region: 'Lampung', country: 'Indonesia', countryCode: 'ID', lat: -5.3971, lng: 105.2668, timezone: 'Asia/Jakarta' },
  // Jawa & Bali
  { id: 'jakarta', name: 'Jakarta', region: 'DKI Jakarta', country: 'Indonesia', countryCode: 'ID', lat: -6.2088, lng: 106.8456, timezone: 'Asia/Jakarta' },
  { id: 'bogor', name: 'Bogor', region: 'Jawa Barat', country: 'Indonesia', countryCode: 'ID', lat: -6.5971, lng: 106.806, timezone: 'Asia/Jakarta' },
  { id: 'depok', name: 'Depok', region: 'Jawa Barat', country: 'Indonesia', countryCode: 'ID', lat: -6.4025, lng: 106.7942, timezone: 'Asia/Jakarta' },
  { id: 'bekasi', name: 'Bekasi', region: 'Jawa Barat', country: 'Indonesia', countryCode: 'ID', lat: -6.2383, lng: 106.9756, timezone: 'Asia/Jakarta' },
  { id: 'tangerang', name: 'Tangerang', region: 'Banten', country: 'Indonesia', countryCode: 'ID', lat: -6.1702, lng: 106.6403, timezone: 'Asia/Jakarta' },
  { id: 'bandung', name: 'Bandung', region: 'Jawa Barat', country: 'Indonesia', countryCode: 'ID', lat: -6.9175, lng: 107.6191, timezone: 'Asia/Jakarta' },
  { id: 'semarang', name: 'Semarang', region: 'Jawa Tengah', country: 'Indonesia', countryCode: 'ID', lat: -6.9932, lng: 110.4203, timezone: 'Asia/Jakarta' },
  { id: 'surakarta', name: 'Surakarta (Solo)', region: 'Jawa Tengah', country: 'Indonesia', countryCode: 'ID', lat: -7.5755, lng: 110.8243, timezone: 'Asia/Jakarta' },
  { id: 'yogyakarta', name: 'Yogyakarta', region: 'DI Yogyakarta', country: 'Indonesia', countryCode: 'ID', lat: -7.7956, lng: 110.3695, timezone: 'Asia/Jakarta' },
  { id: 'surabaya', name: 'Surabaya', region: 'Jawa Timur', country: 'Indonesia', countryCode: 'ID', lat: -7.2575, lng: 112.7521, timezone: 'Asia/Jakarta' },
  { id: 'malang', name: 'Malang', region: 'Jawa Timur', country: 'Indonesia', countryCode: 'ID', lat: -7.9666, lng: 112.6326, timezone: 'Asia/Jakarta' },
  { id: 'denpasar', name: 'Denpasar', region: 'Bali', country: 'Indonesia', countryCode: 'ID', lat: -8.6705, lng: 115.2126, timezone: 'Asia/Makassar' },
  { id: 'mataram', name: 'Mataram', region: 'Nusa Tenggara Barat', country: 'Indonesia', countryCode: 'ID', lat: -8.5833, lng: 116.1167, timezone: 'Asia/Makassar' },
  // Kalimantan, Sulawesi & Timur
  { id: 'pontianak', name: 'Pontianak', region: 'Kalimantan Barat', country: 'Indonesia', countryCode: 'ID', lat: -0.0263, lng: 109.3425, timezone: 'Asia/Pontianak' },
  { id: 'banjarmasin', name: 'Banjarmasin', region: 'Kalimantan Selatan', country: 'Indonesia', countryCode: 'ID', lat: -3.3186, lng: 114.5944, timezone: 'Asia/Makassar' },
  { id: 'balikpapan', name: 'Balikpapan', region: 'Kalimantan Timur', country: 'Indonesia', countryCode: 'ID', lat: -1.2379, lng: 116.8529, timezone: 'Asia/Makassar' },
  { id: 'samarinda', name: 'Samarinda', region: 'Kalimantan Timur', country: 'Indonesia', countryCode: 'ID', lat: -0.4948, lng: 117.1436, timezone: 'Asia/Makassar' },
  { id: 'makassar', name: 'Makassar', region: 'Sulawesi Selatan', country: 'Indonesia', countryCode: 'ID', lat: -5.1477, lng: 119.4327, timezone: 'Asia/Makassar' },
  { id: 'manado', name: 'Manado', region: 'Sulawesi Utara', country: 'Indonesia', countryCode: 'ID', lat: 1.4748, lng: 124.8421, timezone: 'Asia/Makassar' },
  { id: 'ambon', name: 'Ambon', region: 'Maluku', country: 'Indonesia', countryCode: 'ID', lat: -3.6954, lng: 128.1814, timezone: 'Asia/Jayapura' },
  { id: 'jayapura', name: 'Jayapura', region: 'Papua', country: 'Indonesia', countryCode: 'ID', lat: -2.5916, lng: 140.669, timezone: 'Asia/Jayapura' },
  // Malaysia
  { id: 'kuala-lumpur', name: 'Kuala Lumpur', region: 'Wilayah Persekutuan', country: 'Malaysia', countryCode: 'MY', lat: 3.139, lng: 101.6869, timezone: 'Asia/Kuala_Lumpur' },
  { id: 'penang', name: 'George Town', region: 'Pulau Pinang', country: 'Malaysia', countryCode: 'MY', lat: 5.4141, lng: 100.3288, timezone: 'Asia/Kuala_Lumpur' },
  { id: 'johor-bahru', name: 'Johor Bahru', region: 'Johor', country: 'Malaysia', countryCode: 'MY', lat: 1.4927, lng: 103.7414, timezone: 'Asia/Kuala_Lumpur' },
  { id: 'melaka', name: 'Melaka', region: 'Melaka', country: 'Malaysia', countryCode: 'MY', lat: 2.1896, lng: 102.2501, timezone: 'Asia/Kuala_Lumpur' },
  { id: 'shah-alam', name: 'Shah Alam', region: 'Selangor', country: 'Malaysia', countryCode: 'MY', lat: 3.0738, lng: 101.5183, timezone: 'Asia/Kuala_Lumpur' },
  { id: 'kota-kinabalu', name: 'Kota Kinabalu', region: 'Sabah', country: 'Malaysia', countryCode: 'MY', lat: 5.9804, lng: 116.0735, timezone: 'Asia/Kuala_Lumpur' },
  { id: 'kuching', name: 'Kuching', region: 'Sarawak', country: 'Malaysia', countryCode: 'MY', lat: 1.5533, lng: 110.3592, timezone: 'Asia/Kuala_Lumpur' },
  // Singapura
  { id: 'singapura', name: 'Singapura', region: 'Singapura', country: 'Singapura', countryCode: 'SG', lat: 1.3521, lng: 103.8198, timezone: 'Asia/Singapore' },
];

export const HIJRI_MONTHS_ID = [
  'Muharram',
  'Safar',
  'Rabiul Awal',
  'Rabiul Akhir',
  'Jumadil Awal',
  'Jumadil Akhir',
  'Rajab',
  "Sya'ban",
  'Ramadhan',
  'Syawal',
  'Dzulqaidah',
  'Dzulhijjah',
];

export interface IslamicMajorEvent {
  month: number; // 1..12
  day: number;
  title: string;
}

export const ISLAMIC_MAJOR_EVENTS: IslamicMajorEvent[] = [
  { month: 1, day: 1, title: 'Tahun Baru Islam' },
  { month: 1, day: 9, title: "Puasa Tasu'a" },
  { month: 1, day: 10, title: 'Hari Asyura' },
  { month: 3, day: 12, title: 'Maulid Nabi Muhammad SAW' },
  { month: 7, day: 27, title: "Isra Mi'raj" },
  { month: 8, day: 15, title: "Nisfu Sya'ban" },
  { month: 9, day: 1, title: 'Awal Ramadhan' },
  { month: 9, day: 17, title: "Nuzulul Qur'an" },
  { month: 10, day: 1, title: 'Hari Raya Idul Fitri' },
  { month: 12, day: 9, title: 'Puasa Arafah' },
  { month: 12, day: 10, title: 'Hari Raya Idul Adha' },
];

export const LEVEL_TIERS: LevelTier[] = [
  { level: 1, title: 'Penuntut Cahaya', minXp: 0, maxXp: 299, description: 'Baru memulai langkah kebaikan & membangun kebiasaan harian.', accent: '#64748B' },
  { level: 2, title: 'Pelajar Istiqomah', minXp: 300, maxXp: 699, description: 'Mulai rutin membaca Al-Qur\'an, doa, dan berdzikir setiap hari.', accent: '#0D9488' },
  { level: 3, title: 'Sahabat Qur\'an', minXp: 700, maxXp: 1299, description: 'Aktif menghafal dan menyusun ayat pendek Juz 30.', accent: '#1B5E4B' },
  { level: 4, title: 'Penjaga Wirid', minXp: 1300, maxXp: 2199, description: 'Tekun menjaga dzikir pagi-petang dan menguasai ilmu hadits.', accent: '#CA8A04' },
  { level: 5, title: 'Lentera Ilmu', minXp: 2200, maxXp: 3499, description: 'Konsisten dalam hafalan, tajwid, dan amalan sunnah.', accent: '#D97706' },
  { level: 6, title: 'Hafidz Teladan', minXp: 3500, maxXp: 99999, description: 'Mencapai puncak ketekunan belajar dan menginspirasi sesama.', accent: '#B45309' },
];

export function computeLevelFromXp(xp: number): LevelTier {
  for (let i = LEVEL_TIERS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_TIERS[i].minXp) return LEVEL_TIERS[i];
  }
  return LEVEL_TIERS[0];
}

export const ACHIEVEMENT_BADGES: BadgeItem[] = [
  {
    id: 'langkah-pertama',
    title: 'Langkah Pertama',
    description: 'Menyelesaikan 1 surah pertama di Susun Kalam.',
    requirement: 'Selesai ≥ 1 surah',
    color: '#1B5E4B',
    unlocked: (p) => p.completedSurahs.length >= 1,
  },
  {
    id: 'penghafal-tekun',
    title: 'Penghafal Tekun',
    description: 'Menyelesaikan 5 surah di permainan Susun Kalam.',
    requirement: 'Selesai ≥ 5 surah',
    color: '#0F766E',
    unlocked: (p) => p.completedSurahs.length >= 5,
  },
  {
    id: 'ahli-tasbih',
    title: 'Ahli Tasbih',
    description: 'Mengumpulkan total 100 bacaan dzikir & tasbih.',
    requirement: 'Total dzikir ≥ 100',
    color: '#CA8A04',
    unlocked: (p) => p.tasbihTotal >= 100,
  },
  {
    id: 'cerdas-hadits',
    title: 'Cerdas Hadits',
    description: 'Meraih akurasi minimal 80% pada Kuis Hadits.',
    requirement: 'Skor hadits ≥ 80%',
    color: '#B45309',
    unlocked: (p) => p.haditsBestScore >= 80,
  },
  {
    id: 'pembaca-setia',
    title: 'Pembaca Setia',
    description: 'Menyimpan minimal 1 penanda ayat favorit Al-Qur\'an.',
    requirement: 'Bookmark ≥ 1 ayat',
    color: '#2563EB',
    unlocked: (p) => p.bookmarks.length >= 1,
  },
  {
    id: 'cahaya-xp',
    title: 'Lentera Emas',
    description: 'Mengumpulkan minimal 500 XP dari seluruh aktivitas.',
    requirement: 'Total ≥ 500 XP',
    color: '#D97706',
    unlocked: (p) => p.xp >= 500,
  },
];

export interface SurahSummary {
  number: number;
  name: string;
  arabicName: string;
  ayahCount: number;
  meaning: string;
  revelation: 'Makkiyah' | 'Madaniyah';
}

export const JUZ_30_SURAHS: SurahSummary[] = [
  { number: 78, name: "An-Naba'", arabicName: 'النبأ', ayahCount: 40, meaning: 'Berita Besar', revelation: 'Makkiyah' },
  { number: 79, name: "An-Nazi'at", arabicName: 'النازعات', ayahCount: 46, meaning: 'Malaikat yang Mencabut', revelation: 'Makkiyah' },
  { number: 80, name: 'Abasa', arabicName: 'عبس', ayahCount: 42, meaning: 'Ia Bermuka Masam', revelation: 'Makkiyah' },
  { number: 81, name: 'At-Takwir', arabicName: 'التكوير', ayahCount: 29, meaning: 'Menggulung', revelation: 'Makkiyah' },
  { number: 82, name: 'Al-Infitar', arabicName: 'الانفطار', ayahCount: 19, meaning: 'Terbelah', revelation: 'Makkiyah' },
  { number: 83, name: 'Al-Mutaffifin', arabicName: 'المطففين', ayahCount: 36, meaning: 'Orang-Orang Curang', revelation: 'Makkiyah' },
  { number: 84, name: 'Al-Insyiqaq', arabicName: 'الانشقاق', ayahCount: 25, meaning: 'Terbelah', revelation: 'Makkiyah' },
  { number: 85, name: 'Al-Buruj', arabicName: 'البروج', ayahCount: 22, meaning: 'Gugusan Bintang', revelation: 'Makkiyah' },
  { number: 86, name: 'At-Tariq', arabicName: 'الطارق', ayahCount: 17, meaning: 'Yang Datang di Malam Hari', revelation: 'Makkiyah' },
  { number: 87, name: "Al-A'la", arabicName: 'الأعلى', ayahCount: 19, meaning: 'Yang Paling Tinggi', revelation: 'Makkiyah' },
  { number: 88, name: 'Al-Gasyiyah', arabicName: 'الغاشية', ayahCount: 26, meaning: 'Hari Pembalasan', revelation: 'Makkiyah' },
  { number: 89, name: 'Al-Fajr', arabicName: 'الفجر', ayahCount: 30, meaning: 'Fajar', revelation: 'Makkiyah' },
  { number: 90, name: 'Al-Balad', arabicName: 'البلد', ayahCount: 20, meaning: 'Negeri', revelation: 'Makkiyah' },
  { number: 91, name: 'Asy-Syams', arabicName: 'الشمس', ayahCount: 15, meaning: 'Matahari', revelation: 'Makkiyah' },
  { number: 92, name: 'Al-Lail', arabicName: 'الليل', ayahCount: 21, meaning: 'Malam', revelation: 'Makkiyah' },
  { number: 93, name: 'Ad-Duha', arabicName: 'الضحى', ayahCount: 11, meaning: 'Waktu Dhuha', revelation: 'Makkiyah' },
  { number: 94, name: 'Al-Insyirah', arabicName: 'الشرح', ayahCount: 8, meaning: 'Melapangkan', revelation: 'Makkiyah' },
  { number: 95, name: 'At-Tin', arabicName: 'التين', ayahCount: 8, meaning: 'Buah Tin', revelation: 'Makkiyah' },
  { number: 96, name: "Al-'Alaq", arabicName: 'العلق', ayahCount: 19, meaning: 'Segumpal Darah', revelation: 'Makkiyah' },
  { number: 97, name: 'Al-Qadr', arabicName: 'القدر', ayahCount: 5, meaning: 'Kemuliaan', revelation: 'Makkiyah' },
  { number: 98, name: 'Al-Bayyinah', arabicName: 'البينة', ayahCount: 8, meaning: 'Bukti yang Nyata', revelation: 'Madaniyah' },
  { number: 99, name: 'Az-Zalzalah', arabicName: 'الزلزلة', ayahCount: 8, meaning: 'Guncangan', revelation: 'Madaniyah' },
  { number: 100, name: "Al-'Adiyat", arabicName: 'العاديات', ayahCount: 11, meaning: 'Kuda Perang', revelation: 'Makkiyah' },
  { number: 101, name: "Al-Qari'ah", arabicName: 'القارعة', ayahCount: 11, meaning: 'Hari Kiamat', revelation: 'Makkiyah' },
  { number: 102, name: 'At-Takasur', arabicName: 'التكاثر', ayahCount: 8, meaning: 'Bermegah-Megahan', revelation: 'Makkiyah' },
  { number: 103, name: "Al-'Asr", arabicName: 'العصر', ayahCount: 3, meaning: 'Masa', revelation: 'Makkiyah' },
  { number: 104, name: 'Al-Humazah', arabicName: 'الهمزة', ayahCount: 9, meaning: 'Pengumpat', revelation: 'Makkiyah' },
  { number: 105, name: 'Al-Fil', arabicName: 'الفيل', ayahCount: 5, meaning: 'Gajah', revelation: 'Makkiyah' },
  { number: 106, name: 'Quraisy', arabicName: 'قريش', ayahCount: 4, meaning: 'Suku Quraisy', revelation: 'Makkiyah' },
  { number: 107, name: "Al-Ma'un", arabicName: 'الماعون', ayahCount: 7, meaning: 'Barang Berguna', revelation: 'Makkiyah' },
  { number: 108, name: 'Al-Kausar', arabicName: 'الكوثر', ayahCount: 3, meaning: 'Nikmat Berlimpah', revelation: 'Makkiyah' },
  { number: 109, name: 'Al-Kafirun', arabicName: 'الكافرون', ayahCount: 6, meaning: 'Orang-Orang Kafir', revelation: 'Makkiyah' },
  { number: 110, name: 'An-Nasr', arabicName: 'النصر', ayahCount: 3, meaning: 'Pertolongan', revelation: 'Madaniyah' },
  { number: 111, name: 'Al-Lahab', arabicName: 'المسد', ayahCount: 5, meaning: 'Gejolak Api', revelation: 'Makkiyah' },
  { number: 112, name: 'Al-Ikhlas', arabicName: 'الإخلاص', ayahCount: 4, meaning: 'Keesaan Allah', revelation: 'Makkiyah' },
  { number: 113, name: 'Al-Falaq', arabicName: 'الفلق', ayahCount: 5, meaning: 'Waktu Subuh', revelation: 'Makkiyah' },
  { number: 114, name: 'An-Nas', arabicName: 'الناس', ayahCount: 6, meaning: 'Manusia', revelation: 'Makkiyah' },
];

export const CHANGELOG_ITEMS = [
  {
    version: '1.0.0',
    date: 'Rilis Perdana',
    title: 'Selamat datang di Lentera Ibrahim',
    highlights: [
      'Jadwal sholat real-time dari API Aladhan (Kemenag RI & JAKIM) dengan pilihan kota Indonesia & Malaysia.',
      'Permainan hafalan Susun Kalam untuk surah-surah pilihan Juz 30 lengkap dengan popup bintang 3D, konfeti, dan XP.',
      'Mushaf Al-Qur\'an digital dengan terjemahan Bahasa Indonesia, penanda bacaan, dan kontrol ukuran huruf Arab.',
      'Iqra & Tajwid interaktif, 9 kategori Doa Harian, Dzikir Pagi/Petang & Tasbih Digital, serta Kuis Hadits.',
      'Panduan Ramadhan (Imsakiyah, Khatam & Qadha), Arah Kiblat dengan Ka\'bah 3D, Panduan Umroh, Sholat & Jenazah.',
      'Progres belajar, XP, dan penanda bacaan tersimpan otomatis di perangkat ini tanpa wajib membuat akun.',
    ],
  },
];
