import { useUiText } from '../../services/UiLanguageContext';
import React, { useEffect, useRef, useState } from 'react';
import { CustomModuleIcon } from '../MenuIcons';
import {
  ArrowLeft,
  Search,
  Settings,
  Bookmark,
  BookmarkCheck,
  Copy,
  BookOpen,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Puzzle,
  X,
  Volume2,
} from 'lucide-react';
import {
  JUZ_SURAH_RANGES,
  fetchEquranSurahDetail,
  fetchEquranSurahList,
  fetchMushafPage,
  getAyahAudioUrl,
  renderTajwidArabic,
  toArabicIndicDigits,
  type EquranAyah,
  type EquranSurahDetail,
  type EquranSurahSummary,
  type MushafPageAyah,
  type MushafPageData,
} from '../../services/equranApi';
import type { BookmarkItem, QuranPrefs, UserProgress } from '../../types';

interface QuranViewProps {
  progress: UserProgress;
  initialSurahNumber?: number | null;
  onUpdateQuranPrefs: (patch: Partial<QuranPrefs>) => void;
  onToggleBookmark: (item: BookmarkItem) => void;
  onMarkLastRead: (surahNumber: number, surahName: string, ayahNumber: number) => void;
  onOpenSusunKalam: (surahNumber: number) => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

export const QuranView: React.FC<QuranViewProps> = ({
  progress,
  initialSurahNumber,
  onUpdateQuranPrefs,
  onToggleBookmark,
  onMarkLastRead,
  onOpenSusunKalam,
  onToast,
  onBack,
}) => {
  const uiText = useUiText();
  const prefs = progress.settings.quranPrefs;
  const [surahs, setSurahs] = useState<EquranSurahSummary[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [juzFilter, setJuzFilter] = useState<number | 'all'>('all');

  // Reader state: null = daftar surah view
  const [activeSurahNum, setActiveSurahNum] = useState<number | null>(initialSurahNumber ?? null);
  const [detail, setDetail] = useState<EquranSurahDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Settings popup
  const [showSettings, setShowSettings] = useState(false);

  // Focus mode index
  const [focusIdx, setFocusIdx] = useState(0);

  // Mushaf 604-page endpoint state
  const [mushafPageNum, setMushafPageNum] = useState(1);
  const [mushafPage, setMushafPage] = useState<MushafPageData | null>(null);
  const [mushafLoading, setMushafLoading] = useState(false);
  const [selectedMushafAyah, setSelectedMushafAyah] = useState<MushafPageAyah | null>(null);

  // Audio playback
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingGlobalNum, setPlayingGlobalNum] = useState<number | null>(null);

  // Load 114 surah list from EQuran.id (cached in localStorage)
  useEffect(() => {
    let cancelled = false;
    setListLoading(true);
    setListError(null);
    fetchEquranSurahList()
      .then((data) => {
        if (!cancelled) setSurahs(data);
      })
      .catch(() => {
        if (!cancelled) setListError('Daftar surah belum dapat dibuka. Periksa koneksi, lalu coba lagi.');
      })
      .finally(() => {
        if (!cancelled) setListLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load surah detail + audio (multi-edition AlQuran.cloud)
  useEffect(() => {
    if (!activeSurahNum) return;
    let cancelled = false;
    setDetailLoading(true);
    setDetailError(null);
    setSelectedMushafAyah(null);
    setPlayingGlobalNum(null);
    audioRef.current?.pause();

    fetchEquranSurahDetail(activeSurahNum, prefs.mushaf, progress.settings.language)
      .then((data) => {
        if (cancelled) return;
        setDetail(data);
        const firstPage = data.ayat[0]?.page;
        if (firstPage) setMushafPageNum(firstPage);
        const lastMatch =
          progress.quranLastRead?.surahNumber === activeSurahNum
            ? Math.max(0, Math.min(data.ayat.length - 1, progress.quranLastRead.ayahNumber - 1))
            : 0;
        setFocusIdx(lastMatch);
      })
      .catch(() => {
        if (!cancelled) setDetailError('Surah belum dapat dibuka. Periksa koneksi, lalu coba lagi.');
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSurahNum, prefs.mushaf, progress.settings.language]);

  // Load real Mushaf page (1–604) from AlQuran.cloud page endpoint
  useEffect(() => {
    if (prefs.readMode !== 'mushaf' || !activeSurahNum) return;
    let cancelled = false;
    setMushafLoading(true);
    setSelectedMushafAyah(null);
    fetchMushafPage(mushafPageNum, prefs.mushaf, progress.settings.language)
      .then((pageData) => {
        if (!cancelled) setMushafPage(pageData);
      })
      .catch(() => {
        if (!cancelled) onToast('Gagal memuat halaman mushaf');
      })
      .finally(() => {
        if (!cancelled) setMushafLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefs.readMode, mushafPageNum, prefs.mushaf, progress.settings.language, activeSurahNum]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const toggleAudioByGlobalNumber = (globalNumber: number) => {
    const url = getAyahAudioUrl(globalNumber);
    if (playingGlobalNum === globalNumber && audioRef.current) {
      audioRef.current.pause();
      setPlayingGlobalNum(null);
      return;
    }

    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    audioRef.current.src = url;
    audioRef.current.onended = () => setPlayingGlobalNum(null);
    audioRef.current.onerror = () => {
      setPlayingGlobalNum(null);
      onToast('Gagal memutar audio ayat');
    };
    setPlayingGlobalNum(globalNumber);
    audioRef.current.play().catch(() => {
      setPlayingGlobalNum(null);
      onToast('Ketuk ulang untuk memutar audio');
    });
  };

  const toggleAudioAyah = (ayah: EquranAyah) => {
    toggleAudioByGlobalNumber(ayah.globalNumber);
  };

  const filteredSurahs = surahs.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      s.namaLatin.toLowerCase().includes(q) ||
      s.arti.toLowerCase().includes(q) ||
      String(s.nomor).includes(q);
    if (!matchSearch) return false;
    if (juzFilter === 'all') return true;
    const [start, end] = JUZ_SURAH_RANGES[juzFilter] ?? [1, 114];
    return s.nomor >= start && s.nomor <= end;
  });

  const arabFontClass =
    prefs.mushaf === 'kemenag'
      ? 'font-arabic tracking-wide leading-[2.35]'
      : 'font-arabic leading-[2.2]';

  // ---------------- VIEW 1: DAFTAR 114 SURAH ----------------
  if (!activeSurahNum) {
    return (
      <div className="quran-list space-y-5">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Beranda")}</button>
          <div className="quran-list-heading flex items-center gap-3 mt-1">
            <CustomModuleIcon iconKey="quran" alt="Al-Qur'an" className="w-11 h-11 rounded-2xl shadow-xs" />
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#1C2B25] tracking-tight leading-tight">Al-Qur&apos;an</h1>
              <p className="text-sm text-[#56655D]">{uiText("Baca 114 surah, dengarkan murottal, dan pahami terjemahannya.")}</p>
            </div>
          </div>
        </div>

        {/* Terakhir Dibaca Banner */}
        {progress.quranLastRead && (
          <button
            type="button"
            onClick={() => setActiveSurahNum(progress.quranLastRead!.surahNumber)}
            className="w-full rounded-2xl bg-gradient-to-r from-[#1B5E4B] to-[#246D58] text-white p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-[#EAB308] text-[#1C2B25] flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-[#FDE68A]">Terakhir Dibaca</div>
                <div className="text-base sm:text-lg font-extrabold truncate">
                  {progress.quranLastRead.surahName} · Ayat {progress.quranLastRead.ayahNumber}
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white/15 text-xs font-bold shrink-0">{uiText("Lanjutkan ")}<ChevronRight className="w-4 h-4" />
            </span>
          </button>
        )}

        {/* Search & Juz Filter */}
        <div className="quran-list-tools flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#7A877F] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={uiText("Cari nama atau nomor surah")}
              aria-label="Cari surah"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FCF9F2] border border-[#E6DEC8] text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E4B]"
            />
          </div>

          <select
            value={juzFilter}
            onChange={(e) => setJuzFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            aria-label={uiText("Filter Juz")}
            className="sm:w-48 px-3.5 py-2.5 rounded-xl bg-[#FCF9F2] border border-[#E6DEC8] text-sm font-semibold text-[#1C2B25] focus:outline-none focus:ring-2 focus:ring-[#1B5E4B] cursor-pointer"
          >
            <option value="all">Semua Juz (1–30)</option>
            {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
              <option key={j} value={j}>
                Juz {j}
              </option>
            ))}
          </select>
        </div>

        {/* List Content */}
        {listLoading ? (
          <div className="quran-surah-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] animate-pulse" />
            ))}
          </div>
        ) : listError ? (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-6 text-center space-y-3">
            <p className="text-sm font-semibold text-rose-700">{listError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-[#1B5E4B] text-white text-xs font-bold cursor-pointer"
            >{uiText("Muat Ulang")}</button>
          </div>
        ) : (
          <div className="quran-surah-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-3">
            {filteredSurahs.map((s) => (
              <button
                key={s.nomor}
                type="button"
                onClick={() => setActiveSurahNum(s.nomor)}
                className="quran-surah-card group rounded-xl bg-[#FCF9F2] border border-[#E6DEC8] hover:border-[#1B5E4B]/60 px-3 py-3 sm:px-4 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B5E4B]"
              >
                <div className="flex flex-1 items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#E3EFEA] group-hover:bg-[#1B5E4B] group-hover:text-white text-[#1B5E4B] font-extrabold text-xs tabular-nums flex items-center justify-center shrink-0 transition-colors">
                    {s.nomor}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#1C2B25] leading-snug break-words">{s.namaLatin}</div>
                    <div className="text-xs text-[#56655D] leading-relaxed">
                      <span className="hidden sm:inline">{s.arti} · </span>{s.jumlahAyat} ayat
                    </div>
                    <div className="text-[10px] font-semibold text-[#7A877F]">{s.tempatTurun}</div>
                  </div>
                </div>
                <span className="quran-surah-arabic font-arabic text-[1.35rem] sm:text-2xl text-[#1B5E4B] text-right">{s.nama}</span>
              </button>
            ))}
          </div>
        )}
        {!listLoading && !listError && filteredSurahs.length === 0 && (
          <p className="py-8 text-center text-sm text-[#56655D]">{uiText("Surah tidak ditemukan. Coba nama atau nomor lain.")}</p>
        )}
        <p className="text-xs text-[#6E675C] leading-relaxed px-1">
          Sumber bacaan: <a href="https://alquran.cloud/" target="_blank" rel="noopener noreferrer" className="underline">Al Quran Cloud</a>{uiText(". Murottal: Mishary Rashid Alafasy (Islamic Network).")}</p>
      </div>
    );
  }

  // ---------------- VIEW 2: HALAMAN BACA SURAH ----------------
  const currentFocusAyah = detail?.ayat[focusIdx];

  return (
    <div className="quran-reader space-y-4 pb-24">
      {/* Compact Sticky Reading Header */}
      <div className="quran-reading-header sticky top-14 lg:top-0 z-20 -mx-4 sm:-mx-6 lg:mx-0 px-4 sm:px-6 lg:px-3 py-3 bg-[#F4EFE6]/95 backdrop-blur-md border-b border-[#E6DEC8] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              audioRef.current?.pause();
              setPlayingGlobalNum(null);
              setActiveSurahNum(null);
            }}
            className="w-9 h-9 rounded-xl bg-[#FCF9F2] border border-[#E6DEC8] hover:bg-[#EFE9DA] flex items-center justify-center text-[#1C2B25] shrink-0 cursor-pointer"
            aria-label={uiText("Kembali ke daftar surah")}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold text-[#1C2B25] truncate">
              {detail ? `${detail.nomor}. ${detail.namaLatin}` : `Surah #${activeSurahNum}`}
            </h1>
            {detail && (
              <p className="text-[11px] text-[#56655D] truncate">
                <span className="hidden sm:inline">{detail.arti} · </span>{detail.jumlahAyat} ayat · {detail.tempatTurun}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenSusunKalam(activeSurahNum)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Puzzle className="w-3.5 h-3.5" /> Latih Susun Kalam
          </button>
          <button
            type="button"
            onClick={() => onOpenSusunKalam(activeSurahNum)}
            className="sm:hidden w-9 h-9 rounded-xl bg-[#1B5E4B] text-white flex items-center justify-center cursor-pointer"
            aria-label="Latih Susun Kalam"
          >
            <Puzzle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="w-9 h-9 rounded-xl bg-[#FCF9F2] border border-[#E6DEC8] hover:bg-[#EFE9DA] flex items-center justify-center text-[#1C2B25] cursor-pointer"
            aria-label={uiText("Pengaturan Bacaan")}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Loading / Error */}
      {detailLoading ? (
        <div className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-12 text-center text-sm font-medium text-[#56655D]">
          Menyiapkan bacaan surah…
        </div>
      ) : detailError || !detail ? (
        <div className="rounded-3xl bg-rose-50 border border-rose-200 p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-700">{uiText(detailError ?? 'Data surah tidak ditemukan.')}</p>
          <button
            type="button"
            onClick={() => setActiveSurahNum(null)}
            className="px-4 py-2 rounded-xl bg-[#1B5E4B] text-white text-xs font-bold cursor-pointer"
          >{uiText("Kembali ke Daftar Surah")}</button>
        </div>
      ) : (
        <>
          {/* Bismillah Header (except At-Taubah 9 & Al-Fatihah 1 which includes it in ayah 1) */}
          {detail.nomor !== 1 && detail.nomor !== 9 && (
            <div className="rounded-2xl bg-gradient-to-r from-[#1B5E4B] to-[#246D58] text-white py-5 px-6 text-center">
              <p className="font-arabic text-3xl sm:text-4xl text-[#FDE68A] leading-relaxed">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <p className="text-xs text-white/80 mt-1">Dengan nama Allah Yang Maha Pengasih, Maha Penyayang</p>
            </div>
          )}

          {/* Tajwid Legend strip when enabled */}
          {prefs.showTajwid && (
            <div className="rounded-xl bg-[#FCF9F2] border border-[#E6DEC8] px-4 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold">
              <span className="text-[#059669]">● Ghunnah (dengung)</span>
              <span className="text-[#D97706]">● Qalqalah (pantulan)</span>
              <span className="text-[#BE123C]">● Mad (panjang)</span>
              <span className="text-[#2563EB]">● Nun Sukun / Tanwin</span>
            </div>
          )}

          {/* ---------- MODE 1: DAFTAR AYAT ---------- */}
          {prefs.readMode === 'daftar' && (
            <div className="space-y-3.5">
              {detail.ayat.map((ayah) => {
                const isPlaying = playingGlobalNum === ayah.globalNumber;
                const isBookmarked = progress.bookmarks.some(
                  (b) => b.surahNumber === detail.nomor && b.ayahNumber === ayah.nomorAyat
                );
                const isLastRead =
                  progress.quranLastRead?.surahNumber === detail.nomor &&
                  progress.quranLastRead?.ayahNumber === ayah.nomorAyat;

                return (
                  <article
                    key={ayah.nomorAyat}
                    className={`rounded-2xl border p-5 space-y-3 transition-colors ${
                      isLastRead
                        ? 'bg-[#FEFCE8] border-[#EAB308]'
                        : 'bg-[#FCF9F2] border-[#E6DEC8]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-[#E3EFEA] text-[#1B5E4B] text-xs font-extrabold tabular-nums">
                          {detail.nomor}:{ayah.nomorAyat}
                        </span>
                        {isLastRead && (
                          <span className="text-[10px] font-extrabold text-[#92400E]">Terakhir dibaca</span>
                        )}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleAudioAyah(ayah)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                            isPlaying
                              ? 'bg-[#1B5E4B] text-white'
                              : 'bg-[#F4EFE6] text-[#1B5E4B] hover:bg-[#E3EFEA]'
                          }`}
                        >
                          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          {isPlaying ? 'Jeda' : 'Audio'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onMarkLastRead(detail.nomor, detail.namaLatin, ayah.nomorAyat);
                            onToast(`Ditandai baca: ${detail.namaLatin} ayat ${ayah.nomorAyat}`);
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#56655D] hover:bg-[#F4EFE6] cursor-pointer"
                        >
                          Tandai
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleBookmark({
                              surahNumber: detail.nomor,
                              surahName: detail.namaLatin,
                              ayahNumber: ayah.nomorAyat,
                              arabic: ayah.teksArab,
                              translation: ayah.teksIndonesia,
                            })
                          }
                          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#F4EFE6] text-[#1B5E4B] cursor-pointer"
                          aria-label="Simpan penanda ayat"
                        >
                          {isBookmarked ? <BookmarkCheck className="w-4 h-4 fill-[#1B5E4B]" /> : <Bookmark className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(`${ayah.teksArab}\n${ayah.teksLatin}\n"${ayah.teksIndonesia}" (QS. ${detail.namaLatin}: ${ayah.nomorAyat})`).catch(() => {});
                            onToast('Ayat disalin');
                          }}
                          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#F4EFE6] text-[#56655D] cursor-pointer"
                          aria-label="Salin ayat"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <p className={`text-right text-3xl sm:text-[34px] text-[#1C2B25] ${arabFontClass}`}>
                      {renderTajwidArabic(ayah.teksArab, prefs.showTajwid)}
                    </p>

                    {prefs.showLatin && (
                      <p className="text-xs italic text-[#1B5E4B] leading-relaxed">{ayah.teksLatin}</p>
                    )}
                    {prefs.showTranslation && (
                      <p className="text-sm text-[#43524B] leading-relaxed">{ayah.teksIndonesia}</p>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* ---------- MODE 2: MODE FOKUS ---------- */}
          {prefs.readMode === 'fokus' && currentFocusAyah && (
            <div className="max-w-3xl mx-auto rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 sm:p-10 space-y-6 text-center">
              <div className="flex items-center justify-between text-xs font-bold text-[#56655D]">
                <span className="tabular-nums">
                  Ayat {currentFocusAyah.nomorAyat} dari {detail.jumlahAyat}
                </span>
                <button
                  type="button"
                  onClick={() => toggleAudioAyah(currentFocusAyah)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E3EFEA] text-[#1B5E4B] font-bold cursor-pointer"
                >
                  {playingGlobalNum === currentFocusAyah.globalNumber ? (
                    <>
                      <Pause className="w-3.5 h-3.5" /> Jeda Audio
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" /> Dengar Audio
                    </>
                  )}
                </button>
              </div>

              <p className={`text-4xl sm:text-5xl text-[#1C2B25] py-4 ${arabFontClass}`}>
                {renderTajwidArabic(currentFocusAyah.teksArab, prefs.showTajwid)}
              </p>

              {prefs.showLatin && (
                <p className="text-sm italic text-[#1B5E4B]">{currentFocusAyah.teksLatin}</p>
              )}
              {prefs.showTranslation && (
                <p className="text-base text-[#43524B] leading-relaxed max-w-2xl mx-auto">
                  &ldquo;{currentFocusAyah.teksIndonesia}&rdquo;
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E6DEC8]">
                <button
                  type="button"
                  disabled={focusIdx <= 0}
                  onClick={() => setFocusIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[#EFE9DA] hover:bg-[#E6DEC8] disabled:opacity-40 text-xs font-bold text-[#1C2B25] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Sebelumnya
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onMarkLastRead(detail.nomor, detail.namaLatin, currentFocusAyah.nomorAyat);
                    onToast(`Ditandai baca: ayat ${currentFocusAyah.nomorAyat}`);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#FEF3C7] text-[#92400E] text-xs font-bold cursor-pointer"
                >
                  Tandai Terakhir Dibaca
                </button>

                <button
                  type="button"
                  disabled={focusIdx >= detail.ayat.length - 1}
                  onClick={() => setFocusIdx((i) => Math.min(detail.ayat.length - 1, i + 1))}
                  className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
                >{uiText("Selanjutnya ")}<ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ---------- MODE 3: MUSHAF 1 LEMBAR PENUH (AlQuran.cloud /page/{n}) ---------- */}
          {prefs.readMode === 'mushaf' && (
            <div className="rounded-3xl bg-[#FFFDF6] border-2 border-[#D9CCA9] shadow-sm p-6 sm:p-10 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6DEC8]">
                <button
                  type="button"
                  disabled={mushafPageNum <= 1}
                  onClick={() => setMushafPageNum((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EFE9DA] hover:bg-[#E6DEC8] disabled:opacity-40 text-xs font-bold text-[#1C2B25] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Hal. Seb.
                </button>
                <div className="text-center">
                  <div className="text-xs font-extrabold text-[#1B5E4B] tabular-nums">
                    Halaman Mushaf {mushafPageNum} / 604
                    {mushafPage?.ayahs[0] ? ` · Juz ${mushafPage.ayahs[0].juz}` : ''}
                  </div>
                  <div className="text-[11px] font-medium text-[#56655D]">{uiText("Ketuk ayat mana saja untuk tanda baca, audio & terjemahan")}</div>
                </div>
                <button
                  type="button"
                  disabled={mushafPageNum >= 604}
                  onClick={() => setMushafPageNum((p) => Math.min(604, p + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
                >
                  Hal. Ber. <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {mushafLoading || !mushafPage ? (
                <div className="py-12 text-center text-sm text-[#56655D]">{uiText("Memuat lembaran Mushaf halaman ")}{mushafPageNum}...
                </div>
              ) : (
                <div
                  dir="rtl"
                  className={`text-justify text-3xl sm:text-[34px] text-[#1C2B25] leading-[2.5] ${
                    prefs.mushaf === 'kemenag' ? 'font-arabic tracking-wide' : 'font-arabic'
                  }`}
                >
                  {mushafPage.ayahs.map((ayah, idx) => {
                    const prevSurah = idx > 0 ? mushafPage.ayahs[idx - 1].surahNumber : null;
                    const showSurahHeader = prevSurah !== ayah.surahNumber;
                    const active = selectedMushafAyah?.globalNumber === ayah.globalNumber;
                    const isLast =
                      progress.quranLastRead?.surahNumber === ayah.surahNumber &&
                      progress.quranLastRead?.ayahNumber === ayah.nomorAyat;
                    return (
                      <React.Fragment key={ayah.globalNumber}>
                        {showSurahHeader && (
                          <div className="block w-full my-4 py-2 px-4 rounded-xl bg-[#E3EFEA] border border-[#B7D7C8] text-center font-arabic text-2xl text-[#1B5E4B]">
                            {ayah.surahName}
                          </div>
                        )}
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={() => setSelectedMushafAyah(ayah)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') setSelectedMushafAyah(ayah);
                          }}
                          className={`inline rounded-lg px-1 py-0.5 transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#EAB308]/35'
                              : isLast
                              ? 'bg-[#1B5E4B]/12'
                              : 'hover:bg-[#FEF3C7]/60'
                          }`}
                        >
                          {renderTajwidArabic(ayah.teksArab, prefs.showTajwid)}{' '}
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#1B5E4B]/50 text-[#1B5E4B] text-base mx-1 align-middle font-arabic">
                            {toArabicIndicDigits(ayah.nomorAyat)}
                          </span>{' '}
                        </span>
                      </React.Fragment>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Mushaf Bottom Quick Action Panel */}
      {prefs.readMode === 'mushaf' && selectedMushafAyah && (
        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 right-4 lg:left-1/2 lg:right-auto lg:-translate-x-1/2 lg:w-[min(940px,calc(100vw-320px))] z-30 rounded-2xl bg-[#FCF9F2] border-2 border-[#1B5E4B] shadow-2xl p-4 space-y-2.5 animate-popup-spring">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#1B5E4B]">
                QS. {selectedMushafAyah.surahLatin} · Ayat {selectedMushafAyah.nomorAyat}
              </div>
              <p className="text-xs text-[#1C2B25] mt-1 line-clamp-2 leading-relaxed">
                &ldquo;{uiText(selectedMushafAyah.teksTranslation || 'Terjemahan tersedia di mode Daftar Ayat.')}&rdquo;
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedMushafAyah(null)}
              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[#EFE9DA] text-[#56655D] shrink-0 cursor-pointer"
              aria-label="Tutup panel cepat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onMarkLastRead(
                  selectedMushafAyah.surahNumber,
                  selectedMushafAyah.surahLatin,
                  selectedMushafAyah.nomorAyat
                );
                onToast(
                  `Ditandai baca: ${selectedMushafAyah.surahLatin} ayat ${selectedMushafAyah.nomorAyat}`
                );
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EAB308] text-[#1C2B25] text-xs font-extrabold cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" /> Tandai Baca
            </button>
            <button
              type="button"
              onClick={() => toggleAudioByGlobalNumber(selectedMushafAyah.globalNumber)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B5E4B] text-white text-xs font-bold cursor-pointer"
            >
              {playingGlobalNum === selectedMushafAyah.globalNumber ? (
                <>
                  <Pause className="w-3.5 h-3.5" /> Jeda Audio
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" /> Dengar Audio
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Pop-up Pengaturan Bacaan */}
      {showSettings && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D211B]/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowSettings(false)}
        >
          <div
            className="w-full max-w-md max-h-[90dvh] flex flex-col rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] shadow-xl overflow-hidden animate-popup-spring"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 px-4 sm:px-5 py-4 border-b border-[#E6DEC8] flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1C2B25]">{uiText("Pengaturan Bacaan")}</h3>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-[#EFE9DA] cursor-pointer"
                aria-label={uiText("Tutup pengaturan")}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-5 overflow-y-auto custom-scroll">
              {/* Jenis Mushaf */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#56655D]">Jenis mushaf</div>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { id: 'utsmani', label: 'Utsmani' },
                    { id: 'kemenag', label: 'Sederhana' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateQuranPrefs({ mushaf: opt.id })}
                      className={`py-2.5 px-2 rounded-xl border text-[11px] font-bold cursor-pointer transition-colors ${
                        prefs.mushaf === opt.id
                          ? 'bg-[#1B5E4B] border-[#1B5E4B] text-white'
                          : 'bg-[#F4EFE6] border-[#E6DEC8] text-[#1C2B25]'
                      }`}
                    >
                      {uiText(opt.label)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Jenis Font Arab (Amiri / Scheherazade New) */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#56655D]">Jenis Font Arab</div>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { id: 'amiri', label: 'Amiri', sample: 'بِسْمِ اللَّهِ' },
                    { id: 'scheherazade', label: 'Scheherazade New', sample: 'بِسْمِ اللَّهِ' },
                  ] as const).map((fontOpt) => (
                    <button
                      key={fontOpt.id}
                      type="button"
                      onClick={() => onUpdateQuranPrefs({ arabicFont: fontOpt.id })}
                      className={`py-2 px-3 rounded-xl border text-center cursor-pointer transition-colors ${
                        (prefs.arabicFont ?? 'amiri') === fontOpt.id
                          ? 'bg-[#1B5E4B] border-[#1B5E4B] text-white'
                          : 'bg-[#F4EFE6] border-[#E6DEC8] text-[#1C2B25]'
                      }`}
                    >
                      <div
                        className="text-xl leading-relaxed"
                        style={{
                          fontFamily:
                            fontOpt.id === 'scheherazade'
                              ? '"Scheherazade New", serif'
                              : '"Amiri", serif',
                        }}
                      >
                        {fontOpt.sample}
                      </div>
                      <div className="text-[11px] font-bold mt-0.5">{uiText(fontOpt.label)}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mode Baca */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#56655D]">{uiText("Mode Baca")}</div>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { id: 'daftar', label: 'Daftar Ayat' },
                    { id: 'fokus', label: 'Mode Fokus' },
                    { id: 'mushaf', label: 'Mushaf' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateQuranPrefs({ readMode: opt.id })}
                      className={`py-2.5 px-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                        prefs.readMode === opt.id
                          ? 'bg-[#1B5E4B] border-[#1B5E4B] text-white'
                          : 'bg-[#F4EFE6] border-[#E6DEC8] text-[#1C2B25]'
                      }`}
                    >
                      {uiText(opt.label)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-3 pt-2 border-t border-[#E6DEC8]">
                {[
                  { key: 'showTajwid' as const, label: 'Pewarnaan Tajwid', desc: 'Sorot Ghunnah, Qalqalah, Mad & Nun Sukun' },
                  { key: 'showLatin' as const, label: 'Bacaan Latin', desc: 'Tampilkan bacaan dengan huruf Latin' },
                  { key: 'showTranslation' as const, label: 'Terjemahan', desc: 'Tampilkan arti ayat' },
                ].map((t) => (
                  <label key={t.key} className="flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <div className="text-sm font-bold text-[#1C2B25]">{uiText(t.label)}</div>
                      <div className="text-[11px] text-[#56655D]">{uiText(t.desc)}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={prefs[t.key]}
                      onChange={(e) => onUpdateQuranPrefs({ [t.key]: e.target.checked })}
                      className="w-5 h-5 accent-[#1B5E4B] cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
