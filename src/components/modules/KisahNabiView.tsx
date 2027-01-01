import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, BookOpen, Check, ChevronLeft, ChevronRight, MapPin, Pause,
  Play, Search, Square, Star, Users, Volume2, X, Bookmark,
} from 'lucide-react';
import { createPortal } from 'react-dom';
import { KISAH_25_NABI, type KisahNabiItem } from '../../data/kisahNabiData';
import './kisah-nabi.css';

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
const POSITION_KEY = 'lentera_kisah_nabi_position_v1';
const DALIL_CACHE_PREFIX = 'lentera_nabi_dalil_v1_';
type Filter = 'all' | 'ulul-azmi' | 'unread' | 'read';
type Position = Record<number, number>;

const themes = [
  'Awal kehidupan manusia', 'Kejujuran dan ilmu', 'Iman di tengah ujian',
  'Seruan kepada kaum ‘Ad', 'Peringatan bagi kaum Tsamud', 'Keteguhan dalam tauhid',
  'Menjaga kemuliaan akhlak', 'Bakti dan pengorbanan', 'Kabar gembira bagi keluarga',
  'Kesabaran seorang ayah', 'Ketulusan dan pemaafan', 'Bersabar dalam kesulitan',
  'Kejujuran dalam berdagang', 'Dakwah dan pembebasan', 'Saudara dalam dakwah',
  'Amanah dan keteguhan', 'Keadilan dan kebijaksanaan', 'Syukur atas nikmat',
  'Menyeru kepada tauhid', 'Meneruskan amanah dakwah', 'Kembali kepada Allah',
  'Harapan dalam doa', 'Hikmah sejak usia muda', 'Tanda-tanda kebesaran Allah',
  'Rahmat bagi semesta alam',
];
const artPath = (id: number) => `/kisah-nabi/buku-${String(id).padStart(2, '0')}.webp`;
const chapterArt: Record<string, number> = { '6:1': 26, '6:2': 27, '14:0': 28, '25:0': 29, '11:2': 30 };
const chapterArtLabel: Record<string, string> = {
  '6:1': 'Ilustrasi peristiwa api', '6:2': 'Ilustrasi pembangunan Ka’bah',
  '14:0': 'Ilustrasi peti di Sungai Nil', '25:0': 'Ilustrasi Gua Hira',
  '11:2': 'Ilustrasi lumbung pangan Mesir',
};
const readState = <T,>(key: string, fallback: T): T => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
};
const saveState = (key: string, value: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be unavailable */ }
};
const safeSavedPage = (nabi: KisahNabiItem, positions: Position) => {
  const p = positions[nabi.id];
  return Number.isInteger(p) && p >= 0 && p < nabi.halamanCerita.length ? p : -1;
};

export const KisahNabiView: React.FC<KisahNabiViewProps> = ({ onToast, onBack }) => {
  const [readIds, setReadIds] = useState<number[]>(() => {
    const value = readState<unknown>(READ_STORAGE_KEY, []);
    return Array.isArray(value) ? [...new Set(value.filter((id): id is number => Number.isInteger(id) && id >= 1 && id <= 25))] : [];
  });
  const [positions, setPositions] = useState<Position>(() => {
    const value = readState<unknown>(POSITION_KEY, {});
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Position : {};
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [pageIdx, setPageIdx] = useState(-1);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [dalilData, setDalilData] = useState<DalilPayload | null>(null);
  const [dalilLoading, setDalilLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [murottalPlaying, setMurottalPlaying] = useState(false);
  const [isSpeakingStory, setIsSpeakingStory] = useState(false);
  const [readerNotice, setReaderNotice] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const readerScroll = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{x: number; y: number} | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const isOpen = selectedId !== null;
  const activeNabi = useMemo(() => KISAH_25_NABI.find(n => n.id === selectedId) ?? null, [selectedId]);

  useEffect(() => saveState(READ_STORAGE_KEY, readIds), [readIds]);
  useEffect(() => saveState(POSITION_KEY, positions), [positions]);
  useEffect(() => {
    if (!readerNotice) return;
    const timeout = window.setTimeout(() => setReaderNotice(''), 3500);
    return () => window.clearTimeout(timeout);
  }, [readerNotice]);

  useEffect(() => {
    if (!isOpen || !dialogRef.current) return;
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      openerRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  useEffect(() => {
    readerScroll.current?.scrollTo({ top: 0, behavior: 'instant' });
  }, [selectedId, pageIdx]);

  const announce = (message: string) => {
    setReaderNotice(message);
    if (!isOpen) onToast(message);
  };

  const stopAllAudio = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsSpeakingStory(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setMurottalPlaying(false);
  };
  useEffect(() => () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    audioRef.current?.pause();
  }, []);

  // Keep the app's original Quran evidence, local fallback and cached audio URL.
  useEffect(() => {
    if (!activeNabi) return;
    let cancelled = false;
    const { surahNomor, ayatNomor, fallbackArabic, fallbackTranslation } = activeNabi.dalilQuran;
    const cacheKey = `${DALIL_CACHE_PREFIX}${surahNomor}_${ayatNomor}`;
    setDalilData({ arabic: fallbackArabic, translation: fallbackTranslation, audioUrl: null });
    setDalilLoading(false);
    const cached = readState<DalilPayload | null>(cacheKey, null);
    if (cached?.arabic && cached?.audioUrl) {
      setDalilData(cached);
      return;
    }
    setDalilLoading(true);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    fetch(`https://api.alquran.cloud/v1/ayah/${surahNomor}:${ayatNomor}/editions/quran-uthmani,id.indonesian,ar.alafasy`, { signal: controller.signal })
      .then(res => res.ok ? res.json() : null)
      .then(json => {
        if (cancelled || !Array.isArray(json?.data)) return;
        const arr = json.data as Array<{ text?: string; audio?: string }>;
        const payload: DalilPayload = {
          arabic: arr[0]?.text?.trim() || fallbackArabic,
          translation: arr[1]?.text?.trim() || fallbackTranslation,
          audioUrl: arr[2]?.audio || null,
        };
        setDalilData(payload);
        saveState(cacheKey, payload);
      })
      .catch(() => { /* Local Quran fallback remains visible. */ })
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
    if (!isOpen) openerRef.current = document.activeElement as HTMLElement;
    stopAllAudio();
    setReaderNotice('');
    setDirection('forward');
    setShowDetails(false);
    setSelectedId(nabi.id);
    setPageIdx(safeSavedPage(nabi, positions));
  };

  const closeBook = () => {
    stopAllAudio();
    setReaderNotice('');
    setShowDetails(false);
    setSelectedId(null);
    setPageIdx(-1);
  };

  const toggleRead = (id: number, forceDone = false) => {
    const wasRead = readIds.includes(id);
    if (forceDone && wasRead) return;
    setReadIds(prev => wasRead ? prev.filter(x => x !== id) : [...prev.filter(x => x !== id), id]);
    announce(wasRead ? 'Tanda selesai dibatalkan' : 'Kisah ditandai selesai dibaca');
  };

  const handleToggleStorySpeech = (text: string) => {
    if (!('speechSynthesis' in window)) {
      announce('Perangkat ini belum dapat membacakan cerita.');
      return;
    }
    if (isSpeakingStory) {
      window.speechSynthesis.cancel();
      setIsSpeakingStory(false);
      return;
    }
    audioRef.current?.pause();
    setMurottalPlaying(false);
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'id-ID';
      utter.rate = 0.96;
      const voice = window.speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith('id'));
      if (voice) utter.voice = voice;
      utter.onend = () => setIsSpeakingStory(false);
      utter.onerror = () => setIsSpeakingStory(false);
      setIsSpeakingStory(true);
      window.speechSynthesis.speak(utter);
    } catch {
      setIsSpeakingStory(false);
      announce('Gagal membacakan cerita.');
    }
  };

  const handleToggleMurottal = () => {
    if (!dalilData?.audioUrl) {
      announce('Murottal memerlukan koneksi internet.');
      return;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsSpeakingStory(false);
    if (murottalPlaying && audioRef.current) {
      audioRef.current.pause();
      setMurottalPlaying(false);
      return;
    }
    try {
      if (!audioRef.current) audioRef.current = new Audio(dalilData.audioUrl);
      else if (audioRef.current.src !== dalilData.audioUrl) audioRef.current.src = dalilData.audioUrl;
      audioRef.current.onended = () => setMurottalPlaying(false);
      audioRef.current.onerror = () => {
        setMurottalPlaying(false);
        announce('Gagal memutar murottal ayat.');
      };
      setMurottalPlaying(true);
      audioRef.current.play().catch(() => {
        setMurottalPlaying(false);
        announce('Audio tidak dapat diputar.');
      });
    } catch {
      setMurottalPlaying(false);
      announce('Audio tidak dapat diputar.');
    }
  };

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KISAH_25_NABI.filter(n => {
      if (filterMode === 'ulul-azmi' && !n.ululAzmi) return false;
      if (filterMode === 'read' && !readIds.includes(n.id)) return false;
      if (filterMode === 'unread' && readIds.includes(n.id)) return false;
      return !q || [n.nama, n.namaArab, n.kaum, n.wilayahDakwah, ...n.mukjizat, ...n.halamanCerita, themes[n.id - 1]].some(s => s.toLowerCase().includes(q));
    });
  }, [searchQuery, filterMode, readIds]);

  const totalPages = activeNabi?.halamanCerita.length ?? 0;
  const safePage = Math.min(pageIdx, totalPages - 1);
  const isCover = safePage < 0;
  const isLastPage = !isCover && safePage === totalPages - 1;
  const isRead = !!activeNabi && readIds.includes(activeNabi.id);
  const nextNabi = activeNabi ? KISAH_25_NABI.find(n => n.id === activeNabi.id + 1) : undefined;
  const pageText = activeNabi?.halamanCerita[safePage] ?? '';
  const speechText = activeNabi ? (isCover
    ? `${activeNabi.nama}. ${activeNabi.mukjizat.join('. ')}`
    : isLastPage ? `${pageText} Hikmah dan keteladanan: ${activeNabi.hikmah.join('. ')}` : pageText) : '';
  const artKey = activeNabi ? `${activeNabi.id}:${safePage}` : '';
  const chapterId = chapterArt[artKey];
  const goPage = (next: number) => {
    if (!activeNabi || next < -1 || next >= totalPages || next === safePage) return;
    stopAllAudio();
    setDirection(next > safePage ? 'forward' : 'backward');
    setPageIdx(next);
    setShowDetails(false);
    if (next >= 0) setPositions(prev => ({ ...prev, [activeNabi.id]: next }));
  };

  const finishAndNext = () => {
    if (!activeNabi) return;
    toggleRead(activeNabi.id, true);
    if (nextNabi) openBook(nextNabi);
    else closeBook();
  };

  const renderDetails = (nabi: KisahNabiItem) => (
    <div className="nabi-details">
      <div className="nabi-facts">
        <p><MapPin size={16} aria-hidden="true"/><span><strong>Wilayah:</strong> {nabi.wilayahDakwah}</span></p>
        <p><Users size={16} aria-hidden="true"/><span><strong>Kaum:</strong> {nabi.kaum}</span></p>
      </div>
      <h3>Mukjizat &amp; Keistimewaan</h3>
      <ul className="nabi-list">{nabi.mukjizat.map((m, idx) => <li key={idx}>{m}</li>)}</ul>
      <section className="nabi-dalil" aria-label="Dalil Al-Qur'an">
        <div className="nabi-dalil-top">
          <strong>{nabi.dalilQuran.label}</strong>
          <button type="button" className="nabi-pill" onClick={handleToggleMurottal} disabled={dalilLoading && !dalilData?.audioUrl}>
            {murottalPlaying ? <Pause size={15}/> : <Play size={15}/>} {murottalPlaying ? 'Jeda Ayat' : 'Murottal'}
          </button>
        </div>
        <p lang="ar" dir="rtl" className="font-arabic nabi-ayah">{dalilData?.arabic || nabi.dalilQuran.fallbackArabic}</p>
        <p className="nabi-translation">{dalilData?.translation || nabi.dalilQuran.fallbackTranslation}</p>
      </section>
    </div>
  );

  return (
    <div className="nabi-library">
      <button type="button" onClick={onBack} className="nabi-back"><ArrowLeft size={16}/> Kembali ke Beranda</button>
      <header className="nabi-library-header">
        <div className="nabi-library-heading"><BookOpen size={29} strokeWidth={1.7}/><div><h1>Kisah 25 Nabi &amp; Rasul</h1><p>Perjalanan iman dan keteladanan</p></div></div>
        <div className="nabi-library-progress">
          <span><strong>{readIds.length}</strong> dari 25 buku selesai</span>
          <div className="nabi-progress-track" role="progressbar" aria-label="Buku selesai dibaca" aria-valuenow={readIds.length} aria-valuemin={0} aria-valuemax={25}><i style={{ width: `${readIds.length / 25 * 100}%` }}/></div>
        </div>
      </header>

      <div className="nabi-toolbar">
        <label className="nabi-search"><Search size={19} aria-hidden="true"/><input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Cari nama nabi atau kisah…" aria-label="Cari kisah nabi"/>{searchQuery && <button type="button" onClick={() => setSearchQuery('')} aria-label="Hapus pencarian"><X size={18}/></button>}</label>
        <div className="nabi-filters" aria-label="Filter buku">
          {([
            ['all', 'Semua'], ['ulul-azmi', 'Ulul Azmi'], ['unread', 'Belum selesai'], ['read', 'Selesai'],
          ] as [Filter, string][]).map(([value, title]) => (
            <button type="button" key={value} aria-pressed={filterMode === value} onClick={() => setFilterMode(value)}>{title}</button>
          ))}
        </div>
      </div>

      {filteredList.length ? (
        <div className="nabi-shelf">
          {filteredList.map(nabi => {
            const done = readIds.includes(nabi.id);
            const pos = safeSavedPage(nabi, positions);
            return (
              <button key={nabi.id} type="button" className="nabi-cover" onClick={() => openBook(nabi)} aria-label={`${nabi.nama}, ${done ? 'selesai dibaca' : pos >= 0 ? `lanjut halaman ${pos + 1}` : 'buka buku'}`}>
                <div className="nabi-cover-art"><img src={artPath(nabi.id)} alt="" loading={nabi.id <= 4 ? 'eager' : 'lazy'} decoding="async"/><span className="nabi-book-no">{String(nabi.id).padStart(2, '0')}</span>{done ? <span className="nabi-book-mark" title="Selesai"><Check size={15}/></span> : nabi.ululAzmi ? <span className="nabi-book-mark nabi-gold" title="Ulul Azmi"><Star size={14} fill="currentColor"/></span> : null}</div>
                <div className="nabi-cover-label">
                  <span lang="ar" dir="rtl" className="font-arabic nabi-cover-arabic">{nabi.namaArab}</span>
                  <h2>{nabi.nama}</h2>
                  <p>{themes[nabi.id - 1]}</p>
                  <span className="nabi-cover-action">{done ? 'Baca lagi' : pos >= 0 ? <><Bookmark size={13}/> Lanjut halaman {pos + 1}</> : 'Buka buku'}<ChevronRight size={15}/></span>
                </div>
              </button>
            );
          })}
        </div>
      ) : <div className="nabi-empty"><BookOpen size={28}/><p>{searchQuery ? 'Tidak ada kisah yang sesuai dengan pencarian.' : 'Belum ada buku dalam daftar ini.'}</p><button type="button" className="nabi-pill" onClick={() => { setSearchQuery(''); setFilterMode('all'); }}>Lihat semua buku</button></div>}

      {activeNabi && createPortal(
        <dialog ref={dialogRef} className="nabi-reader" aria-labelledby="nabi-reader-title" onCancel={e => { e.preventDefault(); closeBook(); }} onKeyDown={e => {
          if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
          if (e.key === 'ArrowLeft') { e.preventDefault(); goPage(safePage - 1); }
          if (e.key === 'ArrowRight') { e.preventDefault(); goPage(safePage + 1); }
        }}>
          <header className="nabi-reader-bar">
            <button type="button" className="nabi-reader-btn nabi-reader-back" aria-label="Kembali ke rak buku" onClick={closeBook}><ArrowLeft size={18}/><span>Rak buku</span></button>
            <div className="nabi-reader-title"><h2 id="nabi-reader-title">{activeNabi.nama}</h2><span>{isCover ? 'Sampul & pengantar' : `Halaman ${safePage + 1} dari ${totalPages}`}</span></div>
            <div className="nabi-reader-actions">
              <button type="button" className="nabi-reader-btn" onClick={() => handleToggleStorySpeech(speechText)} aria-label={isSpeakingStory ? 'Hentikan cerita' : 'Bacakan cerita'} aria-pressed={isSpeakingStory}>{isSpeakingStory ? <Square size={18}/> : <Volume2 size={18}/>}<span>{isSpeakingStory ? 'Hentikan' : 'Bacakan'}</span></button>
              <button type="button" aria-label={isRead ? 'Batalkan tanda selesai' : 'Tandai selesai'} aria-pressed={isRead} className={`nabi-reader-btn ${isRead ? 'nabi-done' : ''}`} onClick={() => toggleRead(activeNabi.id)}><Check size={18}/><span>{isRead ? 'Selesai' : 'Tandai'}</span></button>
              <button type="button" className="nabi-reader-btn nabi-close" aria-label="Tutup buku" onClick={closeBook}><X size={21}/></button>
            </div>
          </header>
          {readerNotice && <div className="nabi-notice" role="status">{readerNotice}</div>}
          <div ref={readerScroll} className="nabi-reader-scroll" onTouchStart={e => {
            if (e.touches.length === 1) touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            else touchStart.current = null;
          }} onTouchEnd={e => {
            const start = touchStart.current; touchStart.current = null;
            if (!start || e.changedTouches.length !== 1 || (e.target as Element).closest('button, input, a')) return;
            const dx = e.changedTouches[0].clientX - start.x, dy = e.changedTouches[0].clientY - start.y;
            if (Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(dy) * 1.8) goPage(safePage + (dx < 0 ? 1 : -1));
          }} onTouchCancel={() => { touchStart.current = null; }}>
            <div key={`${activeNabi.id}-${safePage}`} className={`nabi-spread nabi-flip-${direction}`}>
              <figure className="nabi-spread-art">
                <img src={artPath(chapterId ?? activeNabi.id)} alt={chapterArtLabel[artKey] ?? `Ilustrasi tema kisah ${activeNabi.nama}`} decoding="async"/>
                <figcaption><span>{chapterArtLabel[artKey] ?? (isCover ? 'Sampul buku' : 'Ilustrasi tema kisah')}</span><strong lang="ar" dir="rtl" className="font-arabic">{activeNabi.namaArab}</strong></figcaption>
              </figure>
              <article className="nabi-page">
                <div className="nabi-page-meta"><span>{isCover ? 'Pengantar' : `Bagian ${safePage + 1}`}</span>{activeNabi.ululAzmi && <span><Star size={13} fill="currentColor"/> Ulul Azmi</span>}</div>
                {isCover ? <>
                  <h1>{activeNabi.nama}</h1>
                  <p className="nabi-page-sub">{themes[activeNabi.id - 1]}</p>
                  {renderDetails(activeNabi)}
                  <button type="button" className="nabi-primary nabi-start-reading" onClick={() => goPage(0)}><BookOpen size={18}/> Mulai membaca <ChevronRight size={18}/></button>
                  {safeSavedPage(activeNabi, positions) > 0 && <button type="button" className="nabi-restart" onClick={() => goPage(safeSavedPage(activeNabi, positions))}><Bookmark size={15}/> Lanjutkan halaman {safeSavedPage(activeNabi, positions) + 1}</button>}
                </> : <>
                  <h1>{activeNabi.nama}</h1>
                  <div className="nabi-story-text"><p>{pageText}</p></div>
                  {isLastPage && <section className="nabi-hikmah"><h3>Hikmah &amp; Keteladanan</h3><ul className="nabi-list">{activeNabi.hikmah.map((h, i) => <li key={i}>{h}</li>)}</ul></section>}
                  <button type="button" className="nabi-details-toggle" aria-expanded={showDetails} onClick={() => setShowDetails(v => !v)}><BookOpen size={17}/>{showDetails ? 'Sembunyikan profil dan dalil' : 'Profil nabi & dalil Al-Qur’an'}<ChevronRight size={17} className={showDetails ? 'nabi-rotate' : ''}/></button>
                  {showDetails && renderDetails(activeNabi)}
                </>}
                <div className="nabi-page-foot"><span>Lentera Ibrahim</span><span>{isCover ? 'Sampul' : `${String(safePage + 1).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`}</span></div>
              </article>
            </div>
          </div>
          <footer className="nabi-reader-controls">
            <div className="nabi-pager" aria-label="Pilih halaman buku">
              <button type="button" onClick={() => goPage(-1)} aria-current={isCover ? 'page' : undefined}>Sampul</button>
              {activeNabi.halamanCerita.map((_, i) => <button key={i} type="button" aria-label={`Halaman ${i + 1}`} aria-current={safePage === i ? 'page' : undefined} onClick={() => goPage(i)}>{i + 1}</button>)}
            </div>
            <div className="nabi-nav">
              <button type="button" className="nabi-reader-btn" disabled={isCover} onClick={() => goPage(safePage - 1)}><ChevronLeft size={21}/> Sebelumnya</button>
              {!isLastPage ? <button type="button" className="nabi-primary" onClick={() => goPage(safePage + 1)}>{isCover ? 'Buka buku' : 'Berikutnya'} <ChevronRight size={21}/></button> : <button type="button" className="nabi-primary" onClick={finishAndNext}><Check size={18}/> {nextNabi ? 'Selesai & lanjut' : 'Selesai & kembali'}</button>}
            </div>
          </footer>
        </dialog>, document.body)}
    </div>
  );
};
