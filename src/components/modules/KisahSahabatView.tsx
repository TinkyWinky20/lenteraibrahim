import { useUiText } from '../../services/UiLanguageContext';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Search,
  Square,
  Star,
  Users,
  Volume2,
} from 'lucide-react';
import {
  KISAH_20_SAHABAT,
  SAHABAT_CATEGORY_META,
  type KisahSahabatItem,
  type SahabatCategory,
} from '../../data/kisahSahabatData';

interface KisahSahabatViewProps {
  onToast: (msg: string) => void;
  onBack: () => void;
}

const READ_STORAGE_KEY = 'lentera_kisah_sahabat_read_v1';

const CATEGORY_MAP = new Map(SAHABAT_CATEGORY_META.map((c) => [c.id, c]));

export const KisahSahabatView: React.FC<KisahSahabatViewProps> = ({ onToast, onBack }) => {
  const uiText = useUiText();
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
  const [activeCategory, setActiveCategory] = useState<'Semua' | SahabatCategory>('Semua');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [pageIdx, setPageIdx] = useState(0);

  // Speech synthesis states
  const [isSpeakingStory, setIsSpeakingStory] = useState(false);
  const [isSpeakingHadits, setIsSpeakingHadits] = useState(false);
  const [copiedHadits, setCopiedHadits] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(readIds));
    } catch {
      // ignore
    }
  }, [readIds]);

  const stopAllSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingStory(false);
    setIsSpeakingHadits(false);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const activeSahabat: KisahSahabatItem | null = useMemo(
    () => (selectedId ? KISAH_20_SAHABAT.find((s) => s.id === selectedId) ?? null : null),
    [selectedId]
  );

  const openBook = (item: KisahSahabatItem) => {
    stopAllSpeech();
    setCopiedHadits(false);
    setSelectedId(item.id);
    setPageIdx(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeBook = () => {
    stopAllSpeech();
    setCopiedHadits(false);
    setSelectedId(null);
    setPageIdx(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleRead = (id: number, forceDone = false) => {
    setReadIds((prev) => {
      if (forceDone) {
        if (prev.includes(id)) return prev;
        onToast('Biografi ditandai selesai dibaca');
        return [...prev, id];
      }
      if (prev.includes(id)) {
        onToast('Tanda selesai dibatalkan');
        return prev.filter((x) => x !== id);
      }
      onToast('Biografi ditandai selesai dibaca');
      return [...prev, id];
    });
  };

  const handleToggleStorySpeech = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onToast('Perangkat ini belum dapat membacakan kisah.');
      return;
    }
    if (isSpeakingStory) {
      stopAllSpeech();
      return;
    }
    try {
      stopAllSpeech();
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
      onToast('Gagal membacakan kisah.');
    }
  };

  const handleToggleHaditsAudio = (arabicText: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onToast('Bacaan suara Arab belum tersedia di perangkat ini.');
      return;
    }
    if (isSpeakingHadits) {
      stopAllSpeech();
      return;
    }
    try {
      stopAllSpeech();
      const utter = new SpeechSynthesisUtterance(arabicText);
      utter.lang = 'ar-SA';
      utter.rate = 0.85;
      const voices = window.speechSynthesis.getVoices();
      const arVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
      if (arVoice) utter.voice = arVoice;
      utter.onend = () => setIsSpeakingHadits(false);
      utter.onerror = () => setIsSpeakingHadits(false);
      setIsSpeakingHadits(true);
      window.speechSynthesis.speak(utter);
    } catch {
      setIsSpeakingHadits(false);
      onToast('Gagal memutar bacaan hadits.');
    }
  };

  const handleCopyHadits = async (item: KisahSahabatItem) => {
    const { arab, latin, arti, perawi } = item.haditsTerkait;
    const text = `${arab}\n${latin}\n"${arti}"\n(${perawi} — terkait ${item.nama})`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopiedHadits(true);
    onToast('Hadits / riwayat berhasil disalin');
    window.setTimeout(() => setCopiedHadits(false), 1800);
  };

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KISAH_20_SAHABAT.filter((s) => {
      if (activeCategory !== 'Semua' && s.kategori !== activeCategory) return false;
      if (!q) return true;
      return (
        s.nama.toLowerCase().includes(q) ||
        s.gelar.toLowerCase().includes(q) ||
        s.kategori.toLowerCase().includes(q) ||
        s.asalKabilah.toLowerCase().includes(q) ||
        s.keistimewaan.some((k) => k.toLowerCase().includes(q)) ||
        s.halamanCerita.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, activeCategory]);

  // ---------------- TINGKAT 2: BUKU TERBUKA 2 HALAMAN ----------------
  if (activeSahabat) {
    const totalPages = activeSahabat.halamanCerita.length;
    const safePage = Math.min(pageIdx, totalPages - 1);
    const isLastPage = safePage === totalPages - 1;
    const isRead = readIds.includes(activeSahabat.id);
    const nextSahabat = KISAH_20_SAHABAT.find((s) => s.id === activeSahabat.id + 1) ?? null;
    const catMeta = CATEGORY_MAP.get(activeSahabat.kategori);
    const pageText = activeSahabat.halamanCerita[safePage] ?? '';
    const speechText = isLastPage
      ? `${pageText} Pelajaran dan keteladanan: ${activeSahabat.hikmah.join('. ')}`
      : pageText;

    const goPage = (next: number) => {
      stopAllSpeech();
      setPageIdx(next);
    };

    const handleFinishAndNext = () => {
      toggleRead(activeSahabat.id, true);
      if (nextSahabat) {
        openBook(nextSahabat);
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
            <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Daftar Sahabat")}</button>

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
                  <Volume2 className="w-3.5 h-3.5" /> Bacakan Kisah
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleRead(activeSahabat.id)}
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
            {/* HALAMAN KIRI: Profil, Keistimewaan & Hadits Terkait */}
            <div className="p-5 sm:p-6 lg:border-r lg:border-[#E2D8C3] lg:shadow-[inset_-12px_0_20px_-15px_rgba(0,0,0,0.08)]">
              <div className="border border-[#E6DEC8] rounded-2xl p-5 bg-[#F8F3E8]/60 h-full flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="px-3 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase border"
                      style={{
                        backgroundColor: catMeta?.bg ?? '#FEF3C7',
                        borderColor: catMeta?.border ?? '#E5CA6A',
                        color: catMeta?.text ?? '#92400E',
                      }}
                    >
                      {activeSahabat.kategori}
                    </span>
                    <span className="text-[11px] font-extrabold text-[#6E675C] tabular-nums">
                      BIOGRAFI #{String(activeSahabat.id).padStart(2, '0')}
                    </span>
                  </div>

                  {/* Kaligrafi Arab */}
                  <div className="text-center py-2.5 px-3 rounded-xl bg-[#FCF9F2] border border-[#E6DEC8]">
                    <div className="text-2xl sm:text-3xl font-arabic font-bold text-[#1F6352] leading-[1.9]">
                      {activeSahabat.namaArab}
                    </div>
                  </div>

                  <div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[#1C2B25] leading-snug">
                      {activeSahabat.nama}
                    </h1>
                    <p className="mt-1 text-xs font-bold text-[#B45309] leading-snug">
                      {activeSahabat.gelar}
                    </p>
                    <div className="mt-2 flex items-start gap-1.5 text-xs text-[#4B5B53]">
                      <Users className="w-3.5 h-3.5 text-[#1F6352] shrink-0 mt-0.5" />
                      <span>{activeSahabat.asalKabilah}</span>
                    </div>
                  </div>

                  {/* Keistimewaan & Jasa Utama */}
                  <div className="space-y-2 pt-1">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
                      Keistimewaan &amp; Jasa Utama
                    </h2>
                    <ul className="space-y-1.5">
                      {activeSahabat.keistimewaan.map((k, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-[#2D3B35] leading-relaxed"
                        >
                          <Star className="w-3.5 h-3.5 text-[#D97706] fill-[#F59E0B] shrink-0 mt-0.5" />
                          <span>{k}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Hadits / Riwayat Terkait */}
                <div className="rounded-xl bg-[#FCF9F2] border border-[#DFD5C0] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-[#1F6352]">{uiText("Hadits / Riwayat Terkait:")}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleHaditsAudio(activeSahabat.haditsTerkait.arab)}
                        className={`px-2.5 py-1 text-[10.5px] inline-flex items-center gap-1 cursor-pointer ${
                          isSpeakingHadits ? 'btn-3d-gold' : 'btn-3d-cream'
                        }`}
                      >
                        {isSpeakingHadits ? (
                          <>
                            <Square className="w-3 h-3 fill-current" /> Jeda
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3 h-3" />{uiText(" Dengarkan")}</>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyHadits(activeSahabat)}
                        aria-label={uiText("Salin hadits")}
                        className="btn-3d-cream px-2 py-1 text-[10.5px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedHadits ? (
                          <Check className="w-3 h-3 text-[#1F6352]" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        Salin
                      </button>
                    </div>
                  </div>

                  <p className="font-arabic text-right text-xl sm:text-2xl text-[#1C2B25] leading-[2.1]">
                    {activeSahabat.haditsTerkait.arab}
                  </p>
                  <p className="text-[11.5px] font-semibold text-[#92400E] leading-relaxed">
                    {activeSahabat.haditsTerkait.latin}
                  </p>
                  <p className="text-xs italic text-[#4B5B53] leading-relaxed">
                    &ldquo;{activeSahabat.haditsTerkait.arti}&rdquo;
                  </p>
                  <div className="text-[11px] font-extrabold text-[#1F6352] pt-0.5">
                    — {activeSahabat.haditsTerkait.perawi}
                  </div>
                </div>
              </div>
            </div>

            {/* HALAMAN KANAN: Narasi Biografi & Pelajaran */}
            <div className="p-5 sm:p-7 flex flex-col justify-between gap-5 min-h-[380px]">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-[#EAE2CF] pb-3">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1F6352]">
                    <BookOpen className="w-4 h-4" />
                    Lembar Biografi
                  </div>
                  <span className="text-xs font-bold text-[#6E675C] tabular-nums">
                    Halaman {safePage + 1} dari {totalPages}
                  </span>
                </div>

                <p className="text-sm sm:text-[15px] text-[#1F2937] leading-[1.85] first-letter:text-3xl first-letter:font-bold first-letter:text-[#D97706] first-letter:mr-1.5 first-letter:float-left first-letter:leading-none">
                  {pageText}
                </p>

                {/* Kotak Pelajaran & Keteladanan di Halaman Terakhir */}
                {isLastPage && (
                  <div className="bg-[#E6F2EC] border border-[#1F6352]/20 rounded-xl p-4 space-y-2 mt-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1F6352]">{uiText("Pelajaran & Keteladanan:")}</h3>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-[#1C2B25] leading-relaxed list-disc pl-4">
                      {activeSahabat.hikmah.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="text-[11px] text-[#8B8273] flex items-center justify-between pt-3 border-t border-[#EAE2CF]">
                <span className="truncate pr-2">{activeSahabat.nama}</span>
                <span className="tabular-nums shrink-0">
                  {String(safePage + 1).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Navigasi Halaman */}
          <div className="bg-[#F4EFE6] border-t border-[#E2D8C3] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => goPage(Math.max(0, safePage - 1))}
              className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <ChevronLeft className="w-4 h-4" />{uiText(" Halaman Sebelumnya")}</button>

            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1.5">
                {activeSahabat.halamanCerita.map((_, idx) => (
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
              >{uiText("Halaman Berikutnya ")}<ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishAndNext}
                className="btn-3d-green px-3.5 py-2 text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                {uiText(nextSahabat
                  ? 'Selesai & Lanjut Sahabat Berikutnya'
                  : 'Selesai & Kembali ke Daftar')}
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------------- TINGKAT 1: PUSTAKA BIOGRAFI 20 SAHABAT ----------------
  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1F6352] hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Beranda")}</button>

      {/* Banner Hijau Zamrud */}
      <section className="bg-gradient-to-r from-[#1F6352] to-[#267561] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Kisah Sahabat &amp; Sahabiyah Nabi
          </h1>
          <p className="text-xs sm:text-sm text-white/85 max-w-2xl">
            Kenali biografi, pengorbanan, dan keistimewaan generasi terbaik umat Islam dalam buku interaktif.
          </p>
        </div>

        <span className="px-4 py-2 rounded-full bg-white/15 border border-white/25 text-xs font-extrabold text-[#FDE68A] whitespace-nowrap shrink-0 self-start md:self-center tabular-nums">
          {readIds.length}/20 Biografi Selesai
        </span>
      </section>

      {/* Toolbar Pencarian & Filter Kategori */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#56655D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={uiText("Cari nama sahabat, gelar, kabilah, atau kisah (misal: Abu Bakar, Khadijah, Khalid)...")}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FCF9F2] border-2 border-[#E2D8C3] text-sm text-[#1C2B25] placeholder:text-[#8A948E] focus:outline-none focus:border-[#1F6352]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory('Semua')}
            className={`px-3.5 py-2 text-xs font-extrabold cursor-pointer whitespace-nowrap ${
              activeCategory === 'Semua' ? 'btn-3d-green' : 'btn-3d-cream'
            }`}
          >
            Semua (20)
          </button>
          {SAHABAT_CATEGORY_META.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-2 text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                  isActive ? 'btn-3d-gold' : 'btn-3d-cream'
                }`}
              >
                {uiText(cat.label)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid Hardcover 4 Kolom Desktop */}
      {filteredList.length === 0 ? (
        <div className="rounded-2xl bg-[#FCF9F2] border border-dashed border-[#D6CCB3] p-10 text-center text-sm text-[#56655D]">{uiText("Tidak ditemukan biografi sahabat dengan kata kunci “")}{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="story-book-grid companion-book-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredList.map((item) => {
            const isRead = readIds.includes(item.id);
            const catMeta = CATEGORY_MAP.get(item.kategori);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openBook(item)}
                className="bg-[#FCF9F2] border-2 border-[#DFD5C0] border-l-[6px] border-l-[#D97706] border-b-4 rounded-r-2xl rounded-l-md p-4 shadow-sm hover:-translate-y-1 hover:border-[#D97706] transition-all cursor-pointer flex flex-col justify-between text-left"
              >
                <div>
                  {/* Baris Atas: Badge Kategori & Status Dibaca */}
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className="px-2 py-0.5 rounded-full text-[9.5px] font-extrabold border truncate max-w-[70%]"
                      style={{
                        backgroundColor: catMeta?.bg ?? '#FEF3C7',
                        borderColor: catMeta?.border ?? '#E5CA6A',
                        color: catMeta?.text ?? '#92400E',
                      }}
                    >
                      {item.kategori}
                    </span>

                    {isRead && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#E3EFEA] border border-[#1F6352]/30 text-[#1F6352] text-[9px] font-extrabold inline-flex items-center gap-0.5 whitespace-nowrap shrink-0">
                        <Check className="w-2.5 h-2.5" /> Dibaca
                      </span>
                    )}
                  </div>

                  {/* Bingkai Kaligrafi Arab */}
                  <div className="bg-[#F4EFE6] border border-[#E6DEC8] rounded-xl py-4 px-2 my-3 text-center">
                    <div className="text-xl font-arabic font-bold text-[#1F6352] leading-snug">
                      {item.namaArab}
                    </div>
                  </div>
                </div>

                {/* Bawah */}
                <div className="space-y-1">
                  <div className="text-sm font-extrabold text-[#1F2937] leading-snug">
                    {item.nama}
                  </div>
                  <div className="text-[11px] font-semibold text-[#B45309] line-clamp-2 leading-snug">
                    {item.gelar}
                  </div>
                  <div className="pt-2 text-[11px] font-extrabold text-[#1F6352] inline-flex items-center gap-0.5">
                    Baca Biografi <ChevronRight className="w-3.5 h-3.5" />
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
