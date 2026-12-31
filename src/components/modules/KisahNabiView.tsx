import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
  Search,
  Square,
  Star,
  Users,
  Volume2,
} from 'lucide-react';
import { KISAH_25_NABI, type KisahNabiItem } from '../../data/kisahNabiData';

interface KisahNabiViewProps {
  onToast: (msg: string) => void;
  onBack: () => void;
}

interface DalilPayload {
  arabic: string;
  translation: string;
  audioUrl: string | null;
}

const READ_STORAGE_KEY = 'lentera_kisah_nabi_read_v1';
const DALIL_CACHE_PREFIX = 'lentera_nabi_dalil_v1_';

export const KisahNabiView: React.FC<KisahNabiViewProps> = ({ onToast, onBack }) => {
  const [readIds, setReadIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(READ_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as number[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'ulul-azmi'>('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [pageIdx, setPageIdx] = useState(0);

  // Dynamic Al-Qur'an dalil state
  const [dalilData, setDalilData] = useState<DalilPayload | null>(null);
  const [dalilLoading, setDalilLoading] = useState(false);

  // Murottal audio state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [murottalPlaying, setMurottalPlaying] = useState(false);

  // Story speech synthesis state (id-ID)
  const [isSpeakingStory, setIsSpeakingStory] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(readIds));
    } catch {
      // ignore
    }
  }, [readIds]);

  // Stop speech & audio on unmount or book switch
  const stopAllAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingStory(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setMurottalPlaying(false);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const activeNabi: KisahNabiItem | null = useMemo(
    () => (selectedId ? KISAH_25_NABI.find((n) => n.id === selectedId) ?? null : null),
    [selectedId]
  );

  // Fetch dalil Quran dynamically with localStorage cache & local fallback
  useEffect(() => {
    if (!activeNabi) return;
    let cancelled = false;
    const { surahNomor, ayatNomor, fallbackArabic, fallbackTranslation } = activeNabi.dalilQuran;
    const cacheKey = `${DALIL_CACHE_PREFIX}${surahNomor}_${ayatNomor}`;

    // Always set fallback first so there's zero empty flash
    setDalilData({
      arabic: fallbackArabic,
      translation: fallbackTranslation,
      audioUrl: null,
    });

    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as DalilPayload;
        if (parsed?.arabic && !cancelled) {
          setDalilData(parsed);
          return;
        }
      }
    } catch {
      // ignore
    }

    setDalilLoading(true);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);

    fetch(
      `https://api.alquran.cloud/v1/ayah/${surahNomor}:${ayatNomor}/editions/quran-uthmani,id.indonesian,ar.alafasy`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !json?.data || !Array.isArray(json.data)) return;
        const arr = json.data as Array<{ text?: string; audio?: string }>;
        const payload: DalilPayload = {
          arabic: arr[0]?.text?.trim() || fallbackArabic,
          translation: arr[1]?.text?.trim() || fallbackTranslation,
          audioUrl: arr[2]?.audio || null,
        };
        setDalilData(payload);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(payload));
        } catch {
          // ignore
        }
      })
      .catch(() => {
        // fallback already displayed silently
      })
      .finally(() => {
        window.clearTimeout(timer);
        if (!cancelled) setDalilLoading(false);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [activeNabi]);

  const openBook = (nabi: KisahNabiItem) => {
    stopAllAudio();
    setSelectedId(nabi.id);
    setPageIdx(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeBook = () => {
    stopAllAudio();
    setSelectedId(null);
    setPageIdx(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleRead = (id: number, forceDone = false) => {
    setReadIds((prev) => {
      if (forceDone) {
        if (prev.includes(id)) return prev;
        onToast('Kisah ditandai selesai dibaca');
        return [...prev, id];
      }
      if (prev.includes(id)) {
        onToast('Tanda selesai dibatalkan');
        return prev.filter((x) => x !== id);
      }
      onToast('Kisah ditandai selesai dibaca');
      return [...prev, id];
    });
  };

  const handleToggleStorySpeech = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onToast('Perangkat ini belum dapat membacakan cerita.');
      return;
    }
    if (isSpeakingStory) {
      window.speechSynthesis.cancel();
      setIsSpeakingStory(false);
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      setMurottalPlaying(false);
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'id-ID';
      utter.rate = 0.96;
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang.toLowerCase().startsWith('id'));
      if (idVoice) utter.voice = idVoice;
      utter.onend = () => setIsSpeakingStory(false);
      utter.onerror = () => setIsSpeakingStory(false);
      setIsSpeakingStory(true);
      window.speechSynthesis.speak(utter);
    } catch {
      setIsSpeakingStory(false);
      onToast('Gagal membacakan cerita.');
    }
  };

  const handleToggleMurottal = () => {
    if (!dalilData?.audioUrl) {
      onToast('Murottal belum tersedia tanpa internet.');
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeakingStory(false);
    }
    if (murottalPlaying && audioRef.current) {
      audioRef.current.pause();
      setMurottalPlaying(false);
      return;
    }
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio(dalilData.audioUrl);
      } else if (audioRef.current.src !== dalilData.audioUrl) {
        audioRef.current.src = dalilData.audioUrl;
      }
      audioRef.current.onended = () => setMurottalPlaying(false);
      audioRef.current.onerror = () => {
        setMurottalPlaying(false);
        onToast('Gagal memutar murottal ayat.');
      };
      setMurottalPlaying(true);
      audioRef.current.play().catch(() => {
        setMurottalPlaying(false);
        onToast('Audio tidak dapat diputar otomatis.');
      });
    } catch {
      setMurottalPlaying(false);
    }
  };

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KISAH_25_NABI.filter((n) => {
      if (filterMode === 'ulul-azmi' && !n.ululAzmi) return false;
      if (!q) return true;
      return (
        n.nama.toLowerCase().includes(q) ||
        n.kaum.toLowerCase().includes(q) ||
        n.wilayahDakwah.toLowerCase().includes(q) ||
        n.mukjizat.some((m) => m.toLowerCase().includes(q)) ||
        n.halamanCerita.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, filterMode]);

  // ---------------- TINGKAT 2: TAMPILAN BUKU TERBUKA 2 HALAMAN ----------------
  if (activeNabi) {
    const totalPages = activeNabi.halamanCerita.length;
    const safePage = Math.min(pageIdx, totalPages - 1);
    const isLastPage = safePage === totalPages - 1;
    const isRead = readIds.includes(activeNabi.id);
    const nextNabi = KISAH_25_NABI.find((n) => n.id === activeNabi.id + 1) ?? null;
    const pageText = activeNabi.halamanCerita[safePage] ?? '';
    const speechText = isLastPage
      ? `${pageText} Hikmah dan keteladanan: ${activeNabi.hikmah.join('. ')}`
      : pageText;

    const goPage = (next: number) => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeakingStory(false);
      setPageIdx(next);
    };

    const handleFinishAndNext = () => {
      toggleRead(activeNabi.id, true);
      if (nextNabi) {
        openBook(nextNabi);
      } else {
        closeBook();
      }
    };

    return (
      <div className="max-w-6xl mx-auto space-y-3">
        {/* Bar Navigasi Atas */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
          <button
            type="button"
            onClick={closeBook}
            className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Rak Buku
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleToggleStorySpeech(speechText)}
              className={`px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                isSpeakingStory ? 'btn-3d-gold' : 'btn-3d-cream'
              }`}
            >
              {isSpeakingStory ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" /> Hentikan
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" /> Bacakan Cerita
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleRead(activeNabi.id)}
              className={`px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                isRead ? 'btn-3d-green' : 'btn-3d-cream'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {isRead ? 'Sudah Dibaca' : 'Tandai Selesai'}
            </button>
          </div>
        </div>

        {/* Wadah Buku Terbuka 2 Halaman */}
        <div className="bg-[#FDFBF7] border-2 border-[#D8CEBA] border-b-4 rounded-3xl shadow-md overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* HALAMAN KIRI: Profil, Mukjizat & Dalil Al-Qur'an */}
            <div className="p-5 sm:p-6 lg:border-r lg:border-[#E2D8C3] lg:shadow-[inset_-12px_0_20px_-15px_rgba(0,0,0,0.08)]">
              <div className="border border-[#E6DEC8] rounded-2xl p-5 bg-[#F8F3E8]/60 h-full flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase border ${
                        activeNabi.ululAzmi
                          ? 'bg-[#FEF3C7] border-[#E5CA6A] text-[#92400E]'
                          : 'bg-[#E3EFEA] border-[#BDD7CA] text-[#1F6352]'
                      }`}
                    >
                      KISAH NABI #{String(activeNabi.id).padStart(2, '0')} •{' '}
                      {activeNabi.ululAzmi ? 'ULUL AZMI' : 'NABI & RASUL'}
                    </span>
                  </div>

                  <div className="text-center py-2 px-3 rounded-xl bg-[#FCF9F2] border border-[#E6DEC8]">
                    <div className="text-2xl sm:text-3xl font-arabic font-bold text-[#1F6352] leading-[1.9]">
                      {activeNabi.namaArab}
                    </div>
                  </div>

                  <div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[#1C2B25]">
                      Kisah {activeNabi.nama}
                    </h1>
                    <div className="mt-1.5 space-y-1 text-xs text-[#4B5B53]">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#1F6352] shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-[#1C2B25]">Wilayah:</strong>{' '}
                          {activeNabi.wilayahDakwah}
                        </span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#1F6352] shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-[#1C2B25]">Kaum:</strong> {activeNabi.kaum}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mukjizat & Keistimewaan */}
                  <div className="space-y-2 pt-1">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
                      Mukjizat &amp; Keistimewaan
                    </h2>
                    <ul className="space-y-1.5">
                      {activeNabi.mukjizat.map((m, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-[#2D3B35] leading-relaxed"
                        >
                          <Star className="w-3.5 h-3.5 text-[#EAB308] fill-[#EAB308] shrink-0 mt-0.5" />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Dalil dalam Al-Qur'an */}
                <div className="rounded-xl bg-[#FCF9F2] border border-[#DFD5C0] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-[#1F6352]">
                      Dalil dalam Al-Qur&apos;an ({activeNabi.dalilQuran.label})
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleMurottal}
                      disabled={dalilLoading && !dalilData?.audioUrl}
                      className="btn-3d-gold px-2.5 py-1 text-[10.5px] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      {murottalPlaying ? (
                        <>
                          <Pause className="w-3 h-3" /> Jeda Ayat
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" /> Murottal
                        </>
                      )}
                    </button>
                  </div>

                  <p className="font-arabic text-right text-xl sm:text-2xl text-[#1C2B25] leading-[2.1]">
                    {dalilData?.arabic || activeNabi.dalilQuran.fallbackArabic}
                  </p>
                  <p className="text-xs italic text-[#4B5B53] leading-relaxed">
                    &ldquo;{dalilData?.translation || activeNabi.dalilQuran.fallbackTranslation}&rdquo;
                  </p>
                </div>
              </div>
            </div>

            {/* HALAMAN KANAN: Lembar Cerita & Hikmah */}
            <div className="p-5 sm:p-7 flex flex-col justify-between gap-5 min-h-[380px]">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-[#EAE2CF] pb-3">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1F6352]">
                    <BookOpen className="w-4 h-4" />
                    Lembar Kisah
                  </div>
                  <span className="text-xs font-bold text-[#6E675C] tabular-nums">
                    Halaman {safePage + 1} dari {totalPages}
                  </span>
                </div>

                <p className="text-sm sm:text-[15px] text-[#1F2937] leading-[1.85] first-letter:text-3xl first-letter:font-bold first-letter:text-[#1F6352] first-letter:mr-1 first-letter:float-left first-letter:leading-none">
                  {pageText}
                </p>

                {/* Kotak Hikmah di Halaman Terakhir */}
                {isLastPage && (
                  <div className="rounded-xl bg-[#E6F2EC] border border-[#1F6352]/20 p-4 space-y-2 mt-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1F6352]">
                      Hikmah &amp; Keteladanan
                    </h3>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-[#1C2B25] leading-relaxed list-disc pl-4">
                      {activeNabi.hikmah.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="text-[11px] text-[#8B8273] flex items-center justify-between pt-3 border-t border-[#EAE2CF]">
                <span>{activeNabi.nama}</span>
                <span className="tabular-nums">
                  {String(safePage + 1).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Navigasi Halaman Buku */}
          <div className="bg-[#F4EFE6] border-t border-[#E2D8C3] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => goPage(Math.max(0, safePage - 1))}
              className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Halaman Sebelumnya
            </button>

            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1.5">
                {activeNabi.halamanCerita.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => goPage(idx)}
                    aria-label={`Halaman ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === safePage
                        ? 'w-6 bg-[#1F6352]'
                        : 'w-2 bg-[#CFC4AE] hover:bg-[#1F6352]/50'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-bold text-[#56655D] tabular-nums">
                Bab {safePage + 1} / {totalPages}
              </span>
            </div>

            {!isLastPage ? (
              <button
                type="button"
                onClick={() => goPage(Math.min(totalPages - 1, safePage + 1))}
                className="btn-3d-green px-3.5 py-2 text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                Halaman Berikutnya <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishAndNext}
                className="btn-3d-green px-3.5 py-2 text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                {nextNabi ? 'Selesai & Lanjut Nabi Berikutnya' : 'Selesai & Kembali ke Rak Buku'}
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------------- TINGKAT 1: RAK BUKU 25 NABI & RASUL ----------------
  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1F6352] hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
      </button>

      {/* Banner Hijau Zamrud */}
      <section className="bg-gradient-to-r from-[#1F6352] to-[#267561] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Pustaka Kisah 25 Nabi &amp; Rasul
          </h1>
          <p className="text-xs sm:text-sm text-white/85 max-w-2xl">
            Telusuri perjalanan dakwah, mukjizat, dan keteladanan para utusan Allah dalam tampilan buku interaktif.
          </p>
        </div>

        <span className="px-4 py-2 rounded-full bg-white/15 border border-white/25 text-xs font-extrabold text-[#FDE68A] whitespace-nowrap shrink-0 self-start md:self-center tabular-nums">
          {readIds.length}/25 Buku Selesai
        </span>
      </section>

      {/* Toolbar Pencarian & Filter */}
      <div className="my-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#56655D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama nabi, kaum, atau mukjizat (misal: Ibrahim, Musa, Bahtera)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FCF9F2] border-2 border-[#E2D8C3] text-sm text-[#1C2B25] placeholder:text-[#8A948E] focus:outline-none focus:border-[#1F6352]"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-4 py-2.5 text-xs font-extrabold cursor-pointer whitespace-nowrap ${
              filterMode === 'all' ? 'btn-3d-green' : 'btn-3d-cream'
            }`}
          >
            Semua Nabi (25)
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('ulul-azmi')}
            className={`px-4 py-2.5 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              filterMode === 'ulul-azmi' ? 'btn-3d-gold' : 'btn-3d-cream'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-current" /> Ulul Azmi (5)
          </button>
        </div>
      </div>

      {/* Grid Sampul Buku 3D */}
      {filteredList.length === 0 ? (
        <div className="rounded-2xl bg-[#FCF9F2] border border-dashed border-[#D6CCB3] p-10 text-center text-sm text-[#56655D]">
          Tidak ditemukan kisah nabi dengan kata kunci &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="story-book-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {filteredList.map((nabi) => {
            const isRead = readIds.includes(nabi.id);
            return (
              <button
                key={nabi.id}
                type="button"
                onClick={() => openBook(nabi)}
                className="bg-[#FCF9F2] border-2 border-[#DFD5C0] border-l-[6px] border-l-[#1F6352] border-b-4 rounded-r-2xl rounded-l-md p-3.5 shadow-sm hover:-translate-y-1 hover:border-[#1F6352] transition-all cursor-pointer flex flex-col justify-between text-left"
              >
                <div>
                  {/* Baris Atas */}
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-extrabold text-[#6E675C] tabular-nums">
                      #{String(nabi.id).padStart(2, '0')}
                    </span>

                    {isRead ? (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#E3EFEA] border border-[#1F6352]/30 text-[#1F6352] text-[8.5px] font-extrabold inline-flex items-center gap-0.5 whitespace-nowrap">
                        <Check className="w-2.5 h-2.5" /> Dibaca
                      </span>
                    ) : nabi.ululAzmi ? (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#FEF3C7] border border-[#E5CA6A] text-[#92400E] text-[8.5px] font-extrabold whitespace-nowrap">
                        ULUL AZMI
                      </span>
                    ) : null}
                  </div>

                  {/* Bingkai Kaligrafi Arab */}
                  <div className="bg-[#F4EFE6] border border-[#E6DEC8] rounded-xl py-4 px-2 my-2.5 text-center">
                    <div className="text-lg font-arabic font-bold text-[#1F6352] leading-snug">
                      {nabi.namaArab}
                    </div>
                  </div>
                </div>

                {/* Bawah */}
                <div className="space-y-0.5">
                  <div className="text-xs font-extrabold text-[#1F2937] leading-snug">
                    {nabi.nama}
                  </div>
                  <div className="text-[10px] text-gray-500 line-clamp-1">
                    {nabi.wilayahDakwah}
                  </div>
                  <div className="pt-1.5 text-[10.5px] font-extrabold text-[#1F6352] inline-flex items-center gap-0.5">
                    Buka Buku <ChevronRight className="w-3 h-3" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
