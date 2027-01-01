import { useUiText } from '../../services/UiLanguageContext';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gamepad2,
  Library,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import {
  getBookMeta,
  getCachedBooks,
  HADITH_BOOKS_META,
  isBookCachedInMemory,
  loadFullHadithBook,
  type ApiHadithItem,
  type HadithBookId,
  type HadithBookMeta,
} from '../../services/haditsApi';
import type { ResultPopupState } from '../../types';
import { HaditsQuizView } from './HaditsQuizView';

type LibraryViewMode = 'hub' | 'book' | 'quiz';

const PAGE_SIZE = 20;

interface HaditsLibraryViewProps {
  bestScore: number;
  bestPoints?: number;
  maxCombo?: number;
  quizzesDone: number;
  haditsLastRead?: Record<string, { number: number; updatedAt: string }>;
  onMarkLastRead: (bookId: string, number: number) => void;
  onComplete: (accuracy: number, xp: number, points?: number, maxCombo?: number) => void;
  onShowResult: (state: ResultPopupState) => void;
  onToast?: (msg: string) => void;
  onBack: () => void;
}

function formatNumberId(n: number): string {
  return n.toLocaleString('id-ID');
}

function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).catch(() => {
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
    });
  }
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
  return Promise.resolve();
}

export const HaditsLibraryView: React.FC<HaditsLibraryViewProps> = ({
  bestScore,
  bestPoints = 0,
  maxCombo = 0,
  quizzesDone,
  haditsLastRead = {},
  onMarkLastRead,
  onComplete,
  onShowResult,
  onToast,
  onBack,
}) => {
  const uiText = useUiText();
  const [view, setView] = useState<LibraryViewMode>('hub');
  const [books, setBooks] = useState<HadithBookMeta[]>(() => getCachedBooks());

  // Quick search bar state (Layer 1)
  const [quickBookId, setQuickBookId] = useState<HadithBookId>('bukhari');
  const [quickNumber, setQuickNumber] = useState('');

  // Book reader state (Layer 2)
  const [activeBookId, setActiveBookId] = useState<HadithBookId>('bukhari');
  const [allHadiths, setAllHadiths] = useState<ApiHadithItem[]>([]);
  const [availableCount, setAvailableCount] = useState<number>(6638);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [jumpInput, setJumpInput] = useState('');
  const [highlightedNumber, setHighlightedNumber] = useState<number | null>(null);
  const pendingJumpRef = useRef<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeBook = useMemo(() => {
    return books.find((b) => b.id === activeBookId) ?? getBookMeta(activeBookId);
  }, [books, activeBookId]);

  const totalHaditsAll = useMemo(() => {
    return books.reduce((sum, b) => sum + b.available, 0);
  }, [books]);

  // Load full book array from memory / IndexedDB / multi-source CDN once per book
  useEffect(() => {
    if (view !== 'book') return;
    let cancelled = false;

    const alreadyInMem = isBookCachedInMemory(activeBookId);
    if (!alreadyInMem) {
      setLoading(true);
    }

    loadFullHadithBook(activeBookId).then((res) => {
      if (cancelled) return;
      setAllHadiths(res.hadiths);
      setAvailableCount(res.available);
      setLoading(false);

      // Update book count summary in Layer 1 if full book loaded
      if (res.isFullBook) {
        setBooks((prev) =>
          prev.map((b) => (b.id === activeBookId ? { ...b, available: res.available } : b))
        );
      }

      // Resolve any pending jump number (from Layer 1 quick search or last read)
      const jumpTarget = pendingJumpRef.current;
      if (jumpTarget !== null) {
        pendingJumpRef.current = null;
        const idx = res.hadiths.findIndex((h) => h.number === jumpTarget);
        if (idx >= 0) {
          const targetPage = Math.floor(idx / PAGE_SIZE) + 1;
          setPage(targetPage);
          setHighlightedNumber(jumpTarget);
          window.setTimeout(() => {
            const el = document.getElementById(`hadith-card-${activeBookId}-${jumpTarget}`);
            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 120);
        } else {
          const approxPage = Math.max(
            1,
            Math.min(
              Math.ceil(res.hadiths.length / PAGE_SIZE),
              Math.ceil(jumpTarget / PAGE_SIZE)
            )
          );
          setPage(approxPage);
          setHighlightedNumber(null);
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [view, activeBookId]);

  // Instant 0ms client-side search across ALL thousands of hadiths in the active book
  const filteredHadiths = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allHadiths;
    return allHadiths.filter(
      (h) =>
        String(h.number) === q ||
        String(h.number).includes(q) ||
        h.id.toLowerCase().includes(q) ||
        h.arab.includes(searchQuery.trim())
    );
  }, [allHadiths, searchQuery]);

  // Reset to page 1 when search query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      setPage(1);
    }
  }, [searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredHadiths.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  // Instant 0ms client-side pagination slice
  const visibleHadiths = useMemo(() => {
    const startIdx = (safePage - 1) * PAGE_SIZE;
    return filteredHadiths.slice(startIdx, startIdx + PAGE_SIZE);
  }, [filteredHadiths, safePage]);

  const openBook = (bookId: HadithBookId, targetNumber?: number) => {
    const bookMeta = books.find((b) => b.id === bookId) ?? getBookMeta(bookId);
    const clamped =
      targetNumber && Number.isFinite(targetNumber) && targetNumber >= 1
        ? Math.min(Math.floor(targetNumber), bookMeta.available)
        : null;

    setSearchQuery('');
    setJumpInput(clamped ? String(clamped) : '');
    setHighlightedNumber(clamped);
    pendingJumpRef.current = clamped;

    if (bookId === activeBookId && allHadiths.length > 0) {
      // Already in state -> jump instantly in 0ms
      if (clamped !== null) {
        const idx = allHadiths.findIndex((h) => h.number === clamped);
        const targetPage = idx >= 0 ? Math.floor(idx / PAGE_SIZE) + 1 : 1;
        setPage(targetPage);
        pendingJumpRef.current = null;
        setView('book');
        window.setTimeout(() => {
          const el = document.getElementById(`hadith-card-${bookId}-${clamped}`);
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
        return;
      }
      setPage(1);
      setView('book');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setPage(1);
    setActiveBookId(bookId);
    setView('book');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickOpen = (e: React.FormEvent) => {
    e.preventDefault();
    const bookMeta = books.find((b) => b.id === quickBookId) ?? getBookMeta(quickBookId);
    const parsed = Math.floor(Number(quickNumber));
    const target =
      quickNumber.trim() && Number.isFinite(parsed) && parsed >= 1
        ? Math.min(parsed, bookMeta.available)
        : 1;
    openBook(quickBookId, target);
  };

  const handleJumpInBook = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.floor(Number(jumpInput));
    if (!Number.isFinite(parsed) || parsed < 1) {
      onToast?.('Masukkan nomor hadits yang valid');
      return;
    }
    const maxNum = allHadiths.length > 0 ? allHadiths[allHadiths.length - 1].number : availableCount;
    const clamped = Math.min(parsed, Math.max(maxNum, availableCount));

    // Clear text search so the jumped number is visible in full list
    setSearchQuery('');
    const idx = allHadiths.findIndex((h) => h.number === clamped);
    if (idx < 0) {
      onToast?.(`Hadits nomor ${formatNumberId(clamped)} tidak ditemukan di kitab ini`);
      return;
    }
    const targetPage = Math.floor(idx / PAGE_SIZE) + 1;
    setPage(targetPage);
    setHighlightedNumber(clamped);
    window.setTimeout(() => {
      const el = document.getElementById(`hadith-card-${activeBookId}-${clamped}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleCopyHadith = async (item: ApiHadithItem) => {
    const key = `${activeBookId}-${item.number}`;
    const text = `${activeBook.name} No. ${item.number}\n\n${item.arab}\n\n${item.id}\n— Lentera Ibrahim`;
    await copyText(text);
    setCopiedKey(key);
    onToast?.(`${activeBook.name} No. ${item.number} disalin`);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
  };

  // ---------------- VIEW: ARENA KUIS HADITS ----------------
  if (view === 'quiz') {
    return (
      <HaditsQuizView
        bestScore={bestScore}
        bestPoints={bestPoints}
        maxCombo={maxCombo}
        quizzesDone={quizzesDone}
        onComplete={onComplete}
        onShowResult={onShowResult}
        onToast={onToast}
        onBack={() => {
          setView('hub');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        backLabel="Kembali ke Pustaka Hadits"
      />
    );
  }

  // ---------------- LAYER 2: HALAMAN BACA ISI KITAB HADITS ----------------
  if (view === 'book') {
    const isSearching = searchQuery.trim().length > 0;
    const rangeStartNum =
      visibleHadiths.length > 0
        ? isSearching
          ? (safePage - 1) * PAGE_SIZE + 1
          : visibleHadiths[0].number
        : 0;
    const rangeEndNum =
      visibleHadiths.length > 0
        ? isSearching
          ? (safePage - 1) * PAGE_SIZE + visibleHadiths.length
          : visibleHadiths[visibleHadiths.length - 1].number
        : 0;
    const savedLastRead = haditsLastRead[activeBookId]?.number ?? null;

    return (
      <div className="space-y-4">
        {/* Top Row: Back button + Page Range Info */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => {
              setHighlightedNumber(null);
              setView('hub');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Daftar Kitab")}</button>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FCF9F2] border-2 border-[#E2D8C3] text-xs font-extrabold text-[#1C2B25] tabular-nums">
            <span>
              Hal. {formatNumberId(safePage)} / {formatNumberId(totalPages)}
            </span>
            {visibleHadiths.length > 0 && (
              <>
                <span className="text-[#9CA3AF]">•</span>
                <span className="text-[#1F6352]">
                  {isSearching
                    ? `${formatNumberId(rangeStartNum)}–${formatNumberId(rangeEndNum)} dari ${formatNumberId(filteredHadiths.length)} hasil`
                    : `No. ${formatNumberId(rangeStartNum)}–${formatNumberId(rangeEndNum)}`}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Emerald Book Banner */}
        <section className="bg-gradient-to-br from-[#1F6352] to-[#267561] text-white rounded-2xl p-5 sm:p-6 border-2 border-[#164A3D] border-b-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[#FDE68A] text-[10px] font-extrabold tracking-wider">
                {activeBook.category}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-white text-[10px] font-extrabold tabular-nums">
                <CheckCircle2 className="w-3 h-3 text-[#6EE7B7]" />
                {formatNumberId(availableCount)}{uiText(" hadits")}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              {activeBook.fullTitle}
            </h1>
            <p className="text-xs sm:text-sm text-white/85 tabular-nums">
              {uiText(loading
                ? `Memuat koleksi ${activeBook.name}...`
                : isSearching
                ? `Menampilkan ${formatNumberId(filteredHadiths.length)} hasil pencarian untuk "${searchQuery.trim()}"`
                : `Menampilkan Hadits No. ${formatNumberId(rangeStartNum)} – ${formatNumberId(rangeEndNum)} dari ${formatNumberId(availableCount)}`)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setView('quiz');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="btn-3d-gold px-4 py-2.5 text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <Gamepad2 className="w-4 h-4" />{uiText(" Kuis Hadits")}</button>
        </section>

        {/* Toolbar Full-Book Search & Jump to Number */}
        <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] rounded-2xl p-3.5 flex flex-col md:flex-row gap-2.5 items-stretch md:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#78857D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={uiText(`Cari kata atau nomor di seluruh ${formatNumberId(availableCount)} hadits ${activeBook.name}...`)}
              className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-white border-2 border-[#E2D8C3] text-xs font-medium text-[#1C2B25] placeholder:text-[#8A948D] focus:outline-none focus:border-[#1F6352]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={uiText("Hapus pencarian")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78857D] hover:text-[#1C2B25] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <form onSubmit={handleJumpInBook} className="flex items-center gap-2 md:w-auto">
            <input
              type="number"
              min={1}
              max={availableCount}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder={uiText(`Nomor hadits (1–${availableCount})`)}
              className="flex-1 md:w-44 px-3 py-2.5 rounded-xl bg-white border-2 border-[#E2D8C3] text-xs font-semibold text-[#1C2B25] placeholder:text-[#8A948D] focus:outline-none focus:border-[#1F6352] tabular-nums"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-3d-green px-4 py-2.5 text-xs cursor-pointer whitespace-nowrap"
            >
              Lompat
            </button>
          </form>
        </section>

        {/* Hadith Cards List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-3.5 animate-pulse"
              >
                <div className="flex justify-between">
                  <div className="h-6 w-36 rounded-full bg-[#E6DEC8]" />
                  <div className="h-6 w-28 rounded-lg bg-[#E6DEC8]" />
                </div>
                <div className="h-24 rounded-xl bg-[#F0E8D6]" />
                <div className="h-4 w-full rounded bg-[#E6DEC8]" />
                <div className="h-4 w-3/4 rounded bg-[#E6DEC8]" />
              </div>
            ))}
          </div>
        ) : visibleHadiths.length === 0 ? (
          <div className="bg-[#FCF9F2] border-2 border-dashed border-[#D6CCB3] rounded-2xl p-10 text-center space-y-2.5">
            <p className="text-sm font-bold text-[#1C2B25]">{uiText("Tidak ditemukan hadits untuk “")}{searchQuery.trim()}&rdquo; di {activeBook.name}.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="btn-3d-cream px-4 py-2 text-xs cursor-pointer"
            >{uiText("Hapus pencarian")}</button>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleHadiths.map((item) => {
              const cardKey = `${activeBookId}-${item.number}`;
              const isMarked = savedLastRead === item.number;
              const isCopied = copiedKey === cardKey;
              const isHighlighted = highlightedNumber === item.number;

              return (
                <article
                  key={cardKey}
                  id={`hadith-card-${activeBookId}-${item.number}`}
                  className={`bg-[#FCF9F2] border-2 border-b-4 rounded-2xl p-5 space-y-3.5 transition-colors ${
                    isHighlighted
                      ? 'border-[#EAB308] ring-2 ring-[#FDE68A]'
                      : 'border-[#E2D8C3]'
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#E6F2EC] border border-[#B7D7C8] text-[#1F6352] text-xs font-extrabold tabular-nums">
                        {activeBook.name} No. {formatNumberId(item.number)}
                      </span>
                      {isHighlighted && (
                        <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] border border-[#EAB308] text-[#92400E] text-[10px] font-extrabold">
                          Hasil Lompat
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onMarkLastRead(activeBookId, item.number);
                          onToast?.(
                            `${activeBook.name} No. ${item.number} ditandai terakhir dibaca`
                          );
                        }}
                        className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                          isMarked
                            ? 'bg-[#E6F4EC] border-[#1F6352] text-[#1F6352]'
                            : 'bg-white hover:bg-[#F7F2E7] border-[#E2D8C3] text-[#43524B]'
                        }`}
                      >
                        {isMarked ? (
                          <>
                            <BookmarkCheck className="w-3.5 h-3.5" /> Terakhir Dibaca
                          </>
                        ) : (
                          <>
                            <Bookmark className="w-3.5 h-3.5" /> Tandai Terakhir Baca
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyHadith(item)}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#F7F2E7] border-2 border-[#E2D8C3] text-xs font-bold text-[#43524B] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#1F6352]" /> Tersalin
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Salin
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Arabic Text Box */}
                  <div className="bg-[#F7F2E7] border border-[#E6DEC8] rounded-xl p-5 text-right font-arabic text-2xl md:text-3xl leading-[2.3] text-[#1F2937]">
                    {item.arab}
                  </div>

                  {/* Complete Indonesian Translation */}
                  <p className="text-sm text-[#1F2937] leading-relaxed">{item.id}</p>
                </article>
              );
            })}
          </div>
        )}

        {/* Instant Bottom Pagination */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 pb-4">
          <button
            type="button"
            disabled={safePage <= 1 || loading}
            onClick={() => {
              setHighlightedNumber(null);
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="btn-3d-cream px-4 py-2.5 text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />{uiText(" 20 Hadits Sebelumnya")}</button>

          <span className="text-xs font-bold text-[#56655D] text-center tabular-nums">
            Halaman {formatNumberId(safePage)} / {formatNumberId(totalPages)}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages || loading}
            onClick={() => {
              setHighlightedNumber(null);
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="btn-3d-green px-4 py-2.5 text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >{uiText("20 Hadits Selanjutnya ")}<ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // ---------------- LAYER 1: HALAMAN UTAMA "PUSTAKA & KUIS HADITS" ----------------
  return (
    <div className="space-y-5">
      {/* Back to Dashboard */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F6352] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Beranda")}</button>
      </div>

      {/* Header 2 Kolom Sejajar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Emerald Card */}
        <div className="lg:col-span-7 bg-gradient-to-br from-[#1F6352] to-[#267561] text-white rounded-2xl p-6 flex flex-col justify-between border-2 border-[#164A3D] border-b-4 shadow-sm">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white whitespace-nowrap">
              <Library className="w-3.5 h-3.5 text-[#FDE68A]" />
              9 Kitab Imam Besar • {formatNumberId(totalHaditsAll)}{uiText("+ Hadits")}</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance">{uiText("Pustaka Hadits Shahih & Sunan")}</h1>
            <p className="text-sm text-white/85 leading-relaxed max-w-xl">{uiText("Baca ribuan hadits lengkap dengan teks Arab berharakat dan terjemahan Bahasa Indonesia dari 9 kitab perawi utama.")}</p>
          </div>
        </div>

        {/* Right Arena Kuis Entry Card */}
        <div className="lg:col-span-5 bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 flex flex-col justify-between gap-3.5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] border border-[#EAB308] text-[#92400E] text-[10px] font-extrabold tracking-wider whitespace-nowrap">{uiText("ARENA KUIS HADITS")}</span>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#B45309] tabular-nums whitespace-nowrap">
                <Trophy className="w-3.5 h-3.5 text-[#D97706]" />
                {bestPoints} Poin
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#43524B] leading-relaxed">{uiText("Latih hafalan lafaz Arab dan arti hadits pilihan.")}</p>
            {(bestScore > 0 || maxCombo > 0) && (
              <div className="flex items-center gap-3 text-[11px] font-bold text-[#56655D] tabular-nums">
                <span>{uiText("Akurasi terbaik: ")}{bestScore}%</span>
                <span aria-hidden="true">·</span>
                <span>Combo: {maxCombo}x</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setView('quiz');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="w-full btn-3d-gold py-3 px-4 text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Gamepad2 className="w-4 h-4" />{uiText("Buka Arena Kuis Hadits")}<ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Baris Pencarian Cepat Nomor Hadits */}
      <form
        onSubmit={handleQuickOpen}
        className="bg-[#FCF9F2] border-2 border-[#E2D8C3] rounded-2xl p-3.5 my-4 flex flex-col sm:flex-row gap-2.5"
      >
        <select
          value={quickBookId}
          onChange={(e) => setQuickBookId(e.target.value as HadithBookId)}
          aria-label={uiText("Pilih kitab hadits")}
          className="sm:w-52 px-3 py-2.5 rounded-xl bg-white border-2 border-[#E2D8C3] text-xs font-extrabold text-[#1C2B25] focus:outline-none focus:border-[#1F6352] cursor-pointer"
        >
          {HADITH_BOOKS_META.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          min={1}
          max={books.find((b) => b.id === quickBookId)?.available ?? 6638}
          value={quickNumber}
          onChange={(e) => setQuickNumber(e.target.value)}
          placeholder={uiText("Masukkan nomor hadits (misal: 1)...")}
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#E2D8C3] text-xs font-medium text-[#1C2B25] placeholder:text-[#8A948D] focus:outline-none focus:border-[#1F6352] tabular-nums"
        />

        <button
          type="submit"
          className="btn-3d-green px-5 py-2.5 text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <BookOpen className="w-4 h-4" />{uiText(" Buka Hadits")}</button>
      </form>

      {/* Grid 9 Kartu Kitab Perawi */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#56655D]">
            Pilih Kitab Perawi (9 Imam Besar)
          </h2>
          <span className="text-xs font-medium text-[#78857D] tabular-nums">
            {formatNumberId(totalHaditsAll)}{uiText(" total hadits tersedia")}</span>
        </div>

        <div className="hadits-book-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {books.map((book) => {
            const lastRead = haditsLastRead[book.id];
            return (
              <div
                key={book.id}
                onClick={() => openBook(book.id, lastRead?.number)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openBook(book.id, lastRead?.number);
                  }
                }}
                className="card-3d-tactile p-5 flex flex-col justify-between gap-4 text-left h-full"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl border-2 border-b-4 flex items-center justify-center shrink-0 ${book.iconBg} ${book.iconBorder} ${book.iconText}`}
                  >
                    <BookMarked className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold tracking-wide whitespace-nowrap ${book.badgeCls}`}
                  >
                    {book.category}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-extrabold text-[#1C2B25] leading-snug">
                    {book.name}
                  </h3>
                  <p className="text-xs font-bold text-[#1F6352] tabular-nums">
                    {formatNumberId(book.available)}{uiText(" Hadits")}</p>
                  <p className="text-[11px] text-[#56655D] line-clamp-1">{book.imam}</p>
                </div>

                <div className="pt-2.5 border-t border-[#E6DEC8]/80 flex items-center justify-between gap-2 text-xs">
                  {lastRead ? (
                    <span className="inline-flex items-center gap-1 font-bold text-[#B45309] tabular-nums truncate">
                      <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
                      Terakhir No. {formatNumberId(lastRead.number)}
                    </span>
                  ) : (
                    <span className="text-[#78857D] font-medium">Belum ditandai</span>
                  )}

                  <span className="inline-flex items-center gap-0.5 font-extrabold text-[#1F6352] whitespace-nowrap shrink-0">
                    Baca Kitab <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
