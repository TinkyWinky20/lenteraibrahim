import type {
  UserProgress,
  DzikirDayRecord,
  SusunKalamModeProgress,
  SusunKalamSurahProgress,
  SusunKalamProgressMap,
} from '../types';
import { computeLevelFromXp } from '../data/constants';

const STORAGE_KEY = 'lentera_ibrahim_progress_v1';

export function createEmptyModeProgress(): SusunKalamModeProgress {
  return {
    completedAyat: [],
    lastAyat: 1,
    stars: 0,
    isFinished: false,
  };
}

export function createEmptySurahProgress(): SusunKalamSurahProgress {
  return {
    mode1: createEmptyModeProgress(),
    mode2: createEmptyModeProgress(),
  };
}

function normalizeModeEntry(raw: unknown): SusunKalamModeProgress {
  if (!raw || typeof raw !== 'object') {
    return createEmptyModeProgress();
  }
  const entry = raw as Partial<SusunKalamModeProgress>;
  const completedAyat = Array.isArray(entry.completedAyat)
    ? Array.from(
        new Set(
          entry.completedAyat
            .map((n) => Math.floor(Number(n)))
            .filter((n) => Number.isFinite(n) && n >= 1)
        )
      ).sort((a, b) => a - b)
    : [];
  const lastAyat =
    typeof entry.lastAyat === 'number' && Number.isFinite(entry.lastAyat) && entry.lastAyat >= 1
      ? Math.floor(entry.lastAyat)
      : Math.max(1, completedAyat.length > 0 ? completedAyat[completedAyat.length - 1] : 1);
  const stars =
    typeof entry.stars === 'number' && Number.isFinite(entry.stars)
      ? Math.min(3, Math.max(0, Math.floor(entry.stars)))
      : 0;
  const isFinished = Boolean(entry.isFinished);
  return { completedAyat, lastAyat, stars, isFinished };
}

function normalizeSusunKalamProgress(raw: unknown): SusunKalamProgressMap {
  const result: SusunKalamProgressMap = {};
  if (!raw || typeof raw !== 'object') {
    return result;
  }
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const surahNumber = Math.floor(Number(key));
    if (!Number.isFinite(surahNumber) || surahNumber < 1 || surahNumber > 114) {
      continue;
    }
    if (!value || typeof value !== 'object') {
      continue;
    }
    const obj = value as Record<string, unknown>;
    if ('mode1' in obj || 'mode2' in obj) {
      result[surahNumber] = {
        mode1: normalizeModeEntry(obj.mode1),
        mode2: normalizeModeEntry(obj.mode2),
      };
    } else if (typeof obj.current === 'number' && Number.isFinite(obj.current)) {
      // Legacy format { current, total } -> migrate cleanly into mode1
      const current = Math.max(0, Math.floor(obj.current));
      const total =
        typeof obj.total === 'number' && Number.isFinite(obj.total) && obj.total > 0
          ? Math.floor(obj.total)
          : 0;
      const completedAyat =
        current > 0 ? Array.from({ length: current }, (_, i) => i + 1) : [];
      const isFinished = total > 0 && current >= total;
      result[surahNumber] = {
        mode1: {
          completedAyat,
          lastAyat: isFinished ? total : Math.max(1, current + 1),
          stars: isFinished ? 3 : 0,
          isFinished,
        },
        mode2: createEmptyModeProgress(),
      };
    }
  }
  return result;
}

const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildLast7Days(existing: DzikirDayRecord[] = []): DzikirDayRecord[] {
  const map = new Map(existing.map((r) => [r.date, r.count]));
  const result: DzikirDayRecord[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - i);
    const key = toDateKey(dt);
    result.push({
      date: key,
      label: DAY_LABELS[dt.getDay()],
      count: map.get(key) ?? 0,
    });
  }
  return result;
}

export function getDefaultProgress(): UserProgress {
  const todayKey = toDateKey(new Date());
  return {
    user: {
      name: 'Tamu',
      email: '',
      provider: 'guest',
    },
    xp: 0,
    level: 1,
    completedSurahs: [],
    inProgressSurahs: [],
    susunKalamProgress: {},
    quranLastRead: null,
    bookmarks: [],
    favoriteDoas: [],
    dzikirHistory: buildLast7Days([]),
    tasbihTotal: 0,
    haditsQuizzesDone: 0,
    haditsBestScore: 0,
    haditsBestPoints: 0,
    haditsMaxCombo: 0,
    haditsLastRead: {},
    iqraQuizzesDone: 0,
    iqraBestScore: 0,
    iqraMastered: { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] },
    iqraLastPos: { jilid: 1, index: 0 },
    doaLastState: { categoryId: null, doaId: null },
    dzikirLastState: {
      tab: 'hub',
      presetId: 'subhanallah',
      customPhrase: '',
      customPresets: [],
      target: 33,
      tasbihCount: 0,
      itemCounts: {},
    },
    sholatLastState: {
      tab: 'wajib',
      selectedId: null,
      jenazahGender: null,
    },
    jenazahActiveStage: 1,
    qadhaList: [],
    khatamJuz: [],
    khatamMultiplier: 1,
    ramadhanTracker: {
      activeDay: 1,
      completedByDay: {},
      customItems: [],
      khatamPages: 0,
    },
    umrohChecks: [],
    jenazahChecks: [],
    comingSoonNotify: [],
    settings: {
      cityId: '',
      locationMode: 'auto',
      gpsCity: null,
      methodAuto: true,
      method: 'kemenag',
      language: 'id',
      pastelTheme: 'sand',
      arabicSize: 'md',
      soundEnabled: true,
      confettiEnabled: true,
      prayerReminder: false,
      quranPrefs: {
        mushaf: 'utsmani',
        arabicFont: 'amiri',
        readMode: 'daftar',
        showTajwid: false,
        showLatin: true,
        showTranslation: true,
      },
    },
    streakDays: 1,
    lastActiveDate: todayKey,
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const defaults = getDefaultProgress();
    const merged: UserProgress = {
      ...defaults,
      ...parsed,
      user: { ...defaults.user, ...(parsed.user ?? {}) },
      iqraMastered: { ...defaults.iqraMastered, ...(parsed.iqraMastered ?? {}) },
      iqraLastPos: { ...defaults.iqraLastPos, ...(parsed.iqraLastPos ?? {}) },
      doaLastState: { ...defaults.doaLastState, ...(parsed.doaLastState ?? {}) },
      dzikirLastState: {
        ...defaults.dzikirLastState,
        ...(parsed.dzikirLastState ?? {}),
        itemCounts: {
          ...defaults.dzikirLastState.itemCounts,
          ...(parsed.dzikirLastState?.itemCounts ?? {}),
        },
      },
      sholatLastState: { ...defaults.sholatLastState, ...(parsed.sholatLastState ?? {}) },
      settings: {
        ...defaults.settings,
        ...(parsed.settings ?? {}),
        quranPrefs: {
          ...defaults.settings.quranPrefs,
          ...(parsed.settings?.quranPrefs ?? {}),
        },
      },
      susunKalamProgress: normalizeSusunKalamProgress(parsed.susunKalamProgress),
      susunKalamLastMission: parsed.susunKalamLastMission
        ? {
            surahNumber: parsed.susunKalamLastMission.surahNumber,
            surahName: parsed.susunKalamLastMission.surahName,
            mode: parsed.susunKalamLastMission.mode === 'mode2' ? 'mode2' : 'mode1',
            currentAyah: Math.max(1, parsed.susunKalamLastMission.currentAyah || 1),
            totalAyahs: Math.max(1, parsed.susunKalamLastMission.totalAyahs || 7),
          }
        : undefined,
      dzikirHistory: buildLast7Days(parsed.dzikirHistory ?? []),
    };
    // Legacy default did not represent a deliberate location selection.
    if (!parsed.settings?.locationMode) {
      const legacy = parsed.settings?.cityId;
      merged.settings.locationMode = legacy && legacy !== 'tanjungbalai' ? 'manual' : 'auto';
      if (merged.settings.locationMode === 'auto') merged.settings.cityId = '';
    }
    merged.level = computeLevelFromXp(merged.xp).level;
    return merged;
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    const withComputedLevel: UserProgress = {
      ...progress,
      level: computeLevelFromXp(progress.xp).level,
      lastActiveDate: toDateKey(new Date()),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(withComputedLevel));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function addDzikirCount(prev: UserProgress, delta: number): UserProgress {
  const todayKey = toDateKey(new Date());
  const history = buildLast7Days(prev.dzikirHistory).map((item) =>
    item.date === todayKey ? { ...item, count: Math.max(0, item.count + delta) } : item
  );
  return {
    ...prev,
    tasbihTotal: Math.max(0, prev.tasbihTotal + delta),
    dzikirHistory: history,
  };
}

export function resetAllProgress(): UserProgress {
  const fresh = getDefaultProgress();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return fresh;
}
