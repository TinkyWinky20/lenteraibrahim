export type PageId =
  | 'beranda'
  | 'susun-kalam'
  | 'quran'
  | 'iqra'
  | 'doa'
  | 'dzikir'
  | 'kuis-hadits'
  | 'ramadhan'
  | 'kiblat'
  | 'umroh'
  | 'sholat'
  | 'jenazah'
  | 'kisah-nabi'
  | 'kisah-sahabat'
  | 'support'
  | 'progres'
  | 'profil'
  | 'pengaturan';

export type PrayerMethod =
  | 'kemenag'
  | 'mwl'
  | 'umm-al-qura'
  | 'jakim'
  | 'muis'
  | 'diyanet'
  | 'isna'
  | 'egypt'
  | 'moonsighting';
export type UiLanguage = 'id' | 'ms';
export type PastelTheme = 'sand' | 'mint' | 'sky' | 'rose';

export interface CityInfo {
  id: string;
  name: string;
  region: string;
  country: 'Indonesia' | 'Malaysia' | 'Singapura' | 'Lainnya';
  countryCode: string;
  lat: number;
  lng: number;
  timezone: string;
  /** Only present for a measured position, not a selected city centre. */
  accuracy?: number;
  measuredAt?: number;
  addressResolved?: boolean;
}

export interface PrayerTimesData {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  hijriDay: number;
  hijriMonth: number;
  hijriMonthName: string;
  hijriYear: string;
  isFallback?: boolean;
}

export interface QadhaItem {
  id: string;
  date: string;
  note: string;
  done: boolean;
}

export interface DzikirDayRecord {
  date: string; // YYYY-MM-DD
  label: string; // Sen, Sel, ...
  count: number;
}

export interface UserAccount {
  name: string;
  email: string;
  provider: 'guest' | 'firebase';
  syncedAt?: string;
}

export interface BookmarkItem {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  arabic: string;
  translation: string;
}

export interface QuranPrefs {
  mushaf: 'utsmani' | 'kemenag';
  arabicFont: 'amiri' | 'scheherazade';
  readMode: 'daftar' | 'fokus' | 'mushaf';
  showTajwid: boolean;
  showLatin: boolean;
  showTranslation: boolean;
}

export interface UserSettings {
  cityId: string;
  locationMode?: 'auto' | 'manual';
  gpsCity?: CityInfo | null;
  methodAuto?: boolean;
  method: PrayerMethod;
  language: UiLanguage;
  pastelTheme: PastelTheme;
  arabicSize: 'sm' | 'md' | 'lg';
  soundEnabled: boolean;
  confettiEnabled: boolean;
  prayerReminder: boolean;
  quranPrefs: QuranPrefs;
}

export interface DoaLastState {
  categoryId: string | null;
  doaId: string | null;
}

export interface CustomTasbihPreset {
  id: string;
  label: string;
  arabic: string;
  latin: string;
  meaning: string;
}

export interface DzikirLastState {
  tab: 'hub' | 'pagi' | 'petang' | 'sholat' | 'wirid' | 'tasbih';
  presetId: string;
  customPhrase: string;
  customPresets?: CustomTasbihPreset[];
  target: number; // 0 = Bebas
  tasbihCount: number;
  itemCounts: Record<string, number>;
}

export interface SholatLastState {
  tab: 'wajib' | 'sunnah' | 'insidental';
  selectedId: string | null;
  jenazahGender: 'laki' | 'perempuan' | null;
}

export type SusunKalamModeKey = 'mode1' | 'mode2';

export interface SusunKalamModeProgress {
  completedAyat: number[];
  lastAyat: number;
  stars: number;
  isFinished: boolean;
}

export interface SusunKalamSurahProgress {
  mode1: SusunKalamModeProgress;
  mode2: SusunKalamModeProgress;
}

export type SusunKalamProgressMap = Record<number, SusunKalamSurahProgress>;

export interface UserProgress {
  user: UserAccount;
  xp: number;
  level: number;
  completedSurahs: number[];
  inProgressSurahs: number[];
  susunKalamProgress?: SusunKalamProgressMap;
  susunKalamLastMission?: {
    surahNumber: number;
    surahName: string;
    mode: SusunKalamModeKey;
    currentAyah: number;
    totalAyahs: number;
  };
  quranLastRead: { surahNumber: number; surahName: string; ayahNumber: number } | null;
  bookmarks: BookmarkItem[];
  favoriteDoas: string[];
  dzikirHistory: DzikirDayRecord[];
  tasbihTotal: number;
  haditsQuizzesDone: number;
  haditsBestScore: number;
  haditsBestPoints?: number;
  haditsMaxCombo?: number;
  haditsLastRead?: Record<string, { number: number; updatedAt: string }>;
  iqraQuizzesDone: number;
  iqraBestScore: number;
  iqraMastered: Record<number, number[]>;
  iqraLastPos: { jilid: number; index: number };
  doaLastState: DoaLastState;
  dzikirLastState: DzikirLastState;
  sholatLastState: SholatLastState;
  jenazahActiveStage: number;
  qadhaList: QadhaItem[];
  khatamJuz: number[];
  khatamMultiplier: 1 | 2 | 3;
  ramadhanTracker?: {
    activeDay: number;
    completedByDay: Record<number, string[]>;
    customItems: { id: string; label: string }[];
    khatamPages?: number;
  };
  umrohChecks: string[];
  jenazahChecks: string[];
  comingSoonNotify: string[];
  settings: UserSettings;
  streakDays: number;
  lastActiveDate: string;
}

export interface LevelTier {
  level: number;
  title: string;
  minXp: number;
  maxXp: number;
  description: string;
  accent: string;
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  requirement: string;
  color: string;
  unlocked: (progress: UserProgress) => boolean;
}

export interface ResultPopupState {
  open: boolean;
  title: string;
  subtitle: string;
  accuracy: number;
  xpEarned: number;
  heartsLeft: number;
  maxHearts?: number;
  primaryLabel?: string;
  secondaryLabel?: string;
  tertiaryLabel?: string;
  onPrimary?: () => void;
  onSecondary?: () => void;
  onTertiary?: () => void;
}
