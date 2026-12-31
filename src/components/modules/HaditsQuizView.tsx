import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  Heart,
  Languages,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { HADITS_40_SHAHIH, type AuthenticHadits } from '../../data/hadits40Data';
import type { ResultPopupState } from '../../types';

type HaditsMode = 'campur' | 'tebak-arti' | 'tebak-arab';
type SourceFilter = 'semua' | AuthenticHadits['source'];

interface QuizItem {
  hadits: AuthenticHadits;
  askType: 'arti' | 'arab';
  options: { label: string; isArab: boolean; correct: boolean }[];
}

interface HaditsQuizViewProps {
  bestScore: number;
  bestPoints?: number;
  maxCombo?: number;
  quizzesDone: number;
  onComplete: (accuracy: number, xp: number, points?: number, maxCombo?: number) => void;
  onShowResult: (state: ResultPopupState) => void;
  onToast?: (msg: string) => void;
  onBack: () => void;
  backLabel?: string;
}

const SOURCE_OPTIONS: SourceFilter[] = [
  'semua',
  'HR. Bukhari',
  'HR. Muslim',
  'HR. Bukhari & Muslim',
  'HR. Tirmidzi',
];

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function buildSession(mode: HaditsMode, focusHaditsId?: number | null): QuizItem[] {
  const focus =
    focusHaditsId != null
      ? HADITS_40_SHAHIH.find((h) => h.id === focusHaditsId) ?? null
      : null;

  const rest = shuffle(
    focus ? HADITS_40_SHAHIH.filter((h) => h.id !== focus.id) : HADITS_40_SHAHIH
  );
  const chosen = focus ? [focus, ...rest.slice(0, 9)] : rest.slice(0, 10);

  return chosen.map((hadits, idx) => {
    const askType: 'arti' | 'arab' =
      mode === 'tebak-arti'
        ? 'arti'
        : mode === 'tebak-arab'
        ? 'arab'
        : idx % 2 === 0
        ? 'arti'
        : 'arab';

    const others = shuffle(HADITS_40_SHAHIH.filter((h) => h.id !== hadits.id)).slice(0, 3);
    const options = shuffle([
      {
        label: askType === 'arti' ? hadits.translation : hadits.arabic,
        isArab: askType === 'arab',
        correct: true,
      },
      ...others.map((o) => ({
        label: askType === 'arti' ? o.translation : o.arabic,
        isArab: askType === 'arab',
        correct: false,
      })),
    ]);

    return { hadits, askType, options };
  });
}

function formatHaditsClipboard(h: AuthenticHadits): string {
  return `Hadits #${h.id}: ${h.topic}\n\n${h.arabic}\n\n${h.latin}\n\nArtinya: "${h.translation}"\n(${h.narrator} — ${h.source})\n\nHikmah: ${h.hikmah}\n— Lentera Ibrahim`;
}

export const HaditsQuizView: React.FC<HaditsQuizViewProps> = ({
  bestScore,
  bestPoints = 0,
  maxCombo = 0,
  quizzesDone,
  onComplete,
  onShowResult,
  onToast,
  onBack,
  backLabel = 'Kembali ke Beranda',
}) => {
  const [mode, setMode] = useState<HaditsMode | null>(null);
  const [focusId, setFocusId] = useState<number | null>(null);
  const [seed, setSeed] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('semua');
  const [selectedHadits, setSelectedHadits] = useState<AuthenticHadits | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const items = useMemo(
    () => (mode ? buildSession(mode, focusId) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode, focusId, seed]
  );

  const [qIdx, setQIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [correct, setCorrect] = useState(0);
  const [combo, setCombo] = useState(0);
  const [sessionMaxCombo, setSessionMaxCombo] = useState(0);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  // Source counts for filter dropdown
  const sourceCounts = useMemo(() => {
    const counts: Record<string, number> = { semua: HADITS_40_SHAHIH.length };
    for (const h of HADITS_40_SHAHIH) {
      counts[h.source] = (counts[h.source] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredHadits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HADITS_40_SHAHIH.filter((h) => {
      if (sourceFilter !== 'semua' && h.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        String(h.id) === q ||
        h.topic.toLowerCase().includes(q) ||
        h.translation.toLowerCase().includes(q) ||
        h.latin.toLowerCase().includes(q) ||
        h.narrator.toLowerCase().includes(q) ||
        h.source.toLowerCase().includes(q) ||
        h.hikmah.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, sourceFilter]);

  useEffect(() => {
    if (!selectedHadits) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedHadits(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedHadits]);

  const startMode = (m: HaditsMode, targetHaditsId: number | null = null) => {
    setSelectedHadits(null);
    setMode(m);
    setFocusId(targetHaditsId);
    setSeed((s) => s + 1);
    setQIdx(0);
    setHearts(3);
    setCorrect(0);
    setCombo(0);
    setSessionMaxCombo(0);
    setSessionPoints(0);
    setPicked(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyHadits = async (h: AuthenticHadits) => {
    const text = formatHaditsClipboard(h);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(ta);
      }
    }
    setCopiedId(h.id);
    onToast?.('Hadits berhasil disalin');
    window.setTimeout(() => setCopiedId((prev) => (prev === h.id ? null : prev)), 2000);
  };

  const handlePick = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    const current = items[qIdx];
    const isRight = current.options[optIdx].correct;

    if (isRight) {
      const nextCombo = combo + 1;
      const gained = 10 + (nextCombo >= 2 ? Math.min(nextCombo - 1, 4) * 5 : 0);
      setCorrect((c) => c + 1);
      setCombo(nextCombo);
      setSessionMaxCombo((mc) => Math.max(mc, nextCombo));
      setSessionPoints((p) => p + gained);
    } else {
      setCombo(0);
      setHearts((h) => Math.max(0, h - 1));
    }
  };

  const handleNextQuestion = () => {
    if (picked === null) return;
    const total = items.length;

    if (hearts === 0) {
      const acc = Math.round((correct / total) * 100);
      onShowResult({
        open: true,
        title: 'Kesempatan Habis',
        subtitle: `Kamu meraih ${sessionPoints} poin dengan combo terbaik ${sessionMaxCombo}x.`,
        accuracy: acc,
        xpEarned: 0,
        heartsLeft: 0,
        maxHearts: 3,
        onPrimary: () => startMode(mode ?? 'campur', focusId),
        onSecondary: () => setMode(null),
      });
      return;
    }

    if (qIdx + 1 < total) {
      setQIdx((i) => i + 1);
      setPicked(null);
      return;
    }

    const acc = Math.round((correct / total) * 100);
    onComplete(acc, 100, sessionPoints, sessionMaxCombo);
    onShowResult({
      open: true,
      title: 'Kuis Hadits Selesai!',
      subtitle: `Benar ${correct}/${total} hadits · Skor ${sessionPoints} Poin · Combo ${sessionMaxCombo}x`,
      accuracy: acc,
      xpEarned: 100,
      heartsLeft: hearts,
      maxHearts: 3,
      primaryLabel: 'Main Putaran Baru',
      secondaryLabel: 'Kembali ke Koleksi',
      onPrimary: () => startMode(mode ?? 'campur', null),
      onSecondary: () => setMode(null),
    });
  };

  // ---------------- VIEW 1: HUB (HEADER 2 KOLOM + 3 MODE + KOLEKSI 40 HADITS) ----------------
  if (!mode) {
    const modeLabelMap: {
      id: HaditsMode;
      title: string;
      badge: string;
      desc: string;
      hoverBg: string;
      iconBox: string;
      badgeCls: string;
      icon: React.ReactNode;
    }[] = [
      {
        id: 'campur',
        title: 'Acak Campur',
        badge: 'SEMUA TIPE',
        desc: 'Kombinasi seru soal tebak arti hadits dan tebak potongan lafaz Arab secara bergantian.',
        hoverBg: 'hover:bg-[#E8F6EE] hover:border-[#1F6352]',
        iconBox: 'bg-[#D1F2DE] border-[#52A877] text-[#14532D]',
        badgeCls: 'bg-[#E6F4EC] text-[#1F6352] border-[#B7D7C8]',
        icon: <Shuffle className="w-6 h-6 stroke-[2.3]" />,
      },
      {
        id: 'tebak-arti',
        title: 'Tebak Arti',
        badge: 'PEMAHAMAN',
        desc: 'Diberikan teks Arab hadits berharakat, pilih terjemahan Indonesia yang tepat dari 4 opsi.',
        hoverBg: 'hover:bg-[#FEF9E7] hover:border-[#D9A73B]',
        iconBox: 'bg-[#FEF3C7] border-[#D9A73B] text-[#92400E]',
        badgeCls: 'bg-[#FEF9E7] text-[#B45309] border-[#F3D999]',
        icon: <BookOpenCheck className="w-6 h-6 stroke-[2.3]" />,
      },
      {
        id: 'tebak-arab',
        title: 'Tebak Arab',
        badge: 'HAFALAN LAFAZ',
        desc: 'Diberikan arti hadits dalam Bahasa Indonesia, pilih lafaz Arab yang sesuai dari 4 opsi.',
        hoverBg: 'hover:bg-[#EBF5FB] hover:border-[#3B82F6]',
        iconBox: 'bg-[#DBEAFE] border-[#5B9BF3] text-[#1E3A8A]',
        badgeCls: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
        icon: <Languages className="w-6 h-6 stroke-[2.3]" />,
      },
    ];

    return (
      <div className="space-y-6">
        {/* Back link */}
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F6352] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {backLabel}
          </button>
        </div>

        {/* 1. HEADER BANNER 2 KOLOM */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Emerald Hero */}
          <div className="lg:col-span-8 bg-gradient-to-br from-[#1F6352] to-[#267561] text-white rounded-2xl p-6 flex flex-col justify-between border-2 border-[#164A3D] border-b-4 shadow-sm">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance">
                Kuis &amp; Koleksi Hadits Shahih
              </h1>
              <p className="text-sm text-white/85 leading-relaxed max-w-2xl">
                Pelajari 40 hadits shahih pilihan beserta teks Arab dan perawinya, lalu uji hafalanmu melalui 3 mode kuis interaktif.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white backdrop-blur-xs whitespace-nowrap">
                <BookOpen className="w-3.5 h-3.5 text-[#FDE68A]" />
                40 Hadits Shahih Tersedia
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white backdrop-blur-xs whitespace-nowrap">
                <Heart className="w-3.5 h-3.5 text-rose-300 fill-rose-300" />
                Tantangan 3 Hati • +100 XP
              </span>
            </div>
          </div>

          {/* Right Record Card */}
          <div className="lg:col-span-4 bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-4 flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-[#1C2B25]">Rekor &amp; Capaian</h2>
                <p className="text-[11px] text-[#56655D] tabular-nums">
                  {quizzesDone} sesi selesai
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF3C7] border border-[#EAB308] text-[#92400E] text-xs font-extrabold whitespace-nowrap tabular-nums">
                <Trophy className="w-3.5 h-3.5 text-[#D97706]" />
                {bestPoints} Poin
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 my-3">
              <div className="rounded-xl bg-[#F4EFE6] border border-[#E6DEC8] px-3 py-2">
                <div className="text-[11px] font-medium text-[#56655D]">Akurasi Terbaik</div>
                <div className="text-lg font-extrabold text-[#1F6352] tabular-nums">
                  {bestScore}%
                </div>
              </div>
              <div className="rounded-xl bg-[#F4EFE6] border border-[#E6DEC8] px-3 py-2">
                <div className="text-[11px] font-medium text-[#56655D]">Combo Tertinggi</div>
                <div className="text-lg font-extrabold text-[#B45309] tabular-nums">
                  {maxCombo}x
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => startMode('campur', null)}
              className="w-full btn-3d-green py-2.5 px-4 text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-white" />
              Mulai Kuis Cepat (Acak)
            </button>
          </div>
        </section>

        {/* 2. 3 KARTU MODE BERMAIN KUIS */}
        <section className="space-y-3">
          <h2 className="text-xs font-extrabold tracking-wider uppercase text-[#56655D]">
            Pilih Mode Bermain Kuis:
          </h2>

          <div className="hadits-quiz-grid grid grid-cols-1 md:grid-cols-3 gap-4">
            {modeLabelMap.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => startMode(m.id, null)}
                className={`card-3d-tactile ${m.hoverBg} p-5 text-left flex flex-col justify-between gap-4`}
              >
                <div className="flex items-start justify-between gap-3 w-full">
                  <div
                    className={`w-12 h-12 rounded-2xl border-2 border-b-4 flex items-center justify-center shrink-0 ${m.iconBox}`}
                  >
                    {m.icon}
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full border text-[10px] font-extrabold tracking-wide whitespace-nowrap ${m.badgeCls}`}
                  >
                    {m.badge}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-[#1C2B25]">{m.title}</h3>
                  <p className="text-xs text-[#56655D] mt-1 leading-relaxed">{m.desc}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E6DEC8]/80 text-xs font-extrabold text-[#1F6352]">
                  <span>10 Soal • 3 Hati</span>
                  <span className="inline-flex items-center gap-1">
                    Mulai <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 3. KOLEKSI 40 HADITS SHAHIH */}
        <section className="pt-2">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 mt-4 mb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#1C2B25] tracking-tight">
                Koleksi 40 Hadits Shahih
              </h2>
              <p className="text-xs sm:text-sm text-[#56655D] mt-0.5">
                Ketuk kartu hadits untuk membaca detail lengkap, sanad perawi, dan hikmahnya.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
              {/* Search Bar */}
              <div className="relative flex-1 sm:w-64 lg:w-72">
                <Search className="w-4 h-4 text-[#78857D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari hadits (misal: Niat, Bukhari, Senyum)..."
                  className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-[#FCF9F2] border-2 border-[#E2D8C3] text-xs font-medium text-[#1C2B25] placeholder:text-[#8A948D] focus:outline-none focus:border-[#1F6352] transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78857D] hover:text-[#1C2B25] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Narrator Dropdown Filter */}
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value as SourceFilter)}
                aria-label="Filter periwayatan hadits"
                className="px-3 py-2.5 rounded-xl bg-[#FCF9F2] border-2 border-[#E2D8C3] text-xs font-bold text-[#1C2B25] focus:outline-none focus:border-[#1F6352] cursor-pointer"
              >
                {SOURCE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === 'semua'
                      ? `Semua Periwayatan (${sourceCounts.semua})`
                      : `${opt} (${sourceCounts[opt] ?? 0})`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredHadits.length === 0 ? (
            <div className="rounded-2xl bg-[#FCF9F2] border-2 border-dashed border-[#D6CCB3] p-10 text-center space-y-3">
              <p className="text-sm font-bold text-[#1C2B25]">
                Tidak ada hadits yang cocok dengan pencarianmu.
              </p>
              <p className="text-xs text-[#56655D]">
                Coba kata kunci lain seperti &ldquo;Niat&rdquo;, &ldquo;Senyum&rdquo;, atau &ldquo;Bukhari&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSourceFilter('semua');
                }}
                className="btn-3d-cream px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredHadits.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setSelectedHadits(h)}
                  className="card-3d-tactile p-4 flex flex-col justify-between text-left h-full"
                >
                  <div>
                    {/* Top Row: Number Box + Narrator Source Pill */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-7 h-7 rounded-lg bg-[#EFE9DC] border border-[#E2D8C3] flex items-center justify-center text-xs font-extrabold text-[#1C2B25] tabular-nums shrink-0">
                        {h.id}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E6F2EC] border border-[#B7D7C8] text-[#1F6352] text-[10px] font-extrabold whitespace-nowrap truncate max-w-[75%]">
                        {h.source}
                      </span>
                    </div>

                    {/* Middle Arabic Frame */}
                    <div className="bg-[#F7F2E7] border border-[#E6DEC8] rounded-xl p-4 my-3 flex items-center justify-center min-h-[96px]">
                      <p className="font-arabic text-xl leading-loose text-center text-[#1C2B25] line-clamp-2 w-full">
                        {h.arabic}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Info */}
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1C2B25] leading-snug">
                      {h.topic}
                    </h3>
                    <div className="text-[11px] font-bold text-[#B45309] mt-0.5">
                      {h.narrator}
                    </div>
                    <p className="text-xs text-[#56655D] mt-1.5 leading-relaxed line-clamp-2">
                      &ldquo;{h.translation}&rdquo;
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 4. MODAL DETAIL HADITS */}
        {selectedHadits && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D211B]/60 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={`Detail Hadits ${selectedHadits.topic}`}
            onClick={() => setSelectedHadits(null)}
          >
            <div
              className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-[#FCF9F2] border-2 border-[#E2D8C3] shadow-2xl overflow-hidden animate-popup-spring"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Luxury Emerald Header */}
              <div className="bg-gradient-to-br from-[#1F6352] to-[#267561] text-white px-6 py-5 flex items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-white/15 border border-white/25 text-[#FDE68A] text-[11px] font-extrabold tabular-nums">
                      Hadits #{selectedHadits.id}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-extrabold whitespace-nowrap">
                      {selectedHadits.source}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
                    {selectedHadits.topic}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedHadits(null)}
                  className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors shrink-0 cursor-pointer"
                  aria-label="Tutup detail hadits"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-5 overflow-y-auto custom-scroll">
                {/* Large Arabic Display */}
                <div className="rounded-2xl bg-[#F7F2E7] border-2 border-[#E6DEC8] p-5 sm:p-6 text-center">
                  <p className="font-arabic text-2xl sm:text-3xl leading-[2.3] text-[#1C2B25]">
                    {selectedHadits.arabic}
                  </p>
                </div>

                {/* Latin Transliteration */}
                <div className="space-y-1">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1F6352]">
                    Transliterasi Latin
                  </div>
                  <p className="text-sm italic text-[#43524B] leading-relaxed">
                    {selectedHadits.latin}
                  </p>
                </div>

                {/* Complete Translation */}
                <div className="space-y-1">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1F6352]">
                    Terjemahan Indonesia
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-[#1C2B25] leading-relaxed">
                    &ldquo;{selectedHadits.translation}&rdquo;
                  </p>
                </div>

                {/* Companion Narrator & Hikmah */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-5 rounded-2xl bg-[#FEF9E7] border border-[#E8D59C] p-4 space-y-1">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#B45309]">
                      Perawi Sahabat
                    </div>
                    <p className="text-sm font-extrabold text-[#1C2B25]">
                      {selectedHadits.narrator}
                    </p>
                    <p className="text-xs font-semibold text-[#92400E]">
                      {selectedHadits.source}
                    </p>
                  </div>
                  <div className="sm:col-span-7 rounded-2xl bg-[#E6F2EC] border border-[#B7D7C8] p-4 space-y-1">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1F6352] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Hikmah &amp; Pelajaran
                    </div>
                    <p className="text-xs sm:text-sm text-[#1C2B25] leading-relaxed">
                      {selectedHadits.hikmah}
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Actions Footer */}
              <div className="px-6 py-4 bg-[#F4EFE6] border-t border-[#E6DEC8] flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCopyHadits(selectedHadits)}
                  className="btn-3d-cream px-4 py-2.5 text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer sm:flex-1 whitespace-nowrap"
                >
                  {copiedId === selectedHadits.id ? (
                    <>
                      <Check className="w-4 h-4 text-[#1F6352]" /> Hadits Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Salin Hadits
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => startMode('campur', selectedHadits.id)}
                  className="btn-3d-green px-5 py-2.5 text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer sm:flex-[1.4] whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-white" /> Latih Hadits Ini di Kuis
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------------- VIEW 2: ACTIVE 10-QUESTION QUIZ BOARD ----------------
  const current = items[qIdx];
  if (!current) return null;

  const progressPct = ((qIdx + (picked !== null ? 1 : 0)) / items.length) * 100;
  const isLastQuestion = qIdx + 1 >= items.length || hearts === 0;
  const modeTitle =
    mode === 'campur' ? 'Acak Campur' : mode === 'tebak-arti' ? 'Tebak Arti' : 'Tebak Arab';

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Top Quiz Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMode(null)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F6352] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Pilih Mode
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-[#FCF9F2] border border-[#E2D8C3] text-xs font-extrabold text-[#1C2B25] tabular-nums">
            {modeTitle} · {qIdx + 1}/{items.length}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] border border-[#EAB308] text-xs font-extrabold text-[#92400E] tabular-nums inline-flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-[#D97706]" /> {sessionPoints} Poin
          </span>
          {combo >= 2 && (
            <span className="px-2.5 py-1 rounded-full bg-[#FFEDD5] border border-[#FB923C] text-xs font-extrabold text-[#C2410C] tabular-nums inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 fill-[#F97316] text-[#EA580C]" /> Combo {combo}x
            </span>
          )}
        </div>
      </div>

      {/* Progress Track */}
      <div className="h-2.5 w-full rounded-full bg-[#E6DEC8] overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#1F6352] to-[#34D399] transition-all duration-300 rounded-full"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Quiz Card */}
      <div className="rounded-3xl bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 p-5 sm:p-7 space-y-5 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-extrabold text-[#1F6352]">
            {current.askType === 'arti'
              ? 'Pilih Terjemahan yang Tepat'
              : 'Pilih Lafaz Arab yang Tepat'}{' '}
            · {current.hadits.topic}
          </span>
          <div className="flex items-center gap-1 shrink-0" aria-label={`Sisa ${hearts} hati`}>
            {[1, 2, 3].map((h) => (
              <Heart
                key={h}
                className={`w-5 h-5 transition-transform duration-200 ${
                  h <= hearts
                    ? 'text-rose-500 fill-rose-500 scale-100'
                    : 'text-[#D6CCB3] fill-[#EDE6D6] scale-90'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Question Prompt */}
        {current.askType === 'arti' ? (
          <div className="rounded-2xl bg-[#E6F2EC] border-2 border-[#B7D7C8] p-5 sm:p-6 text-center space-y-2.5">
            <p className="font-arabic text-2xl sm:text-3xl text-[#1F6352] leading-[2.2]">
              {current.hadits.arabic}
            </p>
            <p className="text-xs italic text-[#1F6352]/80">{current.hadits.latin}</p>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#FEF9E7] border-2 border-[#E8D59C] p-5 sm:p-6 text-center">
            <p className="text-base sm:text-lg font-extrabold text-[#1C2B25] leading-relaxed">
              &ldquo;{current.hadits.translation}&rdquo;
            </p>
          </div>
        )}

        {/* 4 Tactile Options */}
        <div className="space-y-2.5">
          {current.options.map((opt, idx) => {
            const sel = picked === idx;
            const isCorr = opt.correct;
            let cls =
              'bg-white hover:bg-[#F7F2E7] border-[#DFD5C0] border-b-4 text-[#1C2B25] active:translate-y-[2px] active:border-b-2';
            if (picked !== null) {
              if (isCorr) {
                cls = 'bg-[#E6F4EC] border-[#1F6352] border-b-4 text-[#14532D]';
              } else if (sel) {
                cls = 'bg-rose-50 border-rose-500 border-b-4 text-rose-700';
              } else {
                cls = 'bg-[#F7F2E7]/70 border-[#E6DEC8] border-b-2 text-[#78857D] opacity-70';
              }
            }
            return (
              <button
                key={idx}
                type="button"
                disabled={picked !== null}
                onClick={() => handlePick(idx)}
                className={`w-full px-4 py-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all cursor-pointer disabled:cursor-default ${cls}`}
              >
                <span
                  className={
                    opt.isArab
                      ? 'font-arabic text-xl sm:text-2xl text-right flex-1 leading-loose'
                      : 'text-left text-xs sm:text-sm font-bold flex-1 leading-snug'
                  }
                >
                  {opt.label}
                </span>
                {picked !== null && isCorr && (
                  <CheckCircle2 className="w-5 h-5 text-[#1F6352] shrink-0" />
                )}
                {picked !== null && sel && !isCorr && (
                  <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Narrator, Source & Hikmah Feedback + Next CTA */}
        {picked !== null && (
          <div className="space-y-3 pt-1">
            <div className="rounded-2xl bg-[#F4EFE6] border border-[#E6DEC8] p-4 space-y-1.5 text-xs text-[#43524B]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-extrabold text-[#1C2B25]">
                  {current.options[picked].correct ? 'Jawaban Tepat!' : 'Belum Tepat'}
                </span>
                <span className="font-bold text-[#B45309]">
                  {current.hadits.narrator} · {current.hadits.source}
                </span>
              </div>
              <p className="leading-relaxed">
                <strong>Hikmah:</strong> {current.hadits.hikmah}
              </p>
            </div>

            <button
              type="button"
              onClick={handleNextQuestion}
              className="w-full btn-3d-green py-3 px-5 text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLastQuestion ? 'Lihat Hasil Kuis' : 'Soal Berikutnya'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
