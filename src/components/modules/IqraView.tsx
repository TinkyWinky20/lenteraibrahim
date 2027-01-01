import { useUiText } from '../../services/UiLanguageContext';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Award,
  Heart,
  XCircle,
  Volume2,
  X,
  BookOpen,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import {
  IQRA_VOLUMES,
  TOTAL_IQRA_EXERCISES,
  TAJWID_CATEGORIES,
  TAJWID_RULES,
  TAJWID_50_QUESTIONS,
  type TajwidCategory,
  type TajwidRule,
} from '../../data/iqraFullData';
import {
  HIJAIYAH_LETTERS,
  playHijaiyahAudio,
  type HijaiyahLetter,
} from '../../services/hijaiyahAudio';
import {
  IqraHijaiyahIcon,
  IqraJilidIcon,
  IqraTajwidIcon,
  IqraKuisIcon,
} from '../IqraStageIcons';
import type { ResultPopupState, UserProgress } from '../../types';

interface IqraViewProps {
  progress: UserProgress;
  onToggleMastered: (jilid: number, lessonIndex: number) => void;
  onSavePosition: (jilid: number, index: number) => void;
  onCompleteQuiz: (accuracy: number, xp: number) => void;
  onShowResult: (state: ResultPopupState) => void;
  onBack: () => void;
}

type IqraSubPage = 'hub' | 'hijaiyah' | 'iqra-map' | 'tajwid' | 'quiz';
type HarakatMode = 'dasar' | 'fathah' | 'kasrah' | 'dhammah' | 'sukun';

const HARAKAT_OPTIONS: { id: HarakatMode; label: string }[] = [
  { id: 'dasar', label: 'Dasar' },
  { id: 'fathah', label: 'Fathah (-a)' },
  { id: 'kasrah', label: 'Kasrah (-i)' },
  { id: 'dhammah', label: 'Dhammah (-u)' },
  { id: 'sukun', label: 'Sukun' },
];

// Hotspot percentages mapped accurately onto the wooden numbered circles in /assets/aistudio/image_73264e05.webp
const MAP_NODE_POSITIONS: { jilid: number; left: string; top: string; sizeClass: string }[] = [
  { jilid: 6, left: '50%', top: '29.2%', sizeClass: 'w-14 h-14 sm:w-16 sm:h-16' },
  { jilid: 5, left: '29%', top: '40.5%', sizeClass: 'w-14 h-14 sm:w-16 sm:h-16' },
  { jilid: 4, left: '67.5%', top: '50.3%', sizeClass: 'w-14 h-14 sm:w-16 sm:h-16' },
  { jilid: 3, left: '30.5%', top: '61.5%', sizeClass: 'w-14 h-14 sm:w-16 sm:h-16' },
  { jilid: 2, left: '72.5%', top: '73.5%', sizeClass: 'w-14 h-14 sm:w-16 sm:h-16' },
  { jilid: 1, left: '50%', top: '90.2%', sizeClass: 'w-14 h-14 sm:w-16 sm:h-16' },
];

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function getLetterDisplay(letter: HijaiyahLetter, mode: HarakatMode): { arabic: string; latin: string } {
  switch (mode) {
    case 'fathah':
      return { arabic: letter.fathah, latin: letter.fathahLatin };
    case 'kasrah':
      return { arabic: letter.kasrah, latin: letter.kasrahLatin };
    case 'dhammah':
      return { arabic: letter.dhammah, latin: letter.dhammahLatin };
    case 'sukun':
      return { arabic: letter.sukun, latin: letter.sukunLatin };
    default:
      return { arabic: letter.glyph, latin: letter.name };
  }
}

export const IqraView: React.FC<IqraViewProps> = ({
  progress,
  onToggleMastered,
  onSavePosition,
  onCompleteQuiz,
  onShowResult,
  onBack,
}) => {
  const uiText = useUiText();
  const [subPage, setSubPage] = useState<IqraSubPage>('hub');

  // Tahap 1: Huruf Hijaiyah state
  const [harakatMode, setHarakatMode] = useState<HarakatMode>('dasar');
  const [activeLetter, setActiveLetter] = useState<HijaiyahLetter | null>(null);

  // Tahap 2: Iqra Jilid 1–6 Map & Focus state
  const [selectedJilid, setSelectedJilid] = useState<number>(progress.iqraLastPos?.jilid || 1);
  const [focusOpen, setFocusOpen] = useState(false);
  const [focusIdx, setFocusIdx] = useState<number>(0);
  const [showLatin, setShowLatin] = useState(true);

  // Tahap 3: Ilmu Tajwid state
  const [tajwidCategory, setTajwidCategory] = useState<TajwidCategory>('Semua');
  const [activeRule, setActiveRule] = useState<TajwidRule | null>(null);

  // Tahap 4: Quiz state (from 50-question bank)
  const [quizSeed, setQuizSeed] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const quizTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (quizTimerRef.current !== null) {
        window.clearTimeout(quizTimerRef.current);
      }
    };
  }, []);

  const quizQuestions = useMemo(
    () => shuffle(TAJWID_50_QUESTIONS).slice(0, 10),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [quizSeed]
  );

  // Helper to safely count mastered lessons strictly within each volume's valid range
  const getVolumeMasteredCount = (jilid: number): number => {
    const vol = IQRA_VOLUMES.find((v) => v.jilid === jilid);
    if (!vol) return 0;
    const list = progress.iqraMastered?.[jilid] ?? [];
    return new Set(list.filter((idx) => idx >= 0 && idx < vol.exercises.length)).size;
  };

  const totalMastered = useMemo(
    () => IQRA_VOLUMES.reduce((sum, v) => sum + getVolumeMasteredCount(v.jilid), 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [progress.iqraMastered]
  );
  const overallPercent = Math.round((totalMastered / TOTAL_IQRA_EXERCISES) * 100);

  // Restore from URL hash on mount if present (#iqra-j2-l1)
  useEffect(() => {
    const m = window.location.hash.match(/^#iqra-j([1-6])-l(\d+)$/);
    if (m) {
      const j = Number(m[1]);
      const vol = IQRA_VOLUMES.find((v) => v.jilid === j) ?? IQRA_VOLUMES[0];
      const l = Math.min(vol.exercises.length - 1, Math.max(0, Number(m[2])));
      setSelectedJilid(j);
      setFocusIdx(l);
      setSubPage('iqra-map');
      setFocusOpen(true);
    }
  }, []);

  // Persist URL hash & last position while in focus mode
  useEffect(() => {
    if (focusOpen) {
      onSavePosition(selectedJilid, focusIdx);
      try {
        window.history.replaceState(null, '', `#iqra-j${selectedJilid}-l${focusIdx}`);
      } catch {
        // ignore
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedJilid, focusIdx, focusOpen]);

  const activeVolume = IQRA_VOLUMES.find((v) => v.jilid === selectedJilid) ?? IQRA_VOLUMES[0];
  const safeFocusIdx = Math.min(activeVolume.exercises.length - 1, Math.max(0, focusIdx));
  const currentLesson = activeVolume.exercises[safeFocusIdx] ?? activeVolume.exercises[0];
  const masteredList = progress.iqraMastered?.[selectedJilid] ?? [];
  const activeVolMasteredCount = getVolumeMasteredCount(selectedJilid);
  const isCurrentMastered = masteredList.includes(safeFocusIdx);

  const speakArabic = (text: string, slug?: string) => {
    playHijaiyahAudio(text, slug);
  };

  const openFocusAt = (jilid: number, lessonIndex?: number) => {
    const vol = IQRA_VOLUMES.find((v) => v.jilid === jilid) ?? IQRA_VOLUMES[0];
    setSelectedJilid(jilid);
    if (typeof lessonIndex === 'number') {
      setFocusIdx(Math.min(vol.exercises.length - 1, Math.max(0, lessonIndex)));
    } else {
      const volMastered = progress.iqraMastered[jilid] ?? [];
      const firstUnmastered = vol.exercises.findIndex((_, i) => !volMastered.includes(i));
      setFocusIdx(firstUnmastered >= 0 ? firstUnmastered : 0);
    }
    setFocusOpen(true);
  };

  const closeFocus = () => {
    setFocusOpen(false);
    try {
      window.history.replaceState(null, '', '#');
    } catch {
      // ignore
    }
  };

  const goPrev = () => {
    if (safeFocusIdx > 0) {
      setFocusIdx(safeFocusIdx - 1);
    } else if (selectedJilid > 1) {
      const prevVol = IQRA_VOLUMES.find((v) => v.jilid === selectedJilid - 1)!;
      setSelectedJilid(prevVol.jilid);
      setFocusIdx(prevVol.exercises.length - 1);
    }
  };

  const goNext = () => {
    if (safeFocusIdx < activeVolume.exercises.length - 1) {
      setFocusIdx(safeFocusIdx + 1);
    } else if (selectedJilid < 6) {
      setSelectedJilid(selectedJilid + 1);
      setFocusIdx(0);
    }
  };

  const startQuiz = () => {
    if (quizTimerRef.current !== null) {
      window.clearTimeout(quizTimerRef.current);
      quizTimerRef.current = null;
    }
    setQuizSeed((s) => s + 1);
    setQIdx(0);
    setHearts(3);
    setCorrect(0);
    setPicked(null);
    setSubPage('quiz');
  };

  const handleQuizAnswer = (optIdx: number) => {
    if (picked !== null) return;
    const q = quizQuestions[qIdx];
    if (!q) return;
    setPicked(optIdx);
    const isRight = optIdx === q.correctIndex;
    const nextCorrect = correct + (isRight ? 1 : 0);
    const nextHearts = isRight ? hearts : Math.max(0, hearts - 1);
    setCorrect(nextCorrect);
    setHearts(nextHearts);

    if (quizTimerRef.current !== null) {
      window.clearTimeout(quizTimerRef.current);
    }
    quizTimerRef.current = window.setTimeout(() => {
      quizTimerRef.current = null;
      if (nextHearts === 0) {
        onShowResult({
          open: true,
          title: 'Kesempatan Habis',
          subtitle: '3 hati habis. Ulangi kuis untuk melatih pemahamanmu kembali.',
          accuracy: Math.round((nextCorrect / quizQuestions.length) * 100),
          xpEarned: 0,
          heartsLeft: 0,
          maxHearts: 3,
          primaryLabel: 'Ulangi Kuis',
          secondaryLabel: 'Kembali',
          onPrimary: startQuiz,
          onSecondary: () => setSubPage('hub'),
        });
        return;
      }

      if (qIdx + 1 < quizQuestions.length) {
        setQIdx((i) => i + 1);
        setPicked(null);
      } else {
        const acc = Math.round((nextCorrect / quizQuestions.length) * 100);
        onCompleteQuiz(acc, 100);
        onShowResult({
          open: true,
          title: 'Kuis Iqra & Tajwid Selesai!',
          subtitle: `Kamu menjawab benar ${nextCorrect} dari ${quizQuestions.length} soal (bank 50 soal).`,
          accuracy: acc,
          xpEarned: 100,
          heartsLeft: nextHearts,
          maxHearts: 3,
          primaryLabel: 'Sesi Baru (Acak)',
          secondaryLabel: 'Kembali ke Iqra & Tajwid',
          onPrimary: startQuiz,
          onSecondary: () => setSubPage('hub'),
        });
      }
    }, 900);
  };

  const filteredRules = useMemo(
    () =>
      tajwidCategory === 'Semua'
        ? TAJWID_RULES
        : TAJWID_RULES.filter((r) => r.category === tajwidCategory),
    [tajwidCategory]
  );

  // ---------------- FULL-SCREEN MODE FOKUS IQRO ----------------
  if (focusOpen) {
    const volTotal = activeVolume.exercises.length;
    const progressPct = Math.round(((safeFocusIdx + 1) / volTotal) * 100);
    return (
      <div className="fixed inset-0 z-50 bg-[#F7F1E5] flex flex-col justify-between">
        {/* Emerald Header with gold bottom progress bar */}
        <header className="bg-[#1F6352] text-white px-4 py-3 flex items-center justify-between relative shrink-0">
          <button
            type="button"
            onClick={closeFocus}
            aria-label="Kembali ke Peta Belajar Iqro"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="text-center min-w-0 px-3">
            <div className="text-sm font-extrabold leading-tight truncate">
              Iqra Jilid {selectedJilid}
            </div>
            <div className="text-[11px] text-white/80 truncate mt-0.5">
              Latihan {safeFocusIdx + 1} dari {volTotal} • {uiText(activeVolume.subtitle)}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowLatin((v) => !v)}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors shrink-0"
            aria-label={showLatin ? 'Sembunyikan bacaan Latin' : 'Tampilkan bacaan Latin'}
            title={showLatin ? 'Sembunyikan Latin' : 'Tampilkan Latin'}
          >
            {showLatin ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>

          {/* Gold progress bar along bottom edge of header */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div
              className="h-full bg-[#EAB308] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </header>

        {/* Center Ivory Card */}
        <main className="flex-1 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-xl bg-[#FCF9F2] border border-[#E6DEC8] rounded-3xl p-5 md:p-7 shadow-sm text-center space-y-5">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#E3EFEA] border border-[#C6DFD4] text-[#1F6352] text-[11px] font-bold">
              Iqra Jilid {selectedJilid} • Latihan {safeFocusIdx + 1}
            </span>

            <button
              type="button"
              onClick={() => speakArabic(currentLesson.arabic)}
              aria-label={uiText("Dengarkan pelafalan latihan")}
              className="group w-full border border-[#E6DEC8] hover:border-[#1F6352]/50 bg-[#FCF9F2] hover:bg-[#F7F1E5]/70 rounded-2xl py-10 px-4 text-center transition-colors cursor-pointer relative"
            >
              <div
                dir="rtl"
                className="text-4xl md:text-5xl font-arabic leading-loose text-[#1F2937]"
              >
                {currentLesson.arabic}
              </div>
              <span className="absolute bottom-2.5 right-3 inline-flex items-center gap-1 text-[10px] font-semibold text-[#6B7A72] group-hover:text-[#1F6352]">
                <Volume2 className="w-3.5 h-3.5" />{uiText(" Ketuk untuk suara")}</span>
            </button>

            {showLatin && (
              <div className="text-base md:text-lg font-bold text-[#1F6352] tracking-wide">
                {currentLesson.latin}
              </div>
            )}

            <div className="border border-[#E6DEC8] bg-[#F7F1E5]/60 rounded-xl px-4 py-2.5 text-left text-xs text-gray-700 leading-relaxed">
              <span className="font-bold text-[#1C2B25]">Catatan: </span>
              {currentLesson.tip}
            </div>
          </div>
        </main>

        {/* Bottom Control Bar */}
        <footer className="bg-[#FCF9F2] border-t border-[#E6DEC8] p-3.5 shrink-0">
          <div className="max-w-xl mx-auto space-y-2.5">
            <button
              type="button"
              onClick={() => onToggleMastered(selectedJilid, safeFocusIdx)}
              className={`w-full py-2.5 text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                isCurrentMastered
                  ? 'rounded-xl font-bold border-2 border-b-4 border-[#1F6352] bg-[#E3EFEA] text-[#1F6352] transition-all duration-100 active:translate-y-[3px] active:border-b-2'
                  : 'btn-3d-cream'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isCurrentMastered ? 'Sudah Lancar' : 'Tandai Lancar'}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={selectedJilid === 1 && safeFocusIdx === 0}
                onClick={goPrev}
                className="btn-3d-cream py-2.5 text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Sebelumnya
              </button>

              <button
                type="button"
                disabled={selectedJilid === 6 && safeFocusIdx === volTotal - 1}
                onClick={goNext}
                className="btn-3d-green py-2.5 text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                {uiText(safeFocusIdx === volTotal - 1 && selectedJilid < 6
                  ? `Jilid ${selectedJilid + 1}`
                  : 'Selanjutnya')}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // ---------------- SUB-HALAMAN TAHAP 4: KUIS (BANK 50 SOAL) ----------------
  if (subPage === 'quiz') {
    const q = quizQuestions[qIdx];
    if (!q) return null;
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <button
          type="button"
          onClick={() => {
            if (quizTimerRef.current !== null) {
              window.clearTimeout(quizTimerRef.current);
              quizTimerRef.current = null;
            }
            setSubPage('hub');
          }}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F6352] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Iqra &amp; Tajwid
        </button>

        <div className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 sm:p-8 space-y-5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <IqraKuisIcon sizeClass="w-11 h-11 rounded-xl" />
              <span className="text-xs font-bold text-[#56655D] truncate">{uiText("Soal ")}{qIdx + 1}/{quizQuestions.length} ·{' '}
                <span className="text-[#1F6352]">{q.category}</span>
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {[1, 2, 3].map((h) => (
                <Heart
                  key={h}
                  className={`w-5 h-5 ${
                    h <= hearts
                      ? 'text-rose-500 fill-rose-500'
                      : 'text-[#D6CCB3] fill-[#EDE6D6]'
                  }`}
                />
              ))}
            </div>
          </div>

          <h2 className="text-lg font-extrabold text-[#1C2B25] leading-snug">{q.question}</h2>

          {q.arabic && (
            <div
              dir="rtl"
              className="rounded-2xl bg-[#E3EFEA] border border-[#B7D7C8] py-4 px-5 text-center font-arabic text-4xl text-[#1F6352]"
            >
              {q.arabic}
            </div>
          )}

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const sel = picked === idx;
              const isCorr = idx === q.correctIndex;
              let cls = 'btn-3d-cream hover:border-[#1F6352]';
              if (picked !== null) {
                if (isCorr) cls = 'rounded-xl bg-[#ECFDF5] border-2 border-b-4 border-[#1F6352] text-[#1F6352] font-bold';
                else if (sel) cls = 'rounded-xl bg-rose-50 border-2 border-b-4 border-rose-400 text-rose-700 font-bold';
                else cls = 'rounded-xl bg-[#F4EFE6] border-2 border-b-4 border-[#E6DEC8] text-[#7A877F] opacity-75 font-bold';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handleQuizAnswer(idx)}
                  className={`w-full px-4 py-3.5 text-left text-sm flex items-center justify-between cursor-pointer ${cls}`}
                >
                  <span>{opt}</span>
                  {picked !== null && isCorr && <CheckCircle2 className="w-5 h-5 text-[#1F6352]" />}
                  {picked !== null && sel && !isCorr && <XCircle className="w-5 h-5 text-rose-500" />}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="rounded-2xl bg-[#FDF5D7] border border-[#E8D59C] p-3.5 text-xs text-[#6A5A2B]">
              {q.explanation}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------------- SUB-HALAMAN TAHAP 1: HURUF HIJAIYAH & MAKHRAJ ----------------
  if (subPage === 'hijaiyah') {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSubPage('hub')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F6352] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Iqra &amp; Tajwid
        </button>

        {/* Emerald Header Banner */}
        <div className="bg-gradient-to-r from-[#1F6352] to-[#267561] text-white rounded-2xl p-6 flex items-center gap-4">
          <IqraHijaiyahIcon sizeClass="w-14 h-14 rounded-2xl" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wider uppercase text-[#FCD34D]">
              TAHAP 1 • 29 HURUF
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold mt-0.5 leading-tight">
              Kenali Huruf Hijaiyah &amp; Makhraj
            </h1>
            <p className="text-xs text-white/85 mt-1">{uiText("Ketuk huruf mana saja untuk mendengarkan pelafalan sekaligus membuka detail makhraj, sifat, dan bentuk sambungnya.")}</p>
          </div>
        </div>

        {/* Toolbar Harakat */}
        <div className="bg-[#FCF9F2] border border-[#E6DEC8] rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs font-extrabold text-[#1C2B25] shrink-0">{uiText("Tampilan Harakat:")}</span>
          <div className="flex flex-wrap items-center gap-2">
            {HARAKAT_OPTIONS.map((opt) => {
              const active = harakatMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setHarakatMode(opt.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#1F6352] text-white shadow-2xs'
                      : 'bg-[#F4EFE6] text-[#4C5C54] border border-[#E6DEC8] hover:border-[#1F6352]'
                  }`}
                >
                  {uiText(opt.label)}
                </button>
              );
            })}
          </div>
        </div>

        {/* 29 Hijaiyah Letters RTL Grid */}
        <div dir="rtl" className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {HIJAIYAH_LETTERS.map((letter) => {
            const display = getLetterDisplay(letter, harakatMode);
            return (
              <button
                key={letter.id}
                type="button"
                onClick={() => {
                  speakArabic(display.arabic, harakatMode === 'dasar' ? letter.slug : undefined);
                  setActiveLetter(letter);
                }}
                className="group card-3d-tactile hover:bg-[#1F6352] hover:border-[#164A3D] px-3 py-4 text-center flex flex-col items-center justify-center gap-1"
              >
                <span className="font-arabic text-4xl text-[#1C2B25] group-hover:text-white leading-normal">
                  {display.arabic}
                </span>
                <span
                  dir="ltr"
                  className="text-xs font-bold text-[#1F6352] group-hover:text-[#FCD34D]"
                >
                  {display.latin}
                </span>
              </button>
            );
          })}
        </div>

        {/* Letter Detail Modal */}
        {activeLetter && (
          <div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setActiveLetter(null)}
          >
            <div
              className="w-full max-w-md rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] shadow-xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-gradient-to-r from-[#1F6352] to-[#267561] px-6 py-5 text-white flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#FCD34D]">
                    {activeLetter.makhrajGroup}
                  </p>
                  <h3 className="text-xl font-extrabold mt-0.5">
                    Huruf {activeLetter.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveLetter(null)}
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                  aria-label="Tutup detail huruf"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between bg-[#F4EFE6] border border-[#E6DEC8] rounded-2xl px-5 py-4">
                  <div>
                    <div className="text-xs font-semibold text-[#56655D]">{uiText("Tampilan ")}{HARAKAT_OPTIONS.find((o) => o.id === harakatMode)?.label}
                    </div>
                    <div className="text-lg font-extrabold text-[#1F6352] mt-0.5">
                      {getLetterDisplay(activeLetter, harakatMode).latin}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const d = getLetterDisplay(activeLetter, harakatMode);
                        speakArabic(d.arabic, harakatMode === 'dasar' ? activeLetter.slug : undefined);
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F6352] hover:bg-[#184E41] text-white text-xs font-bold cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Putar Audio
                    </button>
                  </div>
                  <div className="font-arabic text-6xl text-[#1C2B25] leading-none">
                    {getLetterDisplay(activeLetter, harakatMode).arabic}
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <div className="font-extrabold text-[#1C2B25] mb-1">Tempat Keluar Huruf (Makhraj)</div>
                    <p className="text-[#4C5C54] leading-relaxed">{activeLetter.makhraj}</p>
                  </div>
                  <div className="border-t border-[#E6DEC8] pt-3">
                    <div className="font-extrabold text-[#1C2B25] mb-1">Sifat Huruf</div>
                    <p className="text-[#4C5C54] leading-relaxed">{activeLetter.sifat}</p>
                  </div>
                  <div className="border-t border-[#E6DEC8] pt-3">
                    <div className="font-extrabold text-[#1C2B25] mb-2">Tabel Bentuk Sambung</div>
                    <div className="grid grid-cols-4 gap-2 text-center">
                      {[
                        { label: 'Tunggal', glyph: activeLetter.forms.isolated },
                        { label: 'Awal', glyph: activeLetter.forms.initial },
                        { label: 'Tengah', glyph: activeLetter.forms.medial },
                        { label: 'Akhir', glyph: activeLetter.forms.final },
                      ].map((f) => (
                        <div
                          key={f.label}
                          className="rounded-xl bg-[#F4EFE6] border border-[#E6DEC8] py-2.5 px-1"
                        >
                          <div className="font-arabic text-2xl text-[#1C2B25] leading-relaxed">
                            {f.glyph}
                          </div>
                          <div className="text-[10px] font-bold text-[#56655D] mt-0.5">
                            {uiText(f.label)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------------- SUB-HALAMAN TAHAP 2: PETA BELAJAR IQRO JILID 1–6 ----------------
  if (subPage === 'iqra-map') {
    const volTotal = activeVolume.exercises.length;
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSubPage('hub')}
          className="hidden lg:inline-flex items-center gap-1.5 text-xs font-bold text-[#1F6352] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Iqra &amp; Tajwid
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column (Full-width on Mobile): Interactive Illustrated Map */}
          <div className="lg:col-span-5">
            <div className="relative w-full rounded-2xl lg:rounded-3xl overflow-hidden border border-[#E6DEC8] shadow-sm bg-[#CBE9F3]">
              <img
                src="/assets/aistudio/image_73264e05.webp"
                alt="Peta Belajar Iqro Jilid 1 sampai 6"
                referrerPolicy="no-referrer"
                className="w-full h-auto block select-none"
              />

              {/* Top-left circular white back button */}
              <button
                type="button"
                onClick={() => setSubPage('hub')}
                aria-label="Kembali ke menu Iqra & Tajwid"
                className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-[#E6DEC8] shadow-sm flex items-center justify-center text-[#1F6352] cursor-pointer transition-transform hover:scale-105"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              {/* Top-right white progress pill */}
              <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/95 text-[#1F6352] text-xs font-extrabold tabular-nums shadow-sm border border-[#E6DEC8]">
                {totalMastered}/{TOTAL_IQRA_EXERCISES}
              </div>

              {/* 6 Interactive Numbered Node Hotspots */}
              {MAP_NODE_POSITIONS.map((node) => {
                const vol = IQRA_VOLUMES.find((v) => v.jilid === node.jilid)!;
                const done = getVolumeMasteredCount(node.jilid);
                const total = vol.exercises.length;
                const isSelected = selectedJilid === node.jilid;
                const isDoneAll = done >= total;
                return (
                  <button
                    key={node.jilid}
                    type="button"
                    onClick={() => {
                      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                        openFocusAt(node.jilid);
                      } else {
                        setSelectedJilid(node.jilid);
                      }
                    }}
                    aria-label={`Buka ${vol.title} (${done}/${total} lancar)`}
                    style={{ left: node.left, top: node.top }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 ${node.sizeClass} rounded-full cursor-pointer transition-transform duration-150 hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F6352] ${
                      isSelected
                        ? 'lg:ring-4 lg:ring-[#1F6352] lg:shadow-[0_0_0_4px_rgba(252,211,77,0.85)]'
                        : 'hover:ring-2 hover:ring-[#FCD34D]/90'
                    }`}
                  >
                    <span
                      className={`absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums shadow-sm border ${
                        isDoneAll
                          ? 'bg-[#1F6352] text-white border-[#FCD34D]'
                          : 'bg-[#FCF9F2] text-[#1C2B25] border-[#E6DEC8]'
                      }`}
                    >
                      {done}/{total}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="lg:hidden text-center text-[11px] text-gray-500 mt-2.5">{uiText("Ketuk angka 1–6 di peta untuk langsung belajar dalam Mode Fokus.")}</p>
          </div>

          {/* Right Column (Desktop Split View only): Progress, Volume Card, & Exercise List */}
          <div className="hidden lg:block lg:col-span-7 space-y-4">
            {/* Progress & Jilid Selector */}
            <div className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <IqraJilidIcon sizeClass="w-14 h-14 rounded-2xl" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold tracking-wider uppercase text-[#1F6352]">
                      PERJALANAN BELAJAR IQRO
                    </p>
                    <h2 className="text-xl font-extrabold text-[#1C2B25] mt-0.5">
                      Peta Iqro Jilid 1 – 6
                    </h2>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-[#1F6352] bg-[#E3EFEA] px-3 py-1 rounded-full tabular-nums">
                  {overallPercent}% Selesai
                </span>
              </div>

              <div className="h-2.5 w-full rounded-full bg-[#E6DEC8] overflow-hidden">
                <div
                  className="h-full bg-[#1F6352] rounded-full transition-all duration-300"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>

              <div className="grid grid-cols-6 gap-2">
                {IQRA_VOLUMES.map((vol) => {
                  const done = getVolumeMasteredCount(vol.jilid);
                  const total = vol.exercises.length;
                  const active = selectedJilid === vol.jilid;
                  const finished = done >= total;
                  return (
                    <button
                      key={vol.jilid}
                      type="button"
                      onClick={() => setSelectedJilid(vol.jilid)}
                      className={`py-2 px-1 rounded-xl text-xs font-extrabold transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                        active
                          ? 'bg-[#1F6352] text-white shadow-2xs'
                          : finished
                          ? 'bg-[#E3EFEA] text-[#1F6352] border border-[#1F6352]/40'
                          : 'bg-[#F4EFE6] text-[#4C5C54] border border-[#E6DEC8] hover:border-[#1F6352]'
                      }`}
                    >
                      <span>J{vol.jilid}</span>
                      <span className={`text-[10px] font-bold tabular-nums ${active ? 'text-[#FCD34D]' : 'text-[#6A7971]'}`}>
                        {done}/{total}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Volume Emerald Card */}
            <div className="rounded-2xl bg-gradient-to-r from-[#1F6352] to-[#267561] text-white p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-xl font-extrabold">{uiText(activeVolume.title)}</h3>
                  <p className="text-xs font-semibold text-[#FCD34D] mt-0.5">
                    {uiText(activeVolume.subtitle)}
                  </p>
                  <p className="text-xs text-white/85 mt-1.5 leading-relaxed">
                    {activeVolume.focus}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-extrabold tabular-nums shrink-0">
                  {activeVolMasteredCount}/{volTotal} Lancar
                </span>
              </div>

              <button
                type="button"
                onClick={() => openFocusAt(selectedJilid)}
                className="w-full py-3 px-4 btn-3d-gold text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >{uiText("Mulai Iqra Jilid ")}{selectedJilid}{uiText(" (Mode Fokus)")}<ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Exercise List */}
            <div className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-5 space-y-3">
              <h4 className="text-xs font-extrabold tracking-wider uppercase text-[#56655D]">{uiText("DAFTAR LATIHAN IQRA JILID ")}{selectedJilid}
              </h4>

              <div className="space-y-2.5">
                {activeVolume.exercises.map((ex, idx) => {
                  const isDone = masteredList.includes(idx);
                  return (
                    <button
                      key={`${activeVolume.jilid}-${idx}`}
                      type="button"
                      onClick={() => openFocusAt(selectedJilid, idx)}
                      className={`w-full rounded-xl border p-4 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isDone
                          ? 'bg-[#E3EFEA]/65 border-[#1F6352]/40 hover:border-[#1F6352]'
                          : 'bg-[#F4EFE6]/70 border-[#E6DEC8] hover:border-[#1F6352]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-[#1C2B25]">
                            {uiText(ex.title)}
                          </span>
                          {isDone && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#1F6352]">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Lancar
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#56655D] mt-0.5 truncate">
                          {ex.latin}
                        </div>
                      </div>
                      <div
                        dir="rtl"
                        className="font-arabic text-2xl sm:text-3xl text-[#1C2B25] sm:text-right shrink-0"
                      >
                        {ex.arabic}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- SUB-HALAMAN TAHAP 3: ILMU TAJWID PRAKTIS ----------------
  if (subPage === 'tajwid') {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSubPage('hub')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F6352] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Iqra &amp; Tajwid
        </button>

        {/* Banner Hijau */}
        <div className="bg-gradient-to-r from-[#1F6352] to-[#267561] text-white rounded-2xl p-6 flex items-center gap-4">
          <IqraTajwidIcon sizeClass="w-14 h-14 rounded-2xl" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wider uppercase text-[#FCD34D]">
              TAHAP 3 • 17 KAIDAH BACAAN
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold mt-0.5 leading-tight">
              Ilmu Tajwid Praktis
            </h1>
            <p className="text-xs text-white/85 mt-1">
              Klik salah satu kaidah untuk membaca ciri di mushaf, cara membaca yang tepat, dan kesalahan yang sering terjadi.
            </p>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {TAJWID_CATEGORIES.map((cat) => {
            const active = tajwidCategory === cat;
            const label = cat === 'Semua' ? `Semua (${TAJWID_RULES.length})` : cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setTajwidCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1F6352] text-white shadow-2xs'
                    : 'bg-[#FCF9F2] text-[#4C5C54] border border-[#E6DEC8] hover:border-[#1F6352]'
                }`}
              >
                {uiText(label)}
              </button>
            );
          })}
        </div>

        {/* 17 Rules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {filteredRules.map((rule) => (
            <button
              key={rule.id}
              type="button"
              onClick={() => setActiveRule(rule)}
              className="card-3d-tactile p-4 text-left flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <span className="inline-block text-[10px] font-extrabold text-[#1F6352] bg-[#E3EFEA] px-2.5 py-0.5 rounded-full">
                  {rule.category}
                </span>
                <h3 className="text-sm font-extrabold text-[#1C2B25] leading-snug">
                  {uiText(rule.title)}
                </h3>
                <p className="text-xs text-[#56655D] leading-relaxed">
                  {rule.summary}
                </p>
              </div>

              <div className="rounded-xl bg-[#E3EFEA]/65 border border-[#C6DFD4] px-3 py-2.5 text-center">
                <div dir="rtl" className="font-arabic text-2xl text-[#1F6352] leading-relaxed">
                  {rule.arabicExample}
                </div>
                <div className="text-[11px] font-semibold text-[#4C5C54] mt-0.5 truncate">
                  {rule.latinExample}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Detailed Rule Modal */}
        {activeRule && (
          <div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setActiveRule(null)}
          >
            <div
              className="w-full max-w-lg rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-gradient-to-r from-[#1F6352] to-[#267561] px-6 py-5 text-white flex items-start justify-between gap-3 shrink-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#FCD34D]">
                    {activeRule.category}
                  </p>
                  <h3 className="text-xl font-extrabold mt-0.5">{uiText(activeRule.title)}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveRule(null)}
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="Tutup detail tajwid"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 overflow-y-auto text-xs">
                <div className="rounded-2xl bg-[#E3EFEA] border border-[#B7D7C8] p-4 text-center space-y-1.5">
                  <div dir="rtl" className="font-arabic text-3xl text-[#1F6352] leading-relaxed">
                    {activeRule.arabicExample}
                  </div>
                  <div className="font-bold text-[#1C2B25]">{activeRule.latinExample}</div>
                  <button
                    type="button"
                    onClick={() => speakArabic(activeRule.arabicExample.replace(/•/g, ' '))}
                    className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F6352] hover:bg-[#184E41] text-white text-[11px] font-bold cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />{uiText(" Dengarkan Contoh")}</button>
                </div>

                {activeRule.letters && (
                  <div className="rounded-xl bg-[#F4EFE6] border border-[#E6DEC8] p-3 flex items-center justify-between gap-3">
                    <span className="font-extrabold text-[#1C2B25] shrink-0">Huruf Terkait:</span>
                    <span dir="rtl" className="font-arabic text-xl text-[#1F6352] text-right">
                      {activeRule.letters}
                    </span>
                  </div>
                )}

                <div className="space-y-1">
                  <div className="font-extrabold text-[#1C2B25] flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-[#1F6352]" /> Ciri di Mushaf
                  </div>
                  <p className="text-[#4C5C54] leading-relaxed">{activeRule.ciriMushaf}</p>
                </div>

                <div className="space-y-1 border-t border-[#E6DEC8] pt-3">
                  <div className="font-extrabold text-[#1C2B25] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#1F6352]" /> Cara Membaca
                  </div>
                  <p className="text-[#4C5C54] leading-relaxed">{activeRule.caraBaca}</p>
                </div>

                <div className="space-y-1 border-t border-[#E6DEC8] pt-3">
                  <div className="font-extrabold text-amber-800 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-amber-600" /> Kesalahan yang Sering Terjadi
                  </div>
                  <p className="text-[#4C5C54] leading-relaxed">{activeRule.kesalahanUmum}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------------- HALAMAN UTAMA IQRA & TAJWID (HUB) ----------------
  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F6352] hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Beranda")}</button>

      {/* Emerald Main Banner */}
      <div className="bg-[#1F6352] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
            Iqra &amp; Tajwid
          </h1>
          <p className="text-sm text-white/85 mt-1.5 leading-relaxed">{uiText("Pelajari huruf hijaiyah dan makhrajnya, latih bacaan Iqra Jilid 1–6, pahami kaidah tajwid, lalu uji lewat kuis.")}</p>
        </div>
        <span className="inline-flex items-center self-start sm:self-center px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold whitespace-nowrap shrink-0">
          4 Tahap Belajar
        </span>
      </div>

      {/* 3 Stage Cards Grid */}
      <div className="iqra-stage-grid grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
        {/* Card 1: Huruf Hijaiyah */}
        <button
          type="button"
          onClick={() => setSubPage('hijaiyah')}
          className="card-3d-tactile p-5 flex flex-col justify-between text-left"
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <IqraHijaiyahIcon sizeClass="w-14 h-14 rounded-2xl" />
              <span className="px-2.5 py-1 rounded-full bg-[#E3EFEA] text-[#1F6352] text-[10px] font-extrabold tracking-wide">
                TAHAP 1
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-[#1C2B25] mt-4">Huruf Hijaiyah</h2>
            <p className="text-xs text-[#56655D] mt-1 leading-relaxed">
              29 huruf, makhraj, bentuk sambung &amp; harakat
            </p>
          </div>
          <div className="border-t border-[#E6DEC8] pt-3 mt-5 flex items-center justify-between text-xs font-bold text-[#1F6352]">
            <span>29 Huruf</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </button>

        {/* Card 2: Iqra Jilid 1–6 */}
        <button
          type="button"
          onClick={() => setSubPage('iqra-map')}
          className="card-3d-tactile p-5 flex flex-col justify-between text-left"
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <IqraJilidIcon sizeClass="w-14 h-14 rounded-2xl" />
              <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10px] font-extrabold tracking-wide">
                TAHAP 2
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-[#1C2B25] mt-4">Iqra Jilid 1–6</h2>
            <p className="text-xs text-[#56655D] mt-1 leading-relaxed">{uiText("Peta belajar & mode fokus dari jilid 1 hingga 6")}</p>
          </div>
          <div className="border-t border-[#E6DEC8] pt-3 mt-5 flex items-center justify-between text-xs font-bold text-[#1F6352] tabular-nums">
            <span>{totalMastered}/{TOTAL_IQRA_EXERCISES} Lancar</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </button>

        {/* Card 3: Ilmu Tajwid */}
        <button
          type="button"
          onClick={() => setSubPage('tajwid')}
          className="card-3d-tactile p-5 flex flex-col justify-between text-left"
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <IqraTajwidIcon sizeClass="w-14 h-14 rounded-2xl" />
              <span className="px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#0369A1] text-[10px] font-extrabold tracking-wide">
                TAHAP 3
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-[#1C2B25] mt-4">Ilmu Tajwid</h2>
            <p className="text-xs text-[#56655D] mt-1 leading-relaxed">
              Hukum Nun, Mim, Mad &amp; Qalqalah lengkap contoh
            </p>
          </div>
          <div className="border-t border-[#E6DEC8] pt-3 mt-5 flex items-center justify-between text-xs font-bold text-[#1F6352]">
            <span>{TAJWID_RULES.length} Kaidah</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* Wide Stage 4 Card: Kuis Iqra & Tajwid */}
      <div className="iqra-quiz-card bg-[#FCF9F2] border border-[#E6DEC8] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-start sm:items-center gap-4">
          <IqraKuisIcon sizeClass="w-14 h-14 rounded-2xl" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-[#1C2B25]">{uiText("Kuis Iqra & Tajwid")}</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10px] font-extrabold tracking-wide">{uiText("TAHAP 4 • KUIS")}</span>
            </div>
            <p className="text-xs text-[#56655D] mt-1 leading-relaxed">
              Uji pemahaman hijaiyah, makhraj, harakat, dan hukum tajwid dengan tantangan 3 hati.
            </p>
            {(progress.iqraQuizzesDone > 0 || progress.iqraBestScore > 0) && (
              <div className="flex items-center gap-3 text-[11px] font-bold text-[#1F6352] mt-1.5 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" /> Skor terbaik: {progress.iqraBestScore}%
                </span>
                <span>·</span>
                <span>Sesi selesai: {progress.iqraQuizzesDone}×</span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={startQuiz}
          className="btn-3d-green text-xs px-5 py-3 cursor-pointer whitespace-nowrap shrink-0"
        >{uiText("Mulai Kuis (50 Soal)")}</button>
      </div>
    </div>
  );
};
