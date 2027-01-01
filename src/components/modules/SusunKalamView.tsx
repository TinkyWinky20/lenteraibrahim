import { useUiText } from '../../services/UiLanguageContext';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  Volume2,
  Lightbulb,
  Search,
  RotateCcw,
  Target,
  Play,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import {
  fetchEquranSurahDetail,
  fetchEquranSurahList,
  getAyahAudioUrl,
  getSurahAudioUrl,
  tokenizeArabicAyah,
  type EquranSurahDetail,
  type EquranSurahSummary,
} from '../../services/equranApi';
import type { ResultPopupState, SusunKalamModeKey, UserProgress } from '../../types';

type GameMode = 'tebak-kata' | 'susun-ayat';
type FilterMode = 'all' | 'juz30' | 'selesai' | 'berjalan' | 'belum';

const MODE_TO_KEY: Record<GameMode, SusunKalamModeKey> = {
  'tebak-kata': 'mode1',
  'susun-ayat': 'mode2',
};

const KEY_TO_MODE: Record<SusunKalamModeKey, GameMode> = {
  mode1: 'tebak-kata',
  mode2: 'susun-ayat',
};

function computeStarsFromAccuracy(accuracy: number): number {
  if (accuracy >= 90) return 3;
  if (accuracy >= 70) return 2;
  return 1;
}

interface SusunKalamViewProps {
  progress: UserProgress;
  initialSurahNumber?: number | null;
  onCompleteSurah: (surahNumber: number, accuracy: number, xp: number) => void;
  onStartSurah: (surahNumber: number) => void;
  onSaveSurahProgress?: (
    surahNumber: number,
    surahName: string,
    modeKey: SusunKalamModeKey,
    payload: {
      completedAyahNum?: number | null;
      lastAyat: number;
      totalAyahs: number;
      stars?: number;
      isFinished?: boolean;
      resetMode?: boolean;
    }
  ) => void;
  onShowResult: (state: ResultPopupState) => void;
  onBack: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatShortArabicSurahName(raw: string): string {
  return raw
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/^سورة\s+/u, '')
    .replace(/\u0671/g, 'ا')
    .trim();
}

export const SusunKalamView: React.FC<SusunKalamViewProps> = ({
  progress,
  initialSurahNumber,
  onCompleteSurah,
  onStartSurah,
  onSaveSurahProgress,
  onShowResult,
  onBack,
}) => {
  const uiText = useUiText();
  const [surahs, setSurahs] = useState<EquranSurahSummary[]>([]);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [listLoading, setListLoading] = useState(true);

  // Selected surah & API detail
  const [selectedNum, setSelectedNum] = useState<number | null>(initialSurahNumber ?? null);
  const [detail, setDetail] = useState<EquranSurahDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Selected mushaf & mode on preparation screen
  const [selectedMushaf, setSelectedMushaf] = useState<'utsmani' | 'kemenag'>(
    progress.settings.quranPrefs.mushaf
  );
  const [selectedMode, setSelectedMode] = useState<GameMode>('tebak-kata');

  // Active mode (null = start screen for surah)
  const [mode, setMode] = useState<GameMode | null>(null);
  const [ayahIdx, setAyahIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [correctSteps, setCorrectSteps] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Mode Susun Ayat state
  const [placed, setPlaced] = useState<number[]>([]);

  // Mode Tebak Kata state
  const [filledBlanks, setFilledBlanks] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Keep the title and controls visible when entering or leaving a mobile mission.
  useEffect(() => {
    if (window.matchMedia('(max-width: 767px)').matches) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [selectedNum, mode]);

  useEffect(() => {
    fetchEquranSurahList()
      .then((data) => setSurahs(data))
      .catch(() => {})
      .finally(() => setListLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedNum) {
      setDetail(null);
      setMode(null);
      return;
    }
    let cancelled = false;
    setDetailLoading(true);
    setMode(null);
    fetchEquranSurahDetail(selectedNum, selectedMushaf, progress.settings.language)
      .then((data) => {
        if (!cancelled) setDetail(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedNum, selectedMushaf, progress.settings.language]);

  useEffect(() => {
    return () => audioRef.current?.pause();
  }, []);

  // Build playable ayahs (cap at 12 ayahs for very long surahs so sessions stay fun & crisp)
  const playableAyahs = useMemo(() => {
    if (!detail) return [];
    return detail.ayat
      .map((a) => ({ ...a, tokens: tokenizeArabicAyah(a.teksArab) }))
      .filter((a) => a.tokens.length >= 2)
      .slice(0, 12);
  }, [detail]);

  // All words across this surah for realistic Tebak Kata distractors
  const wordPool = useMemo(() => {
    const set = new Set<string>();
    playableAyahs.forEach((a) => a.tokens.forEach((w) => set.add(w)));
    return Array.from(set);
  }, [playableAyahs]);

  const currentAyah = playableAyahs[ayahIdx];

  // Susun Ayat shuffled tiles
  const shuffledTokens = useMemo(() => {
    if (!currentAyah) return [];
    return shuffle(currentAyah.tokens.map((text, origIdx) => ({ text, origIdx })));
  }, [currentAyah]);

  // Tebak Kata blank index + 4 random options
  const blankChallenge = useMemo(() => {
    if (!currentAyah) return { blankIdx: 0, targetWord: '', options: [] as string[] };
    const blankIdx = Math.min(
      currentAyah.tokens.length - 1,
      Math.max(0, Math.floor(currentAyah.tokens.length / 2))
    );
    const targetWord = currentAyah.tokens[blankIdx];
    const distractors = shuffle(wordPool.filter((w) => w !== targetWord)).slice(0, 3);
    const fallbackPool = ['اللَّهُ', 'رَبِّ', 'الْحَمْدُ', 'إِنَّ', 'مِنْ', 'عَلَى'];
    while (distractors.length < 3) {
      const f = fallbackPool[distractors.length];
      if (f !== targetWord && !distractors.includes(f)) distractors.push(f);
      else distractors.push(`وَمَا`);
    }
    return { blankIdx, targetWord, options: shuffle([targetWord, ...distractors]) };
  }, [currentAyah, wordPool]);

  const playCurrentAudio = (url?: string | null) => {
    const src =
      url ||
      (currentAyah ? getAyahAudioUrl(currentAyah.globalNumber) : null) ||
      (detail ? getSurahAudioUrl(detail.nomor) : null);
    if (!src) return;
    if (!audioRef.current) audioRef.current = new Audio();
    audioRef.current.src = src;
    audioRef.current.play().catch(() => {});
  };

  const startSession = (chosenMode: GameMode, startFromIdx = 0, resetMode = false) => {
    if (!detail) return;
    const total = Math.max(1, playableAyahs.length);
    const safeStart = Math.max(0, Math.min(startFromIdx, total - 1));
    setSelectedMode(chosenMode);
    setMode(chosenMode);
    setAyahIdx(safeStart);
    setHearts(3);
    setMistakes(0);
    setCorrectSteps(0);
    setPlaced([]);
    setFilledBlanks(null);
    setFeedback('idle');
    setShowHint(false);
    onStartSurah(detail.nomor);
    onSaveSurahProgress?.(detail.nomor, detail.namaLatin, MODE_TO_KEY[chosenMode], {
      lastAyat: safeStart + 1,
      totalAyahs: total,
      resetMode,
    });
  };

  const finishSurah = (finalHearts: number, finalMistakes: number, totalSteps: number) => {
    if (!detail) return;
    const activeMode = mode ?? selectedMode;
    const accuracy = Math.max(40, Math.round((totalSteps / Math.max(1, totalSteps + finalMistakes)) * 100));
    const stars = computeStarsFromAccuracy(accuracy);
    const nextSurahNum = detail.nomor < 114 ? detail.nomor + 1 : 1;
    const lastNum = playableAyahs[playableAyahs.length - 1]?.nomorAyat ?? playableAyahs.length;
    onSaveSurahProgress?.(detail.nomor, detail.namaLatin, MODE_TO_KEY[activeMode], {
      completedAyahNum: lastNum,
      lastAyat: playableAyahs.length,
      totalAyahs: playableAyahs.length,
      stars,
      isFinished: true,
    });
    onCompleteSurah(detail.nomor, accuracy, 100);
    onShowResult({
      open: true,
      title: `Surah ${detail.namaLatin} Selesai!`,
      subtitle: `Mode ${activeMode === 'tebak-kata' ? '1 (Tebak Kata)' : '2 (Susun Ayat)'} tuntas! +100 XP ditambahkan ke profilmu.`,
      accuracy,
      xpEarned: 100,
      heartsLeft: finalHearts,
      maxHearts: 3,
      primaryLabel: 'SURAH BERIKUTNYA',
      secondaryLabel: 'Main Lagi',
      tertiaryLabel: 'Daftar Surah',
      onPrimary: () => setSelectedNum(nextSurahNum),
      onSecondary: () => startSession(activeMode, 0, true),
      onTertiary: () => setSelectedNum(null),
    });
  };

  const triggerGameOver = (finalMistakes: number, totalSteps: number) => {
    const accuracy = Math.round((totalSteps / Math.max(1, totalSteps + finalMistakes)) * 100);
    onShowResult({
      open: true,
      title: 'Kesempatan Habis',
      subtitle: '3 hati habis.',
      accuracy,
      xpEarned: 0,
      heartsLeft: 0,
      maxHearts: 3,
      onPrimary: () => startSession(mode ?? 'susun-ayat', ayahIdx),
      onSecondary: () => setMode(null),
    });
  };

  const handleSusunPick = (tileIdx: number) => {
    if (!currentAyah || feedback === 'correct' || !detail) return;
    const expectedOrig = placed.length;
    const picked = shuffledTokens[tileIdx];
    if (picked.origIdx === expectedOrig) {
      const nextPlaced = [...placed, tileIdx];
      const nextCorrect = correctSteps + 1;
      setPlaced(nextPlaced);
      setCorrectSteps(nextCorrect);
      setFeedback('idle');

      if (nextPlaced.length === currentAyah.tokens.length) {
        setFeedback('correct');
        const nextIdx = ayahIdx + 1;
        const completedNum = currentAyah.nomorAyat;
        setTimeout(() => {
          if (nextIdx < playableAyahs.length) {
            setAyahIdx(nextIdx);
            setPlaced([]);
            setFeedback('idle');
            setShowHint(false);
            onSaveSurahProgress?.(detail.nomor, detail.namaLatin, 'mode2', {
              completedAyahNum: completedNum,
              lastAyat: nextIdx + 1,
              totalAyahs: playableAyahs.length,
            });
          } else {
            finishSurah(hearts, mistakes, nextCorrect);
          }
        }, 650);
      }
    } else {
      const nextHearts = Math.max(0, hearts - 1);
      const nextMistakes = mistakes + 1;
      setHearts(nextHearts);
      setMistakes(nextMistakes);
      setFeedback('wrong');
      if (nextHearts === 0) triggerGameOver(nextMistakes, correctSteps);
    }
  };

  const handleTebakPick = (word: string) => {
    if (!currentAyah || feedback === 'correct' || !detail) return;
    if (word === blankChallenge.targetWord) {
      const nextCorrect = correctSteps + 1;
      setFilledBlanks(word);
      setCorrectSteps(nextCorrect);
      setFeedback('correct');
      const nextIdx = ayahIdx + 1;
      const completedNum = currentAyah.nomorAyat;
      setTimeout(() => {
        if (nextIdx < playableAyahs.length) {
          setAyahIdx(nextIdx);
          setFilledBlanks(null);
          setFeedback('idle');
          setShowHint(false);
          onSaveSurahProgress?.(detail.nomor, detail.namaLatin, 'mode1', {
            completedAyahNum: completedNum,
            lastAyat: nextIdx + 1,
            totalAyahs: playableAyahs.length,
          });
        } else {
          finishSurah(hearts, mistakes, nextCorrect);
        }
      }, 750);
    } else {
      const nextHearts = Math.max(0, hearts - 1);
      const nextMistakes = mistakes + 1;
      setHearts(nextHearts);
      setMistakes(nextMistakes);
      setFeedback('wrong');
      if (nextHearts === 0) triggerGameOver(nextMistakes, correctSteps);
    }
  };

  // ---------------- VIEW 1: PILIH SURAH (114) ----------------
  if (!selectedNum) {
    const completedCount = progress.completedSurahs.length;
    const inProgressIds = progress.inProgressSurahs.filter(
      (n) => !progress.completedSurahs.includes(n)
    );
    const inProgressCount = inProgressIds.length;
    const pctDone = Math.round((completedCount / 114) * 100);

    const fallbackSurahNum = inProgressIds[0] ?? 1;
    const fallbackProg = progress.susunKalamProgress?.[fallbackSurahNum];
    const lastMission = progress.susunKalamLastMission ?? {
      surahNumber: fallbackSurahNum,
      surahName: surahs.find((s) => s.nomor === fallbackSurahNum)?.namaLatin ?? 'Al-Fatihah',
      mode: 'mode1' as SusunKalamModeKey,
      currentAyah: fallbackProg?.mode1.lastAyat ?? 1,
      totalAyahs: surahs.find((s) => s.nomor === fallbackSurahNum)?.jumlahAyat ?? 7,
    };

    const q = search.trim().toLowerCase();
    const filtered = surahs.filter((s) => {
      const matchesSearch =
        !q ||
        s.namaLatin.toLowerCase().includes(q) ||
        String(s.nomor).includes(q) ||
        s.arti.toLowerCase().includes(q);
      if (!matchesSearch) return false;

      const isDone = progress.completedSurahs.includes(s.nomor);
      const isRunning = !isDone && progress.inProgressSurahs.includes(s.nomor);

      if (filterMode === 'juz30') return s.nomor >= 78;
      if (filterMode === 'selesai') return isDone;
      if (filterMode === 'berjalan') return isRunning;
      if (filterMode === 'belum') return !isDone && !isRunning;
      return true;
    });

    return (
      <div className="mission-list space-y-4">
        {/* 1. HEADER 2 KOLOM ATAS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Kartu Kiri Emerald */}
          <div className="lg:col-span-8 relative overflow-hidden bg-gradient-to-br from-[#1F6352] to-[#267561] text-white rounded-2xl p-6 flex flex-col justify-center shadow-[0_6px_20px_rgba(31,99,82,0.16)]">
            <svg
              viewBox="0 0 180 180"
              className="pointer-events-none absolute -right-10 -bottom-12 w-48 h-48 opacity-10"
              fill="none"
              aria-hidden="true"
            >
              <rect x="35" y="35" width="110" height="110" stroke="#FCD34D" strokeWidth="1.8" />
              <rect x="35" y="35" width="110" height="110" transform="rotate(45 90 90)" stroke="#FCD34D" strokeWidth="1.8" />
              <circle cx="90" cy="90" r="36" stroke="#FCD34D" strokeWidth="1.4" />
            </svg>

            <div className="relative z-10 max-w-xl space-y-2">
              <h1 className="text-xl sm:text-2xl font-extrabold leading-snug tracking-tight">
                Latih Hafalan dengan Memilih Urutan Kata demi Kata!
              </h1>
              <p className="text-xs sm:text-[13px] text-white/85 leading-relaxed">
                Pilih surah dari 114 Surah Al-Qur&apos;an, susun potongan katanya dengan tepat, dan raih bintang di setiap surah.
              </p>
            </div>
          </div>

          {/* Kartu Kanan Progres Hafalan */}
          <div className="lg:col-span-4 bg-[#FCF9F2] border border-[#E6DEC8] rounded-2xl p-4 space-y-2.5 flex flex-col justify-between shadow-[0_2px_12px_rgba(68,54,32,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1C2B25]">
                <Target className="w-4 h-4 text-[#C2851E]" />{uiText("Progres Hafalan")}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#EFE9DC] border border-[#E2D8C2] text-[10.5px] font-bold text-[#1F6352] tabular-nums">
                {completedCount}/114 Surah
              </span>
            </div>

            {/* Capsule Progress Bar with centered percentage */}
            <div className="relative h-5 rounded-full bg-[#EDE6D6] border border-[#E0D6C1] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#1F6352] to-[#309077] transition-all duration-300"
                style={{ width: `${Math.max(pctDone > 0 ? 4 : 0, pctDone)}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[10.5px] font-extrabold text-[#1C2B25] tabular-nums">
                {pctDone}% Selesai
              </span>
            </div>

            {/* 2 Mini Stat Boxes */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-[#F4EFE6] border border-[#E6DEC8] px-3 py-1.5 flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#6E675C]">Selesai</span>
                <span className="text-sm font-extrabold text-[#1F6352] tabular-nums">
                  {completedCount}
                </span>
              </div>
              <div className="rounded-xl bg-[#F4EFE6] border border-[#E6DEC8] px-3 py-1.5 flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#6E675C]">Berjalan</span>
                <span className="text-sm font-extrabold text-[#D97706] tabular-nums">
                  {inProgressCount}
                </span>
              </div>
            </div>

            {/* Golden CTA: Lanjutkan Misi Terakhir */}
            <button
              type="button"
              onClick={() => {
                setSelectedMode(KEY_TO_MODE[lastMission.mode ?? 'mode1']);
                setSelectedNum(lastMission.surahNumber);
              }}
              className="w-full btn-3d-gold px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <div className="min-w-0 leading-tight">
                <div className="text-[9px] font-extrabold tracking-[0.06em] text-[#5B4105] uppercase">{uiText("LANJUTKAN MISI TERAKHIR")}</div>
                <div className="text-xs font-extrabold text-[#1C2B25] truncate mt-0.5">
                  QS. {lastMission.surahName} ({lastMission.currentAyah}/{lastMission.totalAyahs} Ayat)
                </div>
              </div>
              <Play className="w-4 h-4 text-[#1C2B25] fill-[#1C2B25] shrink-0" />
            </button>
          </div>
        </div>

        {/* 2. BARIS PENCARIAN & FILTER */}
        <div className="bg-[#FCF9F2] border border-[#E6DEC8] rounded-2xl p-2.5 shadow-[0_2px_10px_rgba(68,54,32,0.03)]">
          <div className="flex flex-col md:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[#7A877F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={uiText("Cari dari 114 surah (misal: Al-Fatihah, Yasin, 18)...")}
                className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#F4EFE6]/70 border border-[#E6DEC8] text-xs text-[#1C2B25] placeholder:text-[#8B8273] focus:outline-none focus:ring-2 focus:ring-[#1F6352]"
              />
            </div>

            <label className="inline-flex items-center gap-2 bg-[#F4EFE6]/70 border border-[#E6DEC8] rounded-xl px-3.5 py-2 text-xs font-medium text-[#1C2B25] cursor-pointer shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#56655D] shrink-0" />
              <select
                value={filterMode}
                onChange={(e) => setFilterMode(e.target.value as FilterMode)}
                aria-label={uiText("Filter daftar surah")}
                className="bg-transparent text-xs font-semibold focus:outline-none cursor-pointer pr-1"
              >
                <option value="all">Semua Surah (114)</option>
                <option value="juz30">Juz 30 (Amma)</option>
                <option value="selesai">Selesai</option>
                <option value="berjalan">Berjalan</option>
                <option value="belum">Belum Dimulai</option>
              </select>
            </label>

            <button
              type="button"
              onClick={() =>
                setFilterMode((prev) => (prev === 'berjalan' ? 'all' : 'berjalan'))
              }
              className={`bg-[#FEF3C7] border rounded-xl px-3.5 py-2 text-xs font-semibold text-[#92400E] flex items-center justify-center gap-1.5 cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                filterMode === 'berjalan'
                  ? 'border-[#D97706] ring-1 ring-[#D97706]'
                  : 'border-[#FDE68A] hover:brightness-95'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#EA580C]" />
              {inProgressCount} Berjalan
            </button>
          </div>
        </div>

        {/* 3. GRID 114 KARTU SURAH */}
        {listLoading ? (
          <div className="py-12 text-center text-sm text-[#56655D]">{uiText("Memuat daftar 114 surah...")}</div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-10 text-center space-y-2">
            <div className="text-sm font-bold text-[#1C2B25]">{uiText("Surah tidak ditemukan")}</div>
            <p className="text-xs text-[#6E675C]">{uiText("Coba ubah kata kunci pencarian atau pilih filter “Semua Surah (114)”.")}</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setFilterMode('all');
              }}
              className="mt-1 inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[#1F6352] text-white text-xs font-semibold cursor-pointer"
            >{uiText("Hapus penyaring")}</button>
          </div>
        ) : (
          <div className="mission-surah-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {filtered.map((s) => {
              const savedSurah = progress.susunKalamProgress?.[s.nomor];
              const m1Done = Boolean(savedSurah?.mode1.isFinished);
              const m2Done = Boolean(savedSurah?.mode2.isFinished);
              const done = progress.completedSurahs.includes(s.nomor) || m1Done || m2Done;
              const m1Count = savedSurah?.mode1.completedAyat.length ?? 0;
              const m2Count = savedSurah?.mode2.completedAyat.length ?? 0;
              const bestCompleted = Math.max(m1Count, m2Count);
              const inProg = !done && (progress.inProgressSurahs.includes(s.nomor) || bestCompleted > 0);
              const shortArabic = formatShortArabicSurahName(s.nama);
              const revLabel =
                s.tempatTurun === 'Madinah' || s.tempatTurun.toLowerCase().includes('medin')
                  ? 'Madaniyah'
                  : 'Makkiyah';
              const progTot = Math.min(12, s.jumlahAyat);
              const progCur = done ? s.jumlahAyat : bestCompleted;
              const progPct = done
                ? 100
                : inProg
                ? Math.min(95, Math.max(12, Math.round((progCur / Math.max(1, progTot)) * 100)))
                : 0;

              return (
                <button
                  key={s.nomor}
                  type="button"
                  onClick={() => setSelectedNum(s.nomor)}
                  className="card-3d-tactile p-3 flex flex-col justify-between text-left"
                >
                  {/* Top Row: Number Box + Optional Progress Pill & Star */}
                  <div className="flex items-center justify-between gap-1">
                    <span className="w-6 h-6 rounded-md bg-[#EFE9DC] text-[11px] font-bold text-[#374151] flex items-center justify-center tabular-nums shrink-0">
                      {s.nomor}
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                      {inProg && (
                        <span className="px-1.5 py-0.5 rounded-md bg-[#FEF3C7] border border-[#FDE68A] text-[9px] font-extrabold text-[#B45309] tabular-nums leading-none">
                          {progCur}/{progTot}
                        </span>
                      )}
                      <Star
                        className={`w-4 h-4 ${
                          done
                            ? 'text-[#EAB308] fill-[#FACC15]'
                            : inProg
                            ? 'text-[#EAB308] fill-[#FDE68A]'
                            : 'text-[#D6CEC0] fill-[#DDD5C7]'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Center Arabic Surah Name Box */}
                  <div className="bg-[#F4EFE6]/90 rounded-xl py-3.5 my-2.5 flex items-center justify-center px-2">
                    <span className="font-arabic text-xl font-bold text-[#1F2937] leading-none">
                      {shortArabic}
                    </span>
                  </div>

                  {/* Bottom Info + Mini Progress Bar */}
                  <div className="space-y-1.5">
                    <div>
                      <div className="text-xs font-bold text-[#1F2937] leading-snug break-words">
                        {s.namaLatin}
                      </div>
                      <div className="text-[10px] text-gray-500 leading-snug mt-0.5">
                        {s.jumlahAyat} Ayat &bull; {revLabel}
                      </div>
                    </div>

                    <div className="h-1.5 rounded-full bg-[#EFE9DC] overflow-hidden">
                      {progPct > 0 && (
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            done ? 'bg-[#1F6352]' : 'bg-[#EA8C24]'
                          }`}
                          style={{ width: `${progPct}%` }}
                        />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ---------------- VIEW 2: LAYAR PERSIAPAN / MULAI SURAH ----------------
  if (!mode) {
    const surahProg = detail ? progress.susunKalamProgress?.[detail.nomor] : undefined;
    const totalPlayable = detail ? Math.max(1, playableAyahs.length) : 7;

    const m1 = surahProg?.mode1 ?? { completedAyat: [], lastAyat: 1, stars: 0, isFinished: false };
    const m2 = surahProg?.mode2 ?? { completedAyat: [], lastAyat: 1, stars: 0, isFinished: false };

    const activeStats = selectedMode === 'tebak-kata' ? m1 : m2;
    const completedAyahs = activeStats.isFinished
      ? totalPlayable
      : Math.min(totalPlayable, activeStats.completedAyat.length);
    const progressPct = Math.round((completedAyahs / totalPlayable) * 100);
    const hasProgress =
      !activeStats.isFinished && (activeStats.completedAyat.length > 0 || activeStats.lastAyat > 1);
    const nextAyahNumber = hasProgress
      ? Math.min(totalPlayable, Math.max(1, activeStats.lastAyat))
      : 1;
    const revLabel = detail
      ? detail.tempatTurun === 'Madinah' || detail.tempatTurun.toLowerCase().includes('medin')
        ? 'MADANIYAH'
        : 'MAKKIYAH'
      : 'MAKKIYAH';

    return (
      <div className="mission-setup max-w-4xl mx-auto space-y-4">
        {detailLoading || !detail ? (
          <div className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-12 text-center text-sm text-[#56655D]">
            Menyiapkan ayat untuk latihan…
          </div>
        ) : (
          <div className="bg-[#FCF9F2] border border-[#E6DEC8] rounded-3xl overflow-hidden shadow-sm">
            {/* Header Banner Hijau Zamrud */}
            <div className="mission-heading bg-gradient-to-r from-[#1F6352] to-[#267561] px-6 md:px-7 py-5 md:py-6 text-white flex items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="text-[#FCD34D] text-[11px] font-bold tracking-wider uppercase">
                  MISI SURAH #{detail.nomor} &bull; {revLabel}
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
                  QS. {detail.namaLatin} ({detail.jumlahAyat} Ayat)
                </h1>
              </div>

              <div className="mission-arabic font-arabic text-3xl md:text-4xl font-bold text-white shrink-0 leading-none">
                {detail.nama}
              </div>
            </div>

            {/* Isi Kartu */}
            <div className="mission-body p-6 md:p-7 space-y-6">
              {/* Baris Progres Mode */}
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5 text-[#1C2B25]">
                  <span>{uiText("Progres Mode ")}{uiText(selectedMode === 'tebak-kata' ? '1' : '2')}</span>
                  <span className="tabular-nums text-[#1F6352]">
                    {completedAyahs}/{totalPlayable} Ayat ({progressPct}%)
                  </span>
                </div>
                <div className="h-2.5 bg-[#E6DEC8]/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1F6352] rounded-full transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* 3 Ikon Info Fitur Terpusat */}
              <div className="mission-features flex items-center justify-center gap-8 md:gap-12 py-1">
                <button
                  type="button"
                  onClick={() => playCurrentAudio(getSurahAudioUrl(detail.nomor))}
                  className="text-center group cursor-pointer"
                  title="Putar contoh audio tilawah"
                >
                  <div className="w-11 h-11 rounded-xl overflow-hidden mx-auto mb-1.5 bg-[#D6EAF8] shadow-xs transition-transform group-hover:scale-105">
                    <img
                      src="/assets/aistudio/image_52107385.webp"
                      alt="Audio Tilawah"
                      className="w-full h-full object-cover scale-[1.06]"
                    />
                  </div>
                  <div className="text-[11px] font-semibold text-gray-600">Audio Tilawah</div>
                </button>

                <div className="text-center">
                  <div className="w-11 h-11 rounded-xl overflow-hidden mx-auto mb-1.5 bg-[#FADBD8] shadow-xs">
                    <img
                      src="/assets/aistudio/image_640026db.webp"
                      alt={uiText("3 Kesempatan")}
                      className="w-full h-full object-cover scale-[1.06]"
                    />
                  </div>
                  <div className="text-[11px] font-semibold text-gray-600">{uiText("3 Kesempatan")}</div>
                </div>

                <div className="text-center">
                  <div className="w-11 h-11 rounded-xl overflow-hidden mx-auto mb-1.5 bg-[#FEF3C7] shadow-xs">
                    <img
                      src="/assets/aistudio/image_63ba0dd7.webp"
                      alt={uiText("Bantuan Kata")}
                      className="w-full h-full object-cover scale-[1.06]"
                    />
                  </div>
                  <div className="text-[11px] font-semibold text-gray-600">{uiText("Bantuan Kata")}</div>
                </div>
              </div>

              {/* Bagian PILIH MUSHAF */}
              <div>
                <div className="text-[11px] font-bold tracking-wider text-gray-500 uppercase mb-2">
                  PILIH MUSHAF:
                </div>
                <div className="mission-mushaf bg-[#F4EFE6] border border-[#E6DEC8] p-1.5 rounded-2xl grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedMushaf('utsmani')}
                    aria-pressed={selectedMushaf === 'utsmani'}
                    className={`rounded-xl py-2.5 px-4 text-center transition-all cursor-pointer ${
                      selectedMushaf === 'utsmani'
                        ? 'bg-[#1F6352] text-white shadow-sm'
                        : 'bg-transparent text-gray-700 hover:bg-[#EBE3D3]'
                    }`}
                  >
                    <div className="text-xs font-extrabold">Mushaf Madinah</div>
                    <div
                      className={`text-[10.5px] mt-0.5 ${
                        selectedMushaf === 'utsmani' ? 'text-white/80' : 'text-gray-500'
                      }`}
                    >
                      Rasm Utsmani
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedMushaf('kemenag')}
                    aria-pressed={selectedMushaf === 'kemenag'}
                    className={`rounded-xl py-2.5 px-4 text-center transition-all cursor-pointer ${
                      selectedMushaf === 'kemenag'
                        ? 'bg-[#1F6352] text-white shadow-sm'
                        : 'bg-transparent text-gray-700 hover:bg-[#EBE3D3]'
                    }`}
                  >
                    <div className="text-xs font-extrabold">Mushaf Indonesia</div>
                    <div
                      className={`text-[10.5px] mt-0.5 ${
                        selectedMushaf === 'kemenag' ? 'text-white/80' : 'text-gray-500'
                      }`}
                    >{uiText("Standar Kemenag RI")}</div>
                  </button>
                </div>
              </div>

              {/* Bagian PILIH MODE BERMAIN */}
              <div>
                <div className="text-[11px] font-bold tracking-wider text-gray-500 uppercase mb-2">
                  Pilih jenis latihan
                </div>
                <div className="mission-mode-grid grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedMode('tebak-kata')}
                    aria-pressed={selectedMode === 'tebak-kata'}
                    className={`relative rounded-2xl p-5 text-center transition-all duration-150 cursor-pointer border-2 border-b-4 active:translate-y-[2px] active:border-b-2 ${
                      selectedMode === 'tebak-kata'
                        ? 'bg-[#DDF3E4] border-[#1F6352] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]'
                        : 'bg-[#FCF9F2] border-[#E2D8C3] hover:-translate-y-0.5 hover:border-[#1F6352] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]'
                    }`}
                  >
                    {(m1.isFinished || m1.completedAyat.length > 0) && (
                      <span
                        className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[9px] font-extrabold tabular-nums leading-none ${
                          m1.isFinished
                            ? 'bg-[#1F6352] text-white'
                            : 'bg-[#FEF3C7] border border-[#FDE68A] text-[#B45309]'
                        }`}
                      >
                        {m1.isFinished ? `Selesai ★${m1.stars}` : `${m1.completedAyat.length}/${totalPlayable}`}
                      </span>
                    )}
                    <img
                      src="/assets/aistudio/image_161b2a5d.webp"
                      alt={uiText("Mode Tebak Kata")}
                      className="h-16 w-auto mx-auto mb-2 object-contain"
                    />
                    <div className="text-sm font-extrabold text-[#1C2B25]">{uiText("1. Tebak Kata")}</div>
                    <div className="text-[11px] text-[#56655D] mt-0.5">{uiText("1 lembar mushaf utuh")}</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedMode('susun-ayat')}
                    aria-pressed={selectedMode === 'susun-ayat'}
                    className={`relative rounded-2xl p-5 text-center transition-all duration-150 cursor-pointer border-2 border-b-4 active:translate-y-[2px] active:border-b-2 ${
                      selectedMode === 'susun-ayat'
                        ? 'bg-[#DDF3E4] border-[#1F6352] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]'
                        : 'bg-[#FCF9F2] border-[#E2D8C3] hover:-translate-y-0.5 hover:border-[#1F6352] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]'
                    }`}
                  >
                    {(m2.isFinished || m2.completedAyat.length > 0) && (
                      <span
                        className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[9px] font-extrabold tabular-nums leading-none ${
                          m2.isFinished
                            ? 'bg-[#1F6352] text-white'
                            : 'bg-[#FEF3C7] border border-[#FDE68A] text-[#B45309]'
                        }`}
                      >
                        {m2.isFinished ? `Selesai ★${m2.stars}` : `${m2.completedAyat.length}/${totalPlayable}`}
                      </span>
                    )}
                    <img
                      src="/assets/aistudio/image_9e8640a5.webp"
                      alt={uiText("Mode Susun Ayat")}
                      className="h-16 w-auto mx-auto mb-2 object-contain"
                    />
                    <div className="text-sm font-extrabold text-[#1C2B25]">2. Susun Ayat</div>
                    <div className="text-[11px] text-[#56655D] mt-0.5">{uiText("Acak semua kata per ayat")}</div>
                  </button>
                </div>
              </div>

              {/* Baris 3 Tombol Aksi Bawah */}
              <div className="mission-actions grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => startSession(selectedMode, hasProgress ? nextAyahNumber - 1 : 0, false)}
                  className="col-span-2 btn-3d-green text-xs py-3 px-4 cursor-pointer"
                >
                  &#9654; {uiText(hasProgress ? `Lanjutkan Ayat ${nextAyahNumber}` : 'Mulai Bermain')}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedNum(null)}
                  className="btn-3d-cream text-xs py-3 px-4 cursor-pointer"
                >{uiText("← Kembali ke Daftar Surah")}</button>

                <button
                  type="button"
                  onClick={() => startSession(selectedMode, 0, true)}
                  className="btn-3d-cream text-xs py-3 px-4 cursor-pointer"
                >{uiText("↻ Mulai Ulang dari Ayat 1")}</button>
              </div>
            </div>
          </div>
        )}

        {/* Footer Ringkas di Bawah Kartu */}
        <p className="text-center text-[11px] font-medium text-[#7A7163] pb-2">
          Lentera Ibrahim &bull; Latihan Merangkai Urutan Kata Ayat Al-Qur&apos;an
        </p>
      </div>
    );
  }

  // ---------------- VIEW 3: ACTIVE GAME ----------------
  if (!currentAyah || !detail) return null;

  return (
    <div className="mission-game max-w-3xl mx-auto space-y-5">
      {/* Top Game Bar */}
      <div className="mission-gamebar flex items-center justify-between gap-3 rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] px-4 py-3">
        <button
          type="button"
          onClick={() => setMode(null)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1C2B25] hover:text-[#1F6352] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />{uiText(" Pilih Mode")}</button>

        <div className="text-center">
          <div className="text-xs font-extrabold text-[#1C2B25]">
            {detail.namaLatin} · Ayat {ayahIdx + 1}/{playableAyahs.length}
          </div>
          <div className="w-32 h-1.5 rounded-full bg-[#E6DEC8] mt-1 overflow-hidden mx-auto">
            <div
              className="h-full bg-[#1F6352] transition-all duration-300"
              style={{ width: `${((ayahIdx + (feedback === 'correct' ? 1 : 0)) / playableAyahs.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1">
          {[1, 2, 3].map((h) => (
            <Heart
              key={h}
              className={`w-5 h-5 ${h <= hearts ? 'text-rose-500 fill-rose-500' : 'text-[#D6CCB3] fill-[#EDE6D6]'}`}
            />
          ))}
        </div>
      </div>

      <div className="mission-gamebody rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => playCurrentAudio()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E3EFEA] text-[#1F6352] text-xs font-bold cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" /> Audio Ayat
          </button>
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FEF3C7] text-[#92400E] text-xs font-bold cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" /> {uiText(showHint ? 'Tutup Arti' : 'Lihat Arti')}
          </button>
        </div>

        {(showHint || mode === 'susun-ayat') && (
          <div className="rounded-2xl bg-[#FDF5D7] border border-[#E8D59C] px-4 py-3 text-center">
            <p className="text-xs sm:text-sm font-semibold text-[#1C2B25]">
              &ldquo;{currentAyah.teksIndonesia}&rdquo;
            </p>
          </div>
        )}

        {mode === 'tebak-kata' ? (
          <div className="space-y-6">
            <div dir="rtl" className="text-center font-arabic text-3xl sm:text-4xl text-[#1C2B25] leading-[2.3]">
              {currentAyah.tokens.map((tok, i) => {
                if (i === blankChallenge.blankIdx) {
                  return (
                    <span
                      key={i}
                      className={`inline-block mx-1.5 px-5 py-1 rounded-2xl border-2 border-dashed min-w-[100px] ${
                        feedback === 'correct'
                          ? 'bg-[#ECFDF5] border-[#1F6352] text-[#1F6352]'
                          : 'bg-[#FEF3C7] border-[#EAB308] text-[#92400E]'
                      }`}
                    >
                      {filledBlanks ?? '؟ . . .'}
                    </span>
                  );
                }
                return <span key={i} className="mx-1">{tok}</span>;
              })}
            </div>

            {feedback === 'wrong' && (
              <div className="text-center text-xs font-bold text-rose-600">{uiText("Belum tepat, -1 hati. Coba pilih kata lainnya.")}</div>
            )}

            <div className="mission-word-options grid grid-cols-2 gap-3" dir="rtl">
              {blankChallenge.options.map((opt, idx) => (
                <button
                  key={`${opt}-${idx}`}
                  type="button"
                  disabled={feedback === 'correct'}
                  onClick={() => handleTebakPick(opt)}
                  className="font-arabic text-3xl py-4 px-4 rounded-2xl bg-[#FCF9F2] hover:bg-[#FEF9C3] border-2 border-b-4 border-[#DFD5C0] hover:border-[#C28E06] text-[#1C2B25] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-100 active:translate-y-[3px] active:border-b-2 cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div
              dir="rtl"
              className={`min-h-[88px] rounded-2xl border-2 border-dashed p-4 flex flex-wrap items-center justify-center gap-2.5 ${
                feedback === 'correct'
                  ? 'bg-[#ECFDF5] border-[#1F6352]'
                  : feedback === 'wrong'
                  ? 'bg-rose-50 border-rose-400'
                  : 'bg-[#F4EFE6] border-[#C9BC9C]'
              }`}
            >
              {placed.length === 0 ? (
                <span dir="ltr" className="text-xs font-medium text-[#7A877F]">
                  Ketuk kepingan kata secara berurutan dari kanan ke kiri...
                </span>
              ) : (
                placed.map((tIdx, pos) => (
                  <span
                    key={`${tIdx}-${pos}`}
                    className="font-arabic text-2xl sm:text-3xl px-4 py-1.5 rounded-xl bg-[#1F6352] border-2 border-b-4 border-[#164A3D] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                  >
                    {shuffledTokens[tIdx].text}
                  </span>
                ))
              )}
            </div>

            {feedback === 'wrong' && (
              <div className="text-center text-xs font-bold text-rose-600">
                Urutan kata belum tepat. -1 Hati.
              </div>
            )}

            <div dir="rtl" className="flex flex-wrap items-center justify-center gap-3">
              {shuffledTokens.map((tok, idx) => {
                const used = placed.includes(idx);
                return (
                  <button
                    key={`${tok.origIdx}-${idx}`}
                    type="button"
                    disabled={used || feedback === 'correct'}
                    onClick={() => handleSusunPick(idx)}
                    className={`font-arabic text-2xl sm:text-3xl px-5 py-2.5 rounded-2xl border-2 border-b-4 transition-all duration-100 cursor-pointer ${
                      used
                        ? 'opacity-30 translate-y-[2px] border-b-2 bg-[#E6DEC8] border-[#D6CBB5] text-[#7A877F] cursor-default'
                        : 'bg-[#FCF9F2] hover:bg-[#FEF9C3] border-[#DFD5C0] hover:border-[#C28E06] text-[#1C2B25] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] active:translate-y-[3px] active:border-b-2'
                    }`}
                  >
                    {tok.text}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#E6DEC8] flex justify-end">
          <button
            type="button"
            onClick={() => startSession(mode)}
            className="inline-flex items-center gap-1.5 btn-3d-cream px-3.5 py-2 text-xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Ulangi Sesi
          </button>
        </div>
      </div>
    </div>
  );
};
