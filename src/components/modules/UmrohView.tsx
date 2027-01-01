import { useUiText } from '../../services/UiLanguageContext';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Volume2,
  VolumeX,
  AlertTriangle,
} from 'lucide-react';
import {
  ARABIC_PHRASES,
  EMERGENCY_CONTACTS,
  LARANGAN_IHRAM_SECTIONS,
  SAI_LAP_DUAS,
  SAI_MAIN_DOA,
  THAWAF_LAP_DUAS,
  THAWAF_MAIN_DOA,
  TOTAL_DEFAULT_CHECKLIST,
  UMROH_CHECKLIST_GROUPS,
  UMROH_DOA_LIST,
  UMROH_MANASIK_STEPS,
  UMROH_SUBMENU_CARDS,
  ZIARAH_PLACES,
  type PhraseCategory,
  type UmrohSubPage,
} from '../../data/umrohData';
import { HIJRI_MONTHS_ID } from '../../data/constants';

export interface UmrohGuideViewProps {
  checkedIds: string[];
  onToggleCheck: (id: string) => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

type HaramainCity = 'makkah' | 'madinah';

interface HaramainSchedule {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  hijriText: string;
  gregorianText: string;
  dateKey: string;
}

const FALLBACK_SCHEDULE: Record<HaramainCity, HaramainSchedule> = {
  makkah: {
    Fajr: '05:32',
    Sunrise: '06:51',
    Dhuhr: '12:24',
    Asr: '15:32',
    Maghrib: '17:55',
    Isha: '19:25',
    hijriText: '',
    gregorianText: '',
    dateKey: '',
  },
  madinah: {
    Fajr: '05:38',
    Sunrise: '06:59',
    Dhuhr: '12:26',
    Asr: '15:27',
    Maghrib: '17:49',
    Isha: '19:19',
    hijriText: '',
    gregorianText: '',
    dateKey: '',
  },
};

const HARAMAIN_PRAYER_SLOTS: {
  key: keyof Pick<HaramainSchedule, 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha'>;
  label: string;
}[] = [
  { key: 'Fajr', label: 'Subuh' },
  { key: 'Sunrise', label: 'Terbit' },
  { key: 'Dhuhr', label: 'Dzuhur' },
  { key: 'Asr', label: 'Ashar' },
  { key: 'Maghrib', label: 'Maghrib' },
  { key: 'Isha', label: 'Isya' },
];

const CUSTOM_CHECKLIST_KEY = 'lentera_umroh_custom_checks_v1';
const COUNTER_STATE_KEY = 'lentera_umroh_counter_v1';
const SAR_RATE_KEY = 'lentera_sar_idr_rate_v1';

interface CustomCheckItem {
  id: string;
  label: string;
}

function getSaudiTimeParts(date: Date) {
  const clockFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Riyadh',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = clockFmt.formatToParts(date);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  const second = Number(parts.find((p) => p.type === 'second')?.value ?? 0);
  const clock = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;

  const gregorian = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Riyadh',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);

  let hijri = '';
  try {
    const hParts = new Intl.DateTimeFormat('en-TN-u-ca-islamic-umalqura', {
      timeZone: 'Asia/Riyadh',
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).formatToParts(date);
    const hd = Number(hParts.find((p) => p.type === 'day')?.value ?? 1);
    const hm = Number(hParts.find((p) => p.type === 'month')?.value ?? 1);
    const hy = hParts.find((p) => p.type === 'year')?.value ?? '1448';
    hijri = `${hd} ${HIJRI_MONTHS_ID[(hm - 1 + 12) % 12]} ${hy} H`;
  } catch {
    hijri = 'Umm al-Qura';
  }

  return { hour, minute, second, clock, gregorian, hijri };
}

function getNextSaudiPrayer(schedule: HaramainSchedule, hour: number, minute: number, second: number) {
  const nowSec = hour * 3600 + minute * 60 + second;
  const candidates = HARAMAIN_PRAYER_SLOTS.filter((s) => s.key !== 'Sunrise');

  for (const c of candidates) {
    const [h, m] = schedule[c.key].split(':').map(Number);
    const targetSec = h * 3600 + m * 60;
    if (targetSec > nowSec) {
      const diff = targetSec - nowSec;
      const hh = String(Math.floor(diff / 3600)).padStart(2, '0');
      const mm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const ss = String(diff % 60).padStart(2, '0');
      return { key: c.key, label: c.label, time: schedule[c.key], countdown: `${hh}:${mm}:${ss}` };
    }
  }
  const [h, m] = schedule.Fajr.split(':').map(Number);
  const diff = 86400 - nowSec + (h * 3600 + m * 60);
  const hh = String(Math.floor(diff / 3600)).padStart(2, '0');
  const mm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const ss = String(diff % 60).padStart(2, '0');
  return { key: 'Fajr' as const, label: 'Subuh', time: schedule.Fajr, countdown: `${hh}:${mm}:${ss}` };
}

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

function useArabicSpeech(onToast: (msg: string) => void) {
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeak = useCallback(
    (id: string, arabicText: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        onToast('Bacaan suara Arab belum tersedia di perangkat ini.');
        return;
      }
      if (speakingId === id) {
        window.speechSynthesis.cancel();
        setSpeakingId(null);
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const cleaned = arabicText.replace(/ﷺ/g, 'صلى الله عليه وسلم');
        const utter = new SpeechSynthesisUtterance(cleaned);
        utter.lang = 'ar-SA';
        utter.rate = 0.85;
        const voices = window.speechSynthesis.getVoices();
        const arVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
        if (arVoice) utter.voice = arVoice;
        utter.onend = () => setSpeakingId((cur) => (cur === id ? null : cur));
        utter.onerror = () => setSpeakingId((cur) => (cur === id ? null : cur));
        setSpeakingId(id);
        window.speechSynthesis.speak(utter);
      } catch {
        setSpeakingId(null);
        onToast('Gagal memutar audio pelafalan.');
      }
    },
    [onToast, speakingId]
  );

  return { speakingId, toggleSpeak };
}

/** 7-Segment Circular Ring used in both Hub Mini Widget and Full Counter Page */
const SevenSegmentRing: React.FC<{
  count: number;
  mode: 'thawaf' | 'sai';
  size?: number;
  strokeWidth?: number;
  showTrackGraphic?: boolean;
}> = ({ count, mode, size = 168, strokeWidth = 14, showTrackGraphic = false }) => {
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - strokeWidth) / 2 - 4;
  const gapDeg = 9;
  const segDeg = 360 / 7 - gapDeg;
  const startOffset = -90;

  const arcPath = (startAngleDeg: number, endAngleDeg: number) => {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const x1 = cx + r * Math.cos(toRad(startAngleDeg));
    const y1 = cy + r * Math.sin(toRad(startAngleDeg));
    const x2 = cx + r * Math.cos(toRad(endAngleDeg));
    const y2 = cy + r * Math.sin(toRad(endAngleDeg));
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        {Array.from({ length: 7 }, (_, i) => {
          const a0 = startOffset + i * (segDeg + gapDeg) + gapDeg / 2;
          const a1 = a0 + segDeg;
          const active = i < count;
          const activeColor = count === 7 ? '#EAB308' : '#1F6352';
          return (
            <path
              key={i}
              d={arcPath(a0, a1)}
              fill="none"
              stroke={active ? activeColor : '#E5DCC8'}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              className="transition-colors duration-200"
            />
          );
        })}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        {showTrackGraphic && mode === 'thawaf' && (
          <div className="mb-1.5 flex items-center justify-center">
            <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true">
              {/* CCW orbit ring */}
              <circle cx="23" cy="23" r="19" fill="none" stroke="#D97706" strokeWidth="1.6" strokeDasharray="4 3" opacity="0.65" />
              <polygon points="23,1 18,6 25,7" fill="#D97706" />
              {/* Isometric Ka'bah */}
              <rect x="14" y="14" width="18" height="18" rx="2.5" fill="#1F2937" stroke="#4A3728" strokeWidth="1.5" />
              <rect x="14" y="19" width="18" height="3.2" fill="#EAB308" />
              <rect x="21" y="25" width="4" height="7" fill="#D97706" rx="0.6" />
            </svg>
          </div>
        )}

        {showTrackGraphic && mode === 'sai' && (
          <div className="mb-1.5 flex items-center justify-center">
            <svg width="78" height="34" viewBox="0 0 78 34" aria-hidden="true">
              <line x1="12" y1="18" x2="66" y2="18" stroke="#1F6352" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 3" />
              {/* Green lamp zone */}
              <rect x="30" y="12" width="18" height="12" rx="4" fill="#DCFCE7" stroke="#16A34A" strokeWidth="1.5" />
              <circle cx="11" cy="18" r="7" fill={count % 2 === 0 ? '#1F6352' : '#E6DEC8'} stroke="#4A3728" strokeWidth="1.3" />
              <circle cx="67" cy="18" r="7" fill={count % 2 === 1 ? '#1F6352' : '#E6DEC8'} stroke="#4A3728" strokeWidth="1.3" />
              <text x="11" y="21" fontSize="8" fontWeight="800" textAnchor="middle" fill={count % 2 === 0 ? '#FFF' : '#1C2B25'}>S</text>
              <text x="67" y="21" fontSize="8" fontWeight="800" textAnchor="middle" fill={count % 2 === 1 ? '#FFF' : '#1C2B25'}>M</text>
            </svg>
          </div>
        )}

        <span
          className={`font-extrabold tabular-nums leading-none text-[#1C2B25] ${
            size >= 200 ? 'text-5xl' : 'text-4xl'
          }`}
        >
          {count}
        </span>
        <span className="text-xs font-bold text-[#56655D] mt-1 tabular-nums">
          Putaran {count} dari 7
        </span>
        {showTrackGraphic && (
          <span className="text-[10px] font-extrabold text-[#1F6352] mt-0.5 uppercase tracking-wide">
            {count === 7
              ? 'Alhamdulillah Selesai'
              : mode === 'thawaf'
              ? 'Lawan Arah Jarum Jam'
              : count % 2 === 0
              ? 'Shafa → Marwah'
              : 'Marwah → Shafa'}
          </span>
        )}
      </div>
    </div>
  );
};

export const UmrohGuideView: React.FC<UmrohGuideViewProps> = ({
  checkedIds,
  onToggleCheck,
  onToast,
  onBack,
}) => {
  const uiText = useUiText();
  const [page, setPage] = useState<UmrohSubPage>('hub');
  const [haramainCity, setHaramainCity] = useState<HaramainCity>('makkah');
  const [schedules, setSchedules] = useState<Record<HaramainCity, HaramainSchedule>>(FALLBACK_SCHEDULE);
  const [now, setNow] = useState(() => new Date());

  // Synced Counter state (Hub mini widget + Sub-page 1)
  const [counterMode, setCounterMode] = useState<'thawaf' | 'sai'>(() => {
    try {
      const raw = localStorage.getItem(COUNTER_STATE_KEY);
      if (raw) {
        const p = JSON.parse(raw) as { mode?: 'thawaf' | 'sai' };
        if (p.mode === 'thawaf' || p.mode === 'sai') return p.mode;
      }
    } catch {
      // ignore
    }
    return 'thawaf';
  });
  const [thawafCount, setThawafCount] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(COUNTER_STATE_KEY);
      if (raw) {
        const p = JSON.parse(raw) as { thawaf?: number };
        if (typeof p.thawaf === 'number') return Math.max(0, Math.min(7, p.thawaf));
      }
    } catch {
      // ignore
    }
    return 0;
  });
  const [saiCount, setSaiCount] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(COUNTER_STATE_KEY);
      if (raw) {
        const p = JSON.parse(raw) as { sai?: number };
        if (typeof p.sai === 'number') return Math.max(0, Math.min(7, p.sai));
      }
    } catch {
      // ignore
    }
    return 0;
  });
  const [doaDisplayMode, setDoaDisplayMode] = useState<'utama' | 'putaran'>('utama');

  // Manasik step (1-6)
  const [activeManasikStep, setActiveManasikStep] = useState<number>(1);

  // Doa Umroh search
  const [doaSearch, setDoaSearch] = useState('');

  // Custom checklist items persisted in localStorage
  const [customItems, setCustomItems] = useState<CustomCheckItem[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_CHECKLIST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CustomCheckItem[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [newItemLabel, setNewItemLabel] = useState('');

  // Ziarah filter
  const [ziarahFilter, setZiarahFilter] = useState<'Semua' | 'Makkah' | 'Madinah'>('Semua');

  // Darurat & Bahasa Arab
  const [phraseFilter, setPhraseFilter] = useState<'Semua' | PhraseCategory>('Semua');

  // SAR <-> IDR Converter
  const [sarRate, setSarRate] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(SAR_RATE_KEY);
      const n = Number(raw);
      if (Number.isFinite(n) && n > 1000) return n;
    } catch {
      // ignore
    }
    return 4250;
  });
  const [rateUpdatedLabel, setRateUpdatedLabel] = useState<string>('Estimasi referensi');
  const [sarAmount, setSarAmount] = useState<string>('100');
  const [idrAmount, setIdrAmount] = useState<string>(String(100 * 4250));
  const [lastEditedCurrency, setLastEditedCurrency] = useState<'SAR' | 'IDR'>('SAR');

  const { speakingId, toggleSpeak } = useArabicSpeech(onToast);

  // Persist counter state
  useEffect(() => {
    try {
      localStorage.setItem(
        COUNTER_STATE_KEY,
        JSON.stringify({ mode: counterMode, thawaf: thawafCount, sai: saiCount })
      );
    } catch {
      // ignore
    }
  }, [counterMode, thawafCount, saiCount]);

  // Persist custom checklist items
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_CHECKLIST_KEY, JSON.stringify(customItems));
    } catch {
      // ignore
    }
  }, [customItems]);

  // Real-time Saudi clock tick
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Fetch Makkah & Madinah Umm al-Qura prayer times (method=4) with localStorage cache
  useEffect(() => {
    let cancelled = false;
    const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(new Date());

    const loadHaramain = async (target: HaramainCity) => {
      const cacheKey = `lentera_haramain_${target}_${todayKey}`;
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached) as HaramainSchedule;
          if (parsed?.Fajr && !cancelled) {
            setSchedules((prev) => ({ ...prev, [target]: parsed }));
            return;
          }
        }
      } catch {
        // ignore
      }

      const cityName = target === 'makkah' ? 'Makkah' : 'Madinah';
      try {
        const res = await fetch(
          `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(cityName)}&country=Saudi%20Arabia&method=4`
        );
        if (!res.ok) return;
        const json = await res.json();
        const timings = json?.data?.timings;
        const hijri = json?.data?.date?.hijri;
        if (!timings?.Fajr || cancelled) return;

        const clean = (v: unknown) => String(v ?? '').split(' ')[0].slice(0, 5);
        const hMonthNum = Number(hijri?.month?.number ?? 1);
        const hName = HIJRI_MONTHS_ID[(hMonthNum - 1 + 12) % 12];
        const next: HaramainSchedule = {
          Fajr: clean(timings.Fajr),
          Sunrise: clean(timings.Sunrise),
          Dhuhr: clean(timings.Dhuhr),
          Asr: clean(timings.Asr),
          Maghrib: clean(timings.Maghrib),
          Isha: clean(timings.Isha),
          hijriText: hijri ? `${hijri.day} ${hName} ${hijri.year} H` : '',
          gregorianText: json?.data?.date?.readable ?? '',
          dateKey: todayKey,
        };
        setSchedules((prev) => ({ ...prev, [target]: next }));
        try {
          localStorage.setItem(cacheKey, JSON.stringify(next));
        } catch {
          // ignore
        }
      } catch {
        // keep fallback silently
      }
    };

    loadHaramain('makkah');
    loadHaramain('madinah');
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch live SAR -> IDR rate when opening darurat page
  useEffect(() => {
    if (page !== 'darurat') return;
    let cancelled = false;
    const loadRate = async () => {
      try {
        const res = await fetch('https://open.er-api.com/v6/latest/SAR');
        if (!res.ok) return;
        const json = await res.json();
        const idr = Number(json?.rates?.IDR);
        if (!cancelled && Number.isFinite(idr) && idr > 1000) {
          const rounded = Math.round(idr);
          setSarRate(rounded);
          setRateUpdatedLabel('Kurs live otomatis');
          try {
            localStorage.setItem(SAR_RATE_KEY, String(rounded));
          } catch {
            // ignore
          }
          if (lastEditedCurrency === 'SAR') {
            const val = Number(sarAmount) || 0;
            setIdrAmount(String(Math.round(val * rounded)));
          }
        }
      } catch {
        // keep cached/fallback rate
      }
    };
    loadRate();
    return () => {
      cancelled = true;
    };
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const saudiTime = useMemo(() => getSaudiTimeParts(now), [now]);
  const activeSchedule = schedules[haramainCity];
  const nextPrayer = useMemo(
    () => getNextSaudiPrayer(activeSchedule, saudiTime.hour, saudiTime.minute, saudiTime.second),
    [activeSchedule, saudiTime.hour, saudiTime.minute, saudiTime.second]
  );

  const activeCount = counterMode === 'thawaf' ? thawafCount : saiCount;

  const incrementCounter = () => {
    try {
      navigator.vibrate?.(35);
    } catch {
      // ignore
    }
    if (activeCount >= 7) return;
    const next = activeCount + 1;
    if (counterMode === 'thawaf') {
      setThawafCount(next);
    } else {
      setSaiCount(next);
    }
    if (next === 7) {
      onToast(
        counterMode === 'thawaf'
          ? 'Alhamdulillah, 7 putaran Thawaf selesai! Lanjutkan sholat di Maqam Ibrahim.'
          : "Alhamdulillah, 7 lintasan Sa'i selesai! Lanjutkan dengan Tahallul."
      );
    }
  };

  const resetCounter = () => {
    if (counterMode === 'thawaf') {
      setThawafCount(0);
    } else {
      setSaiCount(0);
    }
    onToast(
      counterMode === 'thawaf' ? 'Hitungan Thawaf direset ke 0' : "Hitungan Sa'i direset ke 0"
    );
  };

  const handleCopyText = (text: string, msg = 'Teks berhasil disalin') => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => onToast(msg),
        () => onToast('Tidak dapat menyalin otomatis')
      );
    } else {
      onToast(msg);
    }
  };

  const navigateSub = (next: UmrohSubPage) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const defaultCheckedCount = useMemo(() => {
    const valid = new Set(UMROH_CHECKLIST_GROUPS.flatMap((g) => g.items.map((i) => i.id)));
    return checkedIds.filter((id) => valid.has(id)).length;
  }, [checkedIds]);

  const totalItemsWithCustom = TOTAL_DEFAULT_CHECKLIST + customItems.length;
  const totalCheckedWithCustom = useMemo(() => {
    const valid = new Set([
      ...UMROH_CHECKLIST_GROUPS.flatMap((g) => g.items.map((i) => i.id)),
      ...customItems.map((c) => c.id),
    ]);
    return checkedIds.filter((id) => valid.has(id)).length;
  }, [checkedIds, customItems]);

  const currentLapIndex = activeCount === 0 ? 0 : Math.min(6, activeCount - 1);
  const currentLapDua =
    counterMode === 'thawaf' ? THAWAF_LAP_DUAS[currentLapIndex] : SAI_LAP_DUAS[currentLapIndex];
  const mainCounterDua = counterMode === 'thawaf' ? THAWAF_MAIN_DOA : SAI_MAIN_DOA;

  // ---------------- SUB-PAGE 1: COUNTER THAWAF & SA'I ----------------
  if (page === 'counter') {
    const lapDuasList = counterMode === 'thawaf' ? THAWAF_LAP_DUAS : SAI_LAP_DUAS;

    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => navigateSub('hub')}
            className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Panduan Umroh")}</button>

          <button
            type="button"
            onClick={resetCounter}
            className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        {/* Toggle Mode Card */}
        <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-3xl p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#1C2B25]">{uiText("Penghitung thawaf & sa'i")}</h1>
              <p className="text-xs sm:text-sm text-[#56655D]">{uiText("Hitung 7 putaran dengan getaran lembut & doa dinamis di setiap lintasan.")}</p>
            </div>

            <div className="inline-flex items-center gap-1.5 bg-[#EFE8D8] p-1 rounded-2xl border border-[#DFD5C0]">
              <button
                type="button"
                onClick={() => setCounterMode('thawaf')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                  counterMode === 'thawaf'
                    ? 'bg-[#1F6352] text-white shadow-sm'
                    : 'text-[#56655D] hover:text-[#1C2B25]'
                }`}
              >
                Thawaf (7x)
              </button>
              <button
                type="button"
                onClick={() => setCounterMode('sai')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                  counterMode === 'sai'
                    ? 'bg-[#1F6352] text-white shadow-sm'
                    : 'text-[#56655D] hover:text-[#1C2B25]'
                }`}
              >
                Sa&apos;i (7x)
              </button>
            </div>
          </div>

          {activeCount === 7 && (
            <div className="rounded-2xl bg-[#ECFDF5] border-2 border-[#1F6352]/40 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-7 h-7 text-[#1F6352] shrink-0" />
                <div>
                  <div className="text-sm font-extrabold text-[#1F6352]">
                    Alhamdulillah! 7 {counterMode === 'thawaf' ? 'Putaran Thawaf' : "Lintasan Sa'i"} Tuntas
                  </div>
                  <div className="text-xs text-[#3C5B50]">
                    {uiText(counterMode === 'thawaf'
                      ? 'Lanjutkan ke sholat sunnah 2 rakaat di belakang Maqam Ibrahim dan minum air Zamzam.'
                      : 'Lanjutkan ke tahap Tahallul (memotong rambut) untuk menyempurnakan ibadah umroh.')}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={resetCounter}
                className="btn-3d-gold px-3.5 py-2 text-xs cursor-pointer"
              >
                Ulangi dari 0
              </button>
            </div>
          )}

          {/* Ring & Big Action Button */}
          <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8">
            <div className="flex flex-col items-center gap-4 shrink-0">
              <SevenSegmentRing
                count={activeCount}
                mode={counterMode}
                size={232}
                strokeWidth={18}
                showTrackGraphic
              />

              <button
                type="button"
                onClick={incrementCounter}
                disabled={activeCount >= 7}
                className="btn-3d-green w-full max-w-[260px] py-3.5 px-6 text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {uiText(activeCount >= 7 ? 'Selesai (7 / 7)' : '+ Putaran Berikutnya')}
              </button>

              <div className="text-[11px] font-semibold text-[#56655D]">
                {uiText(counterMode === 'thawaf'
                  ? 'Mulai & akhiri sejajar Hajar Aswad (berlawanan jarum jam)'
                  : 'Ganjil: Shafa → Marwah · Genap: Marwah → Shafa')}
              </div>
            </div>

            {/* Dynamic Dua Panel */}
            <div className="flex-1 w-full space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#1F6352]">
                  Pilihan Bacaan Doa
                </span>
                <div className="inline-flex items-center gap-1 bg-[#EFE8D8] p-1 rounded-xl border border-[#DFD5C0]">
                  <button
                    type="button"
                    onClick={() => setDoaDisplayMode('utama')}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                      doaDisplayMode === 'utama'
                        ? 'bg-[#FCF9F2] text-[#1C2B25] shadow-xs'
                        : 'text-[#56655D]'
                    }`}
                  >
                    Doa Utama
                  </button>
                  <button
                    type="button"
                    onClick={() => setDoaDisplayMode('putaran')}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                      doaDisplayMode === 'putaran'
                        ? 'bg-[#FCF9F2] text-[#1C2B25] shadow-xs'
                        : 'text-[#56655D]'
                    }`}
                  >
                    Putaran 1–7
                  </button>
                </div>
              </div>

              {doaDisplayMode === 'utama' ? (
                <div className="rounded-2xl bg-[#F4EFE6] border border-[#DFD5C0] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-extrabold text-[#1C2B25]">
                      {uiText(mainCounterDua.title)}
                    </h2>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleSpeak(`counter-main-${counterMode}`, mainCounterDua.arabic)}
                        className="btn-3d-cream px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {speakingId === `counter-main-${counterMode}` ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        {speakingId === `counter-main-${counterMode}` ? 'Stop' : 'Dengar'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            `${mainCounterDua.title}\n${mainCounterDua.arabic}\n${mainCounterDua.latin}\n${mainCounterDua.translation}`,
                            'Doa berhasil disalin'
                          )
                        }
                        className="btn-3d-cream px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" /> Salin
                      </button>
                    </div>
                  </div>
                  <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.2]">
                    {mainCounterDua.arabic}
                  </p>
                  <p className="text-xs sm:text-sm italic font-semibold text-[#1F6352]">
                    {mainCounterDua.latin}
                  </p>
                  <p className="text-xs text-[#4B5B53] leading-relaxed">
                    {mainCounterDua.translation}
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#F4EFE6] border border-[#DFD5C0] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-extrabold text-[#1C2B25]">
                      {uiText(currentLapDua.label)}
                    </h2>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleSpeak(`counter-lap-${counterMode}-${currentLapDua.lap}`, currentLapDua.arabic)}
                        className="btn-3d-cream px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {speakingId === `counter-lap-${counterMode}-${currentLapDua.lap}` ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        {speakingId === `counter-lap-${counterMode}-${currentLapDua.lap}` ? 'Stop' : 'Dengar'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            `${currentLapDua.label}\n${currentLapDua.arabic}\n${currentLapDua.latin}\n${currentLapDua.translation}`,
                            `Doa putaran ${currentLapDua.lap} disalin`
                          )
                        }
                        className="btn-3d-cream px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" /> Salin
                      </button>
                    </div>
                  </div>
                  <p className="font-arabic text-right text-2xl text-[#1C2B25] leading-[2.2]">
                    {currentLapDua.arabic}
                  </p>
                  <p className="text-xs sm:text-sm italic font-semibold text-[#1F6352]">
                    {currentLapDua.latin}
                  </p>
                  <p className="text-xs text-[#4B5B53] leading-relaxed">
                    {currentLapDua.translation}
                  </p>
                </div>
              )}

              {/* Quick 1-7 selector */}
              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-bold text-[#56655D]">{uiText("Daftar Bacaan Lengkap ")}{counterMode === 'thawaf' ? 'Putaran 1–7' : 'Lintasan 1–7'}:
                </div>
                <div className="max-h-56 overflow-y-auto custom-scroll space-y-2 pr-1">
                  {lapDuasList.map((item) => {
                    const isCurrent = item.lap === currentLapDua.lap;
                    return (
                      <button
                        key={item.lap}
                        type="button"
                        onClick={() => {
                          setDoaDisplayMode('putaran');
                          if (counterMode === 'thawaf') setThawafCount(item.lap);
                          else setSaiCount(item.lap);
                        }}
                        className={`w-full text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-[#E3EFEA] border-[#1F6352]'
                            : 'bg-[#FCF9F2] border-[#E6DEC8] hover:border-[#1F6352]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#1F6352]">
                            {uiText(item.label)}
                          </span>
                          {item.lap <= activeCount && (
                            <Check className="w-3.5 h-3.5 text-[#1F6352]" />
                          )}
                        </div>
                        <p className="text-[11px] italic text-[#4B5B53] mt-0.5 line-clamp-1">
                          {item.latin}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ---------------- SUB-PAGE 2: MANASIK LENGKAP (6 LANGKAH) ----------------
  if (page === 'manasik') {
    const stepObj = UMROH_MANASIK_STEPS.find((s) => s.step === activeManasikStep) ?? UMROH_MANASIK_STEPS[0];

    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <button
          type="button"
          onClick={() => navigateSub('hub')}
          className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Panduan Umroh")}</button>

        {/* 6 Horizontal Stage Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto custom-scroll pb-1">
          {UMROH_MANASIK_STEPS.map((s) => {
            const active = s.step === activeManasikStep;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveManasikStep(s.step)}
                className={`px-4 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 border-2 ${
                  active
                    ? 'bg-[#1F6352] border-[#164A3D] text-white shadow-sm'
                    : 'bg-[#FCF9F2] border-[#E2D8C3] text-[#1C2B25] hover:border-[#1F6352]/50'
                }`}
              >
                Tahap {s.step}
              </button>
            );
          })}
        </div>

        {/* Main Content Card */}
        <article className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-3xl p-5 sm:p-7 space-y-6">
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-2xl border-2 border-b-4 flex items-center justify-center shrink-0 text-xl font-extrabold text-[#1F6352]"
              style={{ backgroundColor: stepObj.iconBg, borderColor: stepObj.iconBorder }}
            >
              {stepObj.step}
            </div>
            <div className="space-y-1">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
                LANGKAH {stepObj.step} DARI 6
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#1C2B25] leading-snug">
                {uiText(stepObj.title)}
              </h1>
              <p className="text-sm text-[#4B5B53] leading-relaxed">{stepObj.summary}</p>
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-sm font-extrabold text-[#1C2B25]">Ketentuan &amp; Tata Cara:</h2>
            <ul className="space-y-2">
              {stepObj.ketentuan.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#2D3B35] leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-[#E3EFEA] text-[#1F6352] text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Reading / Doa Box */}
          <div className="rounded-2xl bg-[#F4EFE6] border border-[#DFD5C0] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#1F6352]">
                {stepObj.readingTitle}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleSpeak(`manasik-${stepObj.id}`, stepObj.arabic)}
                  className="btn-3d-cream px-3 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                >
                  {speakingId === `manasik-${stepObj.id}` ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                  {speakingId === `manasik-${stepObj.id}` ? 'Stop' : 'Dengar'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      `${stepObj.readingTitle}\n${stepObj.arabic}\n${stepObj.latin}\n${stepObj.translation}`,
                      'Bacaan berhasil disalin'
                    )
                  }
                  className="btn-3d-cream px-3 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Salin
                </button>
              </div>
            </div>
            <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.25]">
              {stepObj.arabic}
            </p>
            <p className="text-xs sm:text-sm italic font-semibold text-[#1F6352]">
              {stepObj.latin}
            </p>
            <p className="text-xs sm:text-sm text-[#4B5B53] leading-relaxed">
              {stepObj.translation}
            </p>
          </div>

          {/* Step Navigation */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E6DEC8]">
            <button
              type="button"
              disabled={stepObj.step === 1}
              onClick={() => setActiveManasikStep((prev) => Math.max(1, prev - 1))}
              className="btn-3d-cream px-4 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Sebelumnya
            </button>

            {stepObj.step < 6 ? (
              <button
                type="button"
                onClick={() => setActiveManasikStep((prev) => Math.min(6, prev + 1))}
                className="btn-3d-green px-4 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >{uiText("Berikutnya ")}<ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateSub('counter')}
                className="btn-3d-gold px-4 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >{uiText("Buka Penghitung thawaf & sa'i ")}<ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </article>
      </div>
    );
  }

  // ---------------- SUB-PAGE 3: DOA UMROH & ZIARAH ----------------
  if (page === 'doa') {
    const q = doaSearch.trim().toLowerCase();
    const filteredDoas = UMROH_DOA_LIST.filter(
      (d) =>
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.latin.toLowerCase().includes(q) ||
        d.translation.toLowerCase().includes(q)
    );

    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => navigateSub('hub')}
            className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Panduan Umroh")}</button>
          <span className="text-xs font-bold text-[#56655D] tabular-nums">
            {filteredDoas.length} doa ditampilkan
          </span>
        </div>

        <div className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-4 sm:p-5 space-y-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#1C2B25]">{uiText("Doa Umroh & Ziarah")}</h1>
            <p className="text-xs text-[#56655D]">
              Kumpulan doa safar, ihram, Masjidil Haram, Zamzam, dan salam di Madinah.
            </p>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-[#56655D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={doaSearch}
              onChange={(e) => setDoaSearch(e.target.value)}
              placeholder={uiText("Cari doa (misal: Talbiyah, Ka'bah, Zamzam, Salam)...")}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border-2 border-[#E2D8C3] text-sm text-[#1C2B25] placeholder:text-[#8A948E] focus:outline-none focus:border-[#1F6352]"
            />
          </div>
        </div>

        <div className="space-y-3.5">
          {filteredDoas.length === 0 ? (
            <div className="rounded-2xl bg-[#FCF9F2] border border-dashed border-[#D6CCB3] p-8 text-center text-sm text-[#56655D]">{uiText("Tidak ditemukan doa dengan kata kunci “")}{doaSearch}&rdquo;.
            </div>
          ) : (
            filteredDoas.map((doa) => {
              const isSpeaking = speakingId === `doa-${doa.id}`;
              return (
                <article
                  key={doa.id}
                  className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2.5">
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-extrabold text-[#B45309] uppercase tracking-wider">
                        {doa.category}
                      </span>
                      <h2 className="text-base sm:text-lg font-extrabold text-[#1C2B25]">
                        {uiText(doa.title)}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleSpeak(`doa-${doa.id}`, doa.arabic)}
                        className={`px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                          isSpeaking ? 'btn-3d-green' : 'btn-3d-cream'
                        }`}
                      >
                        {isSpeaking ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        {isSpeaking ? 'Stop' : 'Dengar'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            `${doa.title}\n${doa.arabic}\n${doa.latin}\n${doa.translation}`,
                            `${doa.title} disalin`
                          )
                        }
                        className="btn-3d-cream px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Copy className="w-3.5 h-3.5" /> Salin
                      </button>
                    </div>
                  </div>

                  <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.25] py-1">
                    {doa.arabic}
                  </p>
                  <p className="text-xs sm:text-sm italic font-semibold text-[#1F6352]">
                    {doa.latin}
                  </p>
                  <p className="text-xs sm:text-sm text-[#4B5B53] leading-relaxed">
                    {doa.translation}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // ---------------- SUB-PAGE 4: CHECKLIST PERSIAPAN & LARANGAN IHRAM ----------------
  if (page === 'checklist') {
    const handleAddCustomItem = (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = newItemLabel.trim();
      if (!trimmed) return;
      setCustomItems((prev) => [...prev, { id: `um-custom-${Date.now()}`, label: trimmed }]);
      setNewItemLabel('');
      onToast('Barang bawaan ditambahkan');
    };

    const handleDeleteCustomItem = (id: string) => {
      setCustomItems((prev) => prev.filter((item) => item.id !== id));
      if (checkedIds.includes(id)) {
        onToggleCheck(id);
      }
      onToast('Barang kustom dihapus');
    };

    const pct = totalItemsWithCustom
      ? Math.round((totalCheckedWithCustom / totalItemsWithCustom) * 100)
      : 0;

    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => navigateSub('hub')}
            className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Panduan Umroh")}</button>

          <span className="text-xs font-extrabold text-[#1F6352] tabular-nums">
            {totalCheckedWithCustom} / {totalItemsWithCustom} item siap ({pct}%)
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Kolom Kiri: 3 Kartu Checklist + Input Kustom */}
          <div className="lg:col-span-7 space-y-4">
            {UMROH_CHECKLIST_GROUPS.map((group) => {
              const doneInGroup = group.items.filter((i) => checkedIds.includes(i.id)).length;
              return (
                <section
                  key={group.id}
                  className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold text-[#1C2B25]">{uiText(group.title)}</h2>
                    <span className="text-xs font-extrabold text-[#1F6352] tabular-nums">
                      {doneInGroup}/{group.items.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {group.items.map((item) => {
                      const checked = checkedIds.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onToggleCheck(item.id)}
                          className={`w-full rounded-xl p-3 border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                            checked
                              ? 'bg-[#ECFDF5] border-[#86EFAC]'
                              : 'bg-[#F4EFE6] border-[#DFD5C0] hover:border-[#1F6352]/40'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                              checked
                                ? 'bg-[#1F6352] border-[#1F6352] text-white'
                                : 'bg-white border-[#C9BEA2]'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <span
                            className={`text-sm ${
                              checked
                                ? 'line-through text-[#1F6352] font-semibold'
                                : 'text-[#1C2B25] font-medium'
                            }`}
                          >
                            {uiText(item.label)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {/* Barang Tambahan Kustom */}
            <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-[#1C2B25]">Barang Bawaan Tambahan</h2>
                <span className="text-xs font-bold text-[#56655D] tabular-nums">
                  {customItems.length} item
                </span>
              </div>

              <form onSubmit={handleAddCustomItem} className="flex items-center gap-2">
                <input
                  type="text"
                  value={newItemLabel}
                  onChange={(e) => setNewItemLabel(e.target.value)}
                  placeholder={uiText("Tambah barang pribadi (misal: Adaptor colokan kaki 3)...")}
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#E2D8C3] text-sm text-[#1C2B25] focus:outline-none focus:border-[#1F6352]"
                />
                <button
                  type="submit"
                  className="btn-3d-green px-4 py-2.5 text-xs inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" /> Tambah
                </button>
              </form>

              {customItems.length > 0 && (
                <div className="space-y-2 pt-1">
                  {customItems.map((item) => {
                    const checked = checkedIds.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl p-3 border flex items-center justify-between gap-2 ${
                          checked
                            ? 'bg-[#ECFDF5] border-[#86EFAC]'
                            : 'bg-[#F4EFE6] border-[#DFD5C0]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleCheck(item.id)}
                          className="flex items-center gap-3 flex-1 text-left cursor-pointer"
                        >
                          <span
                            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                              checked
                                ? 'bg-[#1F6352] border-[#1F6352] text-white'
                                : 'bg-white border-[#C9BEA2]'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <span
                            className={`text-sm ${
                              checked
                                ? 'line-through text-[#1F6352] font-semibold'
                                : 'text-[#1C2B25] font-medium'
                            }`}
                          >
                            {uiText(item.label)}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomItem(item.id)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          aria-label={uiText("Hapus barang")}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Kolom Kanan: Larangan Saat Berihram */}
          <aside className="lg:col-span-5 bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] border border-[#E5CA6A] flex items-center justify-center text-[#B45309] shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-[#1C2B25]">{uiText("Larangan Saat Berihram")}</h2>
                <p className="text-xs text-[#56655D]">Berlaku sejak niat di miqat hingga tahallul.</p>
              </div>
            </div>

            <div className="space-y-4">
              {LARANGAN_IHRAM_SECTIONS.map((sec) => {
                const styleMap = {
                  emerald: { bg: '#E3EFEA', title: '#1F6352', border: '#BDD7CA' },
                  amber: { bg: '#FEF3C7', title: '#92400E', border: '#FCD34D' },
                  rose: { bg: '#FFF1F2', title: '#9F1239', border: '#FECDD3' },
                }[sec.tone];

                return (
                  <div
                    key={sec.title}
                    className="rounded-xl p-4 border space-y-2"
                    style={{ backgroundColor: styleMap.bg, borderColor: styleMap.border }}
                  >
                    <h3 className="text-xs font-extrabold uppercase tracking-wider" style={{ color: styleMap.title }}>
                      {uiText(sec.title)}
                    </h3>
                    <ul className="space-y-1.5 text-xs text-[#2D3B35] leading-relaxed list-disc pl-4">
                      {sec.items.map((text, idx) => (
                        <li key={idx}>{text}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // ---------------- SUB-PAGE 5: ZIARAH MAKKAH & MADINAH ----------------
  if (page === 'ziarah') {
    const filteredPlaces =
      ziarahFilter === 'Semua'
        ? ZIARAH_PLACES
        : ZIARAH_PLACES.filter((p) => p.city === ziarahFilter);

    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => navigateSub('hub')}
            className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Panduan Umroh")}</button>

          <div className="inline-flex items-center gap-1.5 bg-[#EFE8D8] p-1 rounded-full border border-[#DFD5C0]">
            {(['Semua', 'Makkah', 'Madinah'] as const).map((tab) => {
              const active = ziarahFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setZiarahFilter(tab)}
                  className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#1F6352] text-white shadow-xs'
                      : 'text-[#56655D] hover:text-[#1C2B25]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3.5">
          {filteredPlaces.map((place) => {
            const isMakkah = place.city === 'Makkah';
            return (
              <article
                key={place.id}
                className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <h2 className="text-base sm:text-lg font-extrabold text-[#1C2B25]">
                      {place.name}
                    </h2>
                    <p className="text-xs font-semibold text-[#56655D] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#1F6352]" /> {uiText(place.subtitle)}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-extrabold border shrink-0 ${
                      isMakkah
                        ? 'bg-[#FEF3C7] border-[#F59E0B]/40 text-[#92400E]'
                        : 'bg-[#E3EFEA] border-[#1F6352]/30 text-[#1F6352]'
                    }`}
                  >
                    {place.city}
                  </span>
                </div>

                <p className="text-sm text-[#374151] leading-relaxed">{uiText(place.description)}</p>

                <div className="rounded-xl bg-[#EBF3EF] border-l-4 border-[#1F6352] px-4 py-3 text-xs sm:text-sm text-[#1C2B25] leading-relaxed">
                  <span className="font-extrabold text-[#1F6352]">Adab Ziarah: </span>
                  {place.adab}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------------- SUB-PAGE 6: DARURAT, BAHASA ARAB & KALKULATOR RIYAL ----------------
  if (page === 'darurat') {
    const phraseTabs: ('Semua' | PhraseCategory)[] = [
      'Semua',
      'Masjid & Arah',
      'Belanja & Makan',
      'Hotel & Transport',
      'Darurat',
    ];
    const filteredPhrases =
      phraseFilter === 'Semua'
        ? ARABIC_PHRASES
        : ARABIC_PHRASES.filter((p) => p.category === phraseFilter);

    const handleSarChange = (raw: string) => {
      setSarAmount(raw);
      setLastEditedCurrency('SAR');
      const v = Number(raw.replace(',', '.'));
      if (!raw || Number.isNaN(v)) {
        setIdrAmount('');
      } else {
        setIdrAmount(String(Math.round(v * sarRate)));
      }
    };

    const handleIdrChange = (raw: string) => {
      const digitsOnly = raw.replace(/[^0-9]/g, '');
      setIdrAmount(digitsOnly);
      setLastEditedCurrency('IDR');
      const v = Number(digitsOnly);
      if (!digitsOnly || Number.isNaN(v) || sarRate <= 0) {
        setSarAmount('');
      } else {
        setSarAmount((v / sarRate).toFixed(2).replace(/\.00$/, ''));
      }
    };

    const handleRateChange = (raw: string) => {
      const n = Number(raw.replace(/[^0-9]/g, ''));
      if (!Number.isNaN(n)) {
        setSarRate(n);
        setRateUpdatedLabel('Kurs manual');
        if (n > 0) {
          try {
            localStorage.setItem(SAR_RATE_KEY, String(n));
          } catch {
            // ignore
          }
          if (lastEditedCurrency === 'SAR') {
            const v = Number(sarAmount) || 0;
            setIdrAmount(String(Math.round(v * n)));
          } else {
            const v = Number(idrAmount) || 0;
            setSarAmount((v / n).toFixed(2).replace(/\.00$/, ''));
          }
        }
      }
    };

    return (
      <div className="max-w-6xl mx-auto space-y-4">
        <button
          type="button"
          onClick={() => navigateSub('hub')}
          className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Panduan Umroh")}</button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Kolom Kiri: Kontak Darurat & Konverter SAR <-> IDR */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-3.5">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#1C2B25]">
                  Kontak Darurat &amp; KJRI Jeddah
                </h2>
                <p className="text-xs text-[#56655D]">{uiText("Simpan nomor penting selama beribadah di Tanah Suci.")}</p>
              </div>

              <div className="space-y-2.5">
                {EMERGENCY_CONTACTS.map((c) => (
                  <div
                    key={c.id}
                    className={`rounded-xl p-3.5 border space-y-2 ${
                      c.urgent
                        ? 'bg-[#FFF7ED] border-[#FDBA74]'
                        : 'bg-[#F4EFE6] border-[#DFD5C0]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold text-[#1C2B25]">{uiText(c.label)}</div>
                        <div className="text-base font-extrabold text-[#1F6352] tabular-nums mt-0.5">
                          {c.number}
                        </div>
                        <p className="text-[11px] text-[#56655D] mt-0.5">{c.note}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => handleCopyText(c.number, `Nomor ${c.number} disalin`)}
                        className="btn-3d-cream px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Salin
                      </button>
                      <a
                        href={`tel:${c.dial}`}
                        className="btn-3d-green px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <Phone className="w-3 h-3" /> Telepon
                      </a>
                      {c.whatsapp && (
                        <a
                          href={`https://wa.me/${c.whatsapp}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-3d-gold px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <MessageCircle className="w-3 h-3" /> WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Konverter Cepat Riyal Saudi (SAR) <-> Rupiah (IDR) */}
            <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-[#1C2B25] flex items-center gap-1.5">
                    <ArrowLeftRight className="w-4 h-4 text-[#1F6352]" /> Konverter SAR ↔ IDR
                  </h2>
                  <p className="text-[11px] text-[#56655D]">{rateUpdatedLabel}</p>
                </div>
                <span className="text-[11px] font-extrabold text-[#1F6352] tabular-nums">
                  1 SAR ≈ Rp {formatRupiah(sarRate)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="space-y-1 block">
                  <span className="text-[11px] font-bold text-[#56655D]">Riyal Saudi (SAR)</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={sarAmount}
                    onChange={(e) => handleSarChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#E2D8C3] text-sm font-extrabold text-[#1C2B25] tabular-nums focus:outline-none focus:border-[#1F6352]"
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="text-[11px] font-bold text-[#56655D]">Rupiah (IDR)</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={idrAmount ? formatRupiah(Number(idrAmount)) : ''}
                    onChange={(e) => handleIdrChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#E2D8C3] text-sm font-extrabold text-[#1F6352] tabular-nums focus:outline-none focus:border-[#1F6352]"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[10, 50, 100, 500].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSarChange(String(preset))}
                    className="btn-3d-cream px-2.5 py-1 text-[11px] tabular-nums cursor-pointer"
                  >
                    {preset} SAR
                  </button>
                ))}
              </div>

              <label className="flex items-center justify-between gap-2 pt-2 border-t border-[#E6DEC8] text-[11px]">
                <span className="font-semibold text-[#56655D]">{uiText("Sesuaikan kurs 1 SAR (Rp):")}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={sarRate || ''}
                  onChange={(e) => handleRateChange(e.target.value)}
                  className="w-24 px-2 py-1 rounded-lg bg-white border border-[#D6CCB3] text-right font-bold text-[#1C2B25] tabular-nums"
                />
              </label>
            </section>
          </div>

          {/* Kolom Kanan: Kalimat Arab Sehari-hari */}
          <section className="lg:col-span-7 bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#1C2B25]">{uiText("Kalimat Arab Sehari-hari")}</h2>
              <p className="text-xs text-[#56655D]">{uiText("Ketuk tombol “Ucapkan” untuk mendengar pelafalan dialek Arab (ar-SA).")}</p>
            </div>

            {/* 5 Category Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto custom-scroll pb-1">
              {phraseTabs.map((tab) => {
                const active = phraseFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setPhraseFilter(tab)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 border-2 ${
                      active
                        ? 'bg-[#1F6352] border-[#164A3D] text-white'
                        : 'bg-[#F4EFE6] border-[#DFD5C0] text-[#4B5B53] hover:border-[#1F6352]/40'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="space-y-3">
              {filteredPhrases.map((phrase) => {
                const isSpeaking = speakingId === `phrase-${phrase.id}`;
                return (
                  <article
                    key={phrase.id}
                    className="rounded-2xl bg-[#F4EFE6] border border-[#DFD5C0] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-extrabold text-[#B45309] uppercase tracking-wide">
                          {phrase.category}
                        </div>
                        <h3 className="text-sm sm:text-base font-extrabold text-[#1C2B25]">
                          {phrase.meaning}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleSpeak(`phrase-${phrase.id}`, phrase.arabic)}
                          className={`px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                            isSpeaking ? 'btn-3d-green' : 'btn-3d-gold'
                          }`}
                        >
                          {isSpeaking ? (
                            <VolumeX className="w-3.5 h-3.5" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                          {isSpeaking ? 'Stop' : 'Ucapkan'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              `${phrase.meaning}\n${phrase.arabic}\n${phrase.latin}`,
                              'Frasa Arab disalin'
                            )
                          }
                          className="btn-3d-cream px-2.5 py-1.5 text-xs cursor-pointer"
                          aria-label="Salin frasa"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.1]">
                      {phrase.arabic}
                    </p>
                    <p className="text-xs sm:text-sm italic font-semibold text-[#1F6352]">
                      {phrase.latin}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // ---------------- HALAMAN UTAMA PANDUAN UMROH (HUB) ----------------
  const activeRegionLabel =
    haramainCity === 'makkah'
      ? 'Makkah Al-Mukarramah (UTC+3)'
      : 'Madinah Al-Munawwarah (UTC+3)';

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1F6352] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Beranda")}</button>
        <span className="text-xs font-bold text-[#56655D]">{uiText("Panduan Umroh Lengkap")}</span>
      </div>

      {/* Banner Jadwal Sholat Makkah & Madinah */}
      <section className="bg-gradient-to-r from-[#1F6352] via-[#246E5B] to-[#1F6352] text-white rounded-2xl p-5 shadow-md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Kolom Kiri: Tab Makkah/Madinah + Keterangan Wilayah */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setHaramainCity('makkah')}
                className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap border ${
                  haramainCity === 'makkah'
                    ? 'bg-[#FACC15] border-[#EAB308] text-[#1F2937] shadow-sm'
                    : 'bg-white/15 border-white/25 text-white hover:bg-white/25'
                }`}
              >
                Makkah
              </button>
              <button
                type="button"
                onClick={() => setHaramainCity('madinah')}
                className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap border ${
                  haramainCity === 'madinah'
                    ? 'bg-[#FACC15] border-[#EAB308] text-[#1F2937] shadow-sm'
                    : 'bg-white/15 border-white/25 text-white hover:bg-white/25'
                }`}
              >
                Madinah
              </button>
            </div>

            <div className="rounded-xl bg-white/12 border border-white/20 p-3.5 space-y-1">
              <div className="text-sm font-extrabold text-[#FDE68A]">{activeRegionLabel}</div>
              <p className="text-[11px] text-white/85 leading-relaxed">{uiText("Jadwal otomatis mengikuti wilayah ")}{haramainCity === 'makkah' ? 'Makkah' : 'Madinah'}{uiText(" (Umm al-Qura) dan terpisah dari lokasi Beranda.")}</p>
            </div>
          </div>

          {/* Kolom Tengah: Tanggal Hijriyah & Masehi + Jam Real-time UTC+3 + Countdown */}
          <div className="lg:col-span-3 text-center lg:text-left space-y-1 lg:border-x lg:border-white/15 lg:px-4">
            <div className="text-xs font-bold text-[#FDE68A]">
              {activeSchedule.hijriText || saudiTime.hijri}
            </div>
            <div className="text-[11px] text-white/80">{saudiTime.gregorian}</div>
            <div className="text-3xl font-extrabold tracking-tight tabular-nums pt-0.5">
              {saudiTime.clock}
              <span className="text-xs font-semibold text-white/75 ml-1.5">UTC+3</span>
            </div>
            <div className="text-xs font-semibold text-white/90 pt-0.5">
              Menuju <span className="text-[#FDE68A] font-extrabold">{uiText(nextPrayer.label)}</span> ({nextPrayer.time}) ·{' '}
              <span className="font-mono tabular-nums text-[#FDE68A]">{nextPrayer.countdown}</span>
            </div>
          </div>

          {/* Kolom Kanan: Grid 6 Waktu Sholat */}
          <div className="lg:col-span-5 grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2">
            {HARAMAIN_PRAYER_SLOTS.map((slot) => {
              const isNext = nextPrayer.key === slot.key;
              return (
                <div
                  key={slot.key}
                  className={`rounded-xl px-2.5 py-2 text-center border transition-colors ${
                    isNext
                      ? 'bg-[#FACC15] border-[#EAB308] text-[#1F2937]'
                      : 'bg-white/12 border-white/20 text-white'
                  }`}
                >
                  <div
                    className={`text-[10px] font-bold uppercase tracking-wide ${
                      isNext ? 'text-[#451A03]' : 'text-white/75'
                    }`}
                  >
                    {uiText(slot.label)}
                  </div>
                  <div className="text-sm font-extrabold tabular-nums mt-0.5">
                    {activeSchedule[slot.key]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Grid 6 Kartu Sub-Menu Umroh */}
      <div className="category-grid umroh-menu-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 my-4">
        {UMROH_SUBMENU_CARDS.map((card) => {
          const dynamicSubtitle =
            card.id === 'checklist'
              ? `${defaultCheckedCount}/12 siap • Larangan Ihram`
              : card.subtitle;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => navigateSub(card.id)}
              className="card-3d-tactile p-4 flex items-center justify-between gap-3 text-left"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-14 h-14 rounded-2xl border-2 border-b-4 overflow-hidden shrink-0 flex items-center justify-center"
                  style={{ backgroundColor: card.iconBg, borderColor: card.iconBorder }}
                >
                  <img
                    src={card.iconSrc}
                    alt={uiText(card.title)}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[#1C2B25] leading-snug">
                    {uiText(card.title)}
                  </div>
                  <div className="text-xs text-[#56655D] mt-0.5 truncate">{dynamicSubtitle}</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#1F6352] shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Panel Bawah 2 Kolom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Kolom Kiri: Mini Widget Counter Thawaf & Sa'i */}
        <section className="lg:col-span-6 bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#1C2B25]">{uiText("Penghitung thawaf & sa'i")}</h2>
              <p className="text-xs text-[#56655D]">{uiText("Tersinkron dengan mode layar penuh.")}</p>
            </div>

            <div className="inline-flex items-center gap-1 bg-[#EFE8D8] p-1 rounded-xl border border-[#DFD5C0]">
              <button
                type="button"
                onClick={() => setCounterMode('thawaf')}
                className={`px-3 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                  counterMode === 'thawaf'
                    ? 'bg-[#1F6352] text-white'
                    : 'text-[#56655D] hover:text-[#1C2B25]'
                }`}
              >
                Thawaf (7x)
              </button>
              <button
                type="button"
                onClick={() => setCounterMode('sai')}
                className={`px-3 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                  counterMode === 'sai'
                    ? 'bg-[#1F6352] text-white'
                    : 'text-[#56655D] hover:text-[#1C2B25]'
                }`}
              >
                Sa&apos;i (7x)
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <SevenSegmentRing count={activeCount} mode={counterMode} size={156} strokeWidth={13} />

            <div className="flex-1 w-full rounded-xl bg-[#F4EFE6] border border-[#DFD5C0] p-3.5 space-y-1.5">
              <div className="text-[11px] font-extrabold text-[#1F6352]">
                {uiText(mainCounterDua.title)}
              </div>
              <p className="font-arabic text-right text-lg text-[#1C2B25] leading-[1.9]">
                {mainCounterDua.arabic}
              </p>
              <p className="text-[11px] italic text-[#4B5B53] line-clamp-2">
                {mainCounterDua.latin}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={incrementCounter}
              disabled={activeCount >= 7}
              className="btn-3d-green flex-1 py-2.5 px-4 text-xs sm:text-sm cursor-pointer"
            >
              {uiText(activeCount >= 7 ? 'Selesai (7 / 7)' : '+ Putaran Berikutnya')}
            </button>
            <button
              type="button"
              onClick={resetCounter}
              className="btn-3d-cream px-3 py-2.5 text-xs cursor-pointer"
              aria-label={uiText("Ulang hitungan putaran")}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigateSub('counter')}
              className="btn-3d-cream px-3 py-2.5 text-xs font-extrabold whitespace-nowrap cursor-pointer"
            >{uiText("Layar Penuh")}</button>
          </div>
        </section>

        {/* Kolom Kanan: Urutan Manasik Umroh */}
        <section className="lg:col-span-6 bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#1C2B25]">{uiText("Urutan Manasik Umroh")}</h2>
              <p className="text-xs text-[#56655D]">Klik langkah untuk membuka bacaan lengkap.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveManasikStep(1);
                navigateSub('manasik');
              }}
              className="text-xs font-extrabold text-[#1F6352] hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
            {UMROH_MANASIK_STEPS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setActiveManasikStep(s.step);
                  navigateSub('manasik');
                }}
                className="rounded-xl bg-[#F4EFE6] hover:bg-[#E3EFEA] border border-[#DFD5C0] hover:border-[#1F6352] px-3.5 py-3 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-extrabold text-[#1F6352] shrink-0 tabular-nums"
                    style={{ backgroundColor: s.iconBg, borderColor: s.iconBorder }}
                  >
                    {s.step}
                  </span>
                  <span className="text-xs font-extrabold text-[#1C2B25] leading-tight">
                    {s.step}. {s.shortTitle}
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#1F6352] shrink-0" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
