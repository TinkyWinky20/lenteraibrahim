import { useUiText } from '../../services/UiLanguageContext';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, BookOpen, Check, ChevronLeft, ChevronRight, MapPin, Pause,
  Play, Search, Square, Star, Users, Volume2, X, Bookmark,
} from 'lucide-react';
import { createPortal } from 'react-dom';
import { KISAH_25_NABI, type KisahNabiItem } from '../../data/kisahNabiData';
import { ProphetBookFlip, type ProphetBookFlipRef } from './ProphetBookFlip';
import { prophetCover, prophetChapter, prophetChapterTitle } from './prophetChapterArt';
import './kisah-nabi.css';
import './prophet-book-flip.css';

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
const artPath = prophetCover;
// Decode the selected illustration before the dialog becomes visible. Keep the
// small original WebP files warm for the next/previous leaf, not the entire library.
const warmImages = new Map<string, { image: HTMLImageElement; ready: Promise<void> }>();
function warmImage(src: string) {
  const existing = warmImages.get(src);
  if (existing) return existing.ready;
  const image = new Image();
  image.src = src;
  const ready = image.decode().catch(() => { warmImages.delete(src); });
  warmImages.set(src, {image, ready});
  // Cap retained decoded art. Older files can still be loaded from the SW cache.
  while (warmImages.size > 16) warmImages.delete(warmImages.keys().next().value!);
  return ready;
}
const warmBookPage = (nabi: KisahNabiItem, page: number) =>
  warmImage(page < 0 || page >= nabi.halamanCerita.length ? prophetCover(nabi.id) : prophetChapter(nabi.id,page));
const preloadBook = (nabi: KisahNabiItem, page: number) => {
  void warmBookPage(nabi,page);
  if (page < nabi.halamanCerita.length) void warmBookPage(nabi,page+1);
  if (page > -1) void warmBookPage(nabi,page-1);
};
const readState = <T,>(key: string, fallback: T): T => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
};
const saveState = (key: string, value: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be unavailable */ }
};
const safeSavedPage = (nabi: KisahNabiItem, positions: Position) => {
  const p = positions[nabi.id];
  return Number.isInteger(p) && p >= 0 && p <= nabi.halamanCerita.length ? p : -1;
};

export const KisahNabiView: React.FC<KisahNabiViewProps> = ({ onToast, onBack }) => {
  const uiText = useUiText();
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
  const [readerBusy, setReaderBusy] = useState(false);
  const flipRef = useRef<ProphetBookFlipRef>(null);
  const [dalilData, setDalilData] = useState<DalilPayload | null>(null);
  const [dalilLoading, setDalilLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [murottalPlaying, setMurottalPlaying] = useState(false);
  const [isSpeakingStory, setIsSpeakingStory] = useState(false);
  const [readerNotice, setReaderNotice] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const readerScroll = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const openRequest = useRef(0);
  const isOpen = selectedId !== null;
  const activeNabi = useMemo(() => KISAH_25_NABI.find(n => n.id === selectedId) ?? null, [selectedId]);

  useEffect(() => saveState(READ_STORAGE_KEY, readIds), [readIds]);
  useEffect(() => saveState(POSITION_KEY, positions), [positions]);
  useEffect(() => {
    if (!readerNotice) return;
    const timeout = window.setTimeout(() => setReaderNotice(''), 3500);
    return () => window.clearTimeout(timeout);
  }, [readerNotice]);

  useLayoutEffect(() => {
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

  useLayoutEffect(() => {
    readerScroll.current?.scrollTo({ top: 0, behavior: 'instant' });
  }, [selectedId, pageIdx]);
  useEffect(() => {
    if (activeNabi) preloadBook(activeNabi, pageIdx);
  }, [activeNabi, pageIdx]);
  useEffect(() => () => { openRequest.current++; }, []);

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

  const openBook = async (nabi: KisahNabiItem) => {
    const request = ++openRequest.current;
    if (!isOpen) openerRef.current = document.activeElement as HTMLElement;
    const page = safeSavedPage(nabi, positions);
    preloadBook(nabi,page);
    // Keep the rack/previous book visible until the first illustration is decoded.
    // Avoid blocking navigation indefinitely if there is a network failure.
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([warmBookPage(nabi,page), new Promise<void>(resolve => { timeout = setTimeout(resolve,900); })]);
    } finally { clearTimeout(timeout); }
    if (request !== openRequest.current) return;
    stopAllAudio();
    setReaderNotice('');
    setReaderBusy(false);
    setShowDetails(false);
    setSelectedId(nabi.id);
    setPageIdx(page);
  };

  const closeBook = () => {
    openRequest.current++;
    stopAllAudio();
    setReaderNotice('');
    setShowDetails(false);
    setReaderBusy(false);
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
  const safePage = Math.min(pageIdx, totalPages);
  const isCover = safePage < 0;
  const isLastPage = !isCover && safePage === totalPages;
  const isReflection = safePage === totalPages;
  const isRead = !!activeNabi && readIds.includes(activeNabi.id);
  const nextNabi = activeNabi ? KISAH_25_NABI.find(n => n.id === activeNabi.id + 1) : undefined;
  const pageText = activeNabi?.halamanCerita[safePage] ?? '';
  const speechText = activeNabi ? (isCover
    ? `${activeNabi.nama}. ${activeNabi.mukjizat.join('. ')}`
    : isReflection ? `Hikmah dan keteladanan: ${activeNabi.hikmah.join('. ')}` : pageText) : '';
  const commitPage = (next: number) => {
    if (!activeNabi) return;
    setPageIdx(next);
    setShowDetails(false);
    if (next >= 0) setPositions(prev => ({ ...prev, [activeNabi.id]: next }));
  };
  const goPage = (next: number) => {
    if (!activeNabi || readerBusy || next < -1 || next > totalPages || next === safePage) return;
    flipRef.current?.turnTo(next);
  };
  const requestCloseBook = () => {
    if (isCover || readerBusy || !flipRef.current) closeBook();
    else flipRef.current.turnTo(-1, closeBook);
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
          <strong>{uiText(nabi.dalilQuran.label)}</strong>
          <button type="button" className="nabi-pill" onClick={handleToggleMurottal} disabled={dalilLoading && !dalilData?.audioUrl}>
            {murottalPlaying ? <Pause size={15}/> : <Play size={15}/>} {uiText(murottalPlaying ? 'Jeda Ayat' : 'Murottal')}
          </button>
        </div>
        <p lang="ar" dir="rtl" className="font-arabic nabi-ayah">{dalilData?.arabic || nabi.dalilQuran.fallbackArabic}</p>
        <p className="nabi-translation">{dalilData?.translation || nabi.dalilQuran.fallbackTranslation}</p>
      </section>
    </div>
  );

  const renderBookSide = (index: number, side: 'left' | 'right' | 'mobile', interactive: boolean) => {
    if (!activeNabi) return null;
    const nabi = activeNabi;
    const cover = index < 0;
    const reflection = index === totalPages;
    if (cover) {
      if (side === 'left') return <div className="folio-blank" />;
      return <section className="folio-coverface">
        <button type="button" className="folio-cover-artwork" aria-label={'Buka buku ' + nabi.nama} onClick={() => goPage(0)} tabIndex={interactive ? 0 : -1}>
          <img src={prophetCover(nabi.id)} alt={'Ilustrasi sampul ' + nabi.nama} draggable={false} decoding="sync"/>
        </button>
        <div className="folio-cover-labels"><span>Kisah {String(nabi.id).padStart(2, '0')}</span><span>Lentera Ibrahim</span></div>
        <div className="folio-cover-imprint"><strong lang="ar" dir="rtl" className="font-arabic">{nabi.namaArab}</strong><h1>{nabi.nama}</h1><div className="folio-ornament" aria-hidden="true"><i/>◆<i/></div><p>{themes[nabi.id-1]}</p>
          <button type="button" className="folio-cover-open" onClick={() => goPage(0)}>{uiText("Buka buku")} <ChevronRight size={18}/></button>
          <button type="button" className="folio-cover-info" onClick={() => setShowDetails(v => !v)}>Profil nabi &amp; dalil Al-Qur’an</button>
          {safeSavedPage(nabi, positions) > 0 && <button type="button" className="folio-cover-info" onClick={() => goPage(safeSavedPage(nabi, positions))}>{uiText("Lanjutkan ")}{uiText(safeSavedPage(nabi, positions) === totalPages ? 'hikmah' : 'bagian ' + (safeSavedPage(nabi, positions)+1))}</button>}
        </div>
      </section>;
    }
    const title = reflection ? 'Hikmah & Keteladanan' : prophetChapterTitle(nabi.id, index);
    const illustration = reflection ? prophetCover(nabi.id) : prophetChapter(nabi.id,index);
    const left = <figure className="nabi-spread-art folio-picture-page">
      <img src={illustration} alt={'Ilustrasi simbolik: ' + title} draggable={false} decoding="sync"/>
      <figcaption><strong lang="ar" dir="rtl" className="font-arabic">{nabi.namaArab}</strong></figcaption>
    </figure>;
    const story = reflection ? '' : nabi.halamanCerita[index];
    const sentences = story.match(/[^.!?]+[.!?]+(?:["”’])?|[^.!?]+$/g) ?? [story];
    const split = sentences.length > 2 ? Math.ceil(sentences.length/2) : sentences.length;
    const paragraphs = [sentences.slice(0,split).join('').trim(), sentences.slice(split).join('').trim()].filter(Boolean);
    const right = <article className="nabi-page folio-text-page">
      <div className="nabi-page-meta"><span>{uiText(reflection ? 'Renungan' : `Bagian ${index+1} dari ${totalPages}`)}</span>{nabi.ululAzmi && <span><Star size={13} fill="currentColor"/> Ulul Azmi</span>}</div>
      <h1>{title}</h1><p className="folio-nabi-name">{nabi.nama}</p>
      {!reflection ? <div className="nabi-story-text">{paragraphs.map((p,i) => <p key={i}>{p}</p>)}</div>
      : <section className="nabi-hikmah"><ul className="nabi-list">{nabi.hikmah.map((h, i) => <li key={i}>{h}</li>)}</ul></section>}
      <button type="button" className="nabi-details-toggle" aria-expanded={interactive && showDetails} onClick={() => setShowDetails(v => !v)}><BookOpen size={17}/>{interactive && showDetails ? 'Sembunyikan profil dan dalil' : 'Profil nabi & dalil Al-Qur’an'}<ChevronRight size={17} className={interactive && showDetails ? 'nabi-rotate' : ''}/></button>
      {interactive && showDetails && renderDetails(nabi)}
      {reflection && <button type="button" className="nabi-primary folio-finish" onClick={finishAndNext}><Check size={18}/>{uiText(nextNabi ? 'Selesai & lanjut' : 'Selesai & kembali')}</button>}
      <div className="nabi-page-foot"><span>Lentera Ibrahim</span><span>{index+2}</span></div>
    </article>;
    return side === 'left' ? left : side === 'right' ? right : <div className="folio-mobile-sheet">{left}{right}</div>;
  };

  return (
    <div className="nabi-library">
      <header className="nabi-library-header">
        <div className="nabi-library-heading">
          <button type="button" onClick={onBack} className="nabi-back" aria-label={uiText("Kembali ke Beranda")} title={uiText("Kembali ke Beranda")}><ArrowLeft size={20}/></button>
          <div><h1>Kisah 25 Nabi &amp; Rasul</h1><p><span>{uiText("Perjalanan iman dan keteladanan")}</span><span className="nabi-read-count"> · {readIds.length} dari 25 buku dibaca</span></p></div>
        </div>
        <div className="nabi-library-progress">
          <div className="nabi-progress-track" role="progressbar" aria-label="Buku selesai dibaca" aria-valuenow={readIds.length} aria-valuemin={0} aria-valuemax={25}><i style={{ width: `${readIds.length / 25 * 100}%` }}/></div>
        </div>
      </header>

      <div className="nabi-toolbar">
        <label className="nabi-search"><Search size={19} aria-hidden="true"/><input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder={uiText("Cari nama nabi atau kisah…")} aria-label="Cari kisah nabi"/>{searchQuery && <button type="button" onClick={() => setSearchQuery('')} aria-label={uiText("Hapus pencarian")}><X size={18}/></button>}</label>
        <div className="nabi-filters" aria-label={uiText("Filter buku")}>
          {([
            ['all', 'Semua'], ['ulul-azmi', 'Ulul Azmi'], ['unread', 'Belum selesai'], ['read', 'Selesai'],
          ] as [Filter, string][]).map(([value, title]) => (
            <button type="button" key={value} aria-pressed={filterMode === value} onClick={() => setFilterMode(value)}>{uiText(title)}</button>
          ))}
        </div>
      </div>

      {filteredList.length ? (
        <div className="nabi-shelf">
          {filteredList.map(nabi => {
            const done = readIds.includes(nabi.id);
            const pos = safeSavedPage(nabi, positions);
            return (
              <button key={nabi.id} type="button" className="nabi-cover" onPointerEnter={() => preloadBook(nabi,pos)} onFocus={() => preloadBook(nabi,pos)} onClick={() => openBook(nabi)} aria-label={`${nabi.nama}, ${done ? 'selesai dibaca' : pos >= 0 ? `lanjut halaman ${pos + 1}` : 'buka buku'}`}>
                <div className="nabi-cover-art"><img src={artPath(nabi.id)} alt="" loading={nabi.id <= 4 ? 'eager' : 'lazy'} decoding="async"/><span className="nabi-book-no">{String(nabi.id).padStart(2, '0')}</span>{done ? <span className="nabi-book-mark" title="Selesai"><Check size={15}/></span> : nabi.ululAzmi ? <span className="nabi-book-mark nabi-gold" title="Ulul Azmi"><Star size={14} fill="currentColor"/></span> : null}</div>
                <div className="nabi-cover-label">
                  <span lang="ar" dir="rtl" className="font-arabic nabi-cover-arabic" title={nabi.namaArab}>{nabi.namaArab.replace(/\s+(?:عَلَيْهِ السَّلَامُ|ﷺ)$/u,'')}</span>
                  <h2>{nabi.nama}</h2>
                  <div className="nabi-cover-rule" aria-hidden="true"><i/><span>✦</span><i/></div>
                  <p>{themes[nabi.id - 1]}</p>
                  {done || pos >= 0 ? <span className="nabi-cover-action">{done ? <><Check size={12}/> Dibaca</> : <><Bookmark size={12}/> {pos === nabi.halamanCerita.length ? 'Lanjut hikmah' : `Bagian ${pos+1}`}</>}</span> : null}
                </div>
              </button>
            );
          })}
        </div>
      ) : <div className="nabi-empty"><BookOpen size={28}/><p>{uiText(searchQuery ? 'Tidak ada kisah yang sesuai dengan pencarian.' : 'Belum ada buku dalam daftar ini.')}</p><button type="button" className="nabi-pill" onClick={() => { setSearchQuery(''); setFilterMode('all'); }}>Lihat semua buku</button></div>}

      {activeNabi && createPortal(
        <dialog ref={dialogRef} className="nabi-reader" aria-labelledby="nabi-reader-title" onCancel={e => { e.preventDefault(); closeBook(); }} onKeyDown={e => {
          if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
          if (e.key === 'ArrowLeft') { e.preventDefault(); goPage(safePage - 1); }
          if (e.key === 'ArrowRight') { e.preventDefault(); goPage(safePage + 1); }
        }}>
          <header className="nabi-reader-bar">
            <button type="button" className="nabi-reader-btn nabi-reader-back" aria-label="Kembali ke rak buku" onClick={requestCloseBook}><ArrowLeft size={18}/><span>Rak buku</span></button>
            <div className="nabi-reader-title"><h2 id="nabi-reader-title">{activeNabi.nama}</h2><span>{uiText(isCover ? 'Sampul buku' : isReflection ? 'Hikmah & keteladanan' : `Bagian ${safePage + 1} dari ${totalPages}`)}</span></div>
            <div className="nabi-reader-actions">
              <button type="button" className="nabi-reader-btn" onClick={() => handleToggleStorySpeech(speechText)} aria-label={isSpeakingStory ? 'Hentikan cerita' : 'Bacakan cerita'} aria-pressed={isSpeakingStory}>{isSpeakingStory ? <Square size={18}/> : <Volume2 size={18}/>}<span>{isSpeakingStory ? 'Hentikan' : 'Bacakan'}</span></button>
              <button type="button" aria-label={isRead ? 'Batalkan tanda selesai' : 'Tandai selesai'} aria-pressed={isRead} className={`nabi-reader-btn folio-mark-read ${isRead ? 'nabi-done' : ''}`} onClick={() => toggleRead(activeNabi.id)}><Check size={18}/><span>{isRead ? 'Selesai' : 'Tandai'}</span></button>
              <button type="button" className="nabi-reader-btn nabi-close" aria-label="Tutup buku" onClick={requestCloseBook}><X size={21}/></button>
            </div>
          </header>
          {readerNotice && <div className="nabi-notice" role="status">{readerNotice}</div>}
          <div ref={readerScroll} className="nabi-reader-scroll folio-reader-scroll">
            <ProphetBookFlip key={activeNabi.id} ref={flipRef} page={safePage} lastPage={totalPages}
              renderSide={renderBookSide} onCommit={commitPage} onBusy={setReaderBusy}
              onStart={() => { stopAllAudio(); setShowDetails(false); }}/>
          </div>
          {isCover && showDetails && !readerBusy && <aside className="folio-cover-details" aria-label="Profil nabi dan dalil Al-Qur'an">
            <div className="folio-details-heading"><h2>{activeNabi.nama}</h2><button type="button" aria-label="Tutup profil" onClick={() => setShowDetails(false)}><X size={20}/></button></div>
            {renderDetails(activeNabi)}
          </aside>}
          <footer className="nabi-reader-controls">
            <div className="nabi-pager" aria-label="Pilih halaman buku">
              <button type="button" disabled={readerBusy} onClick={() => goPage(-1)} aria-current={isCover ? 'page' : undefined}>{uiText("Sampul")}</button>
              {activeNabi.halamanCerita.map((_, i) => <button key={i} type="button" aria-label={`Halaman ${i + 1}`} disabled={readerBusy} aria-current={safePage === i ? 'page' : undefined} onClick={() => goPage(i)}>{i + 1}</button>)}
              <button type="button" disabled={readerBusy} aria-current={isReflection ? 'page' : undefined} onClick={() => goPage(totalPages)}>Hikmah</button>
            </div>
            <div className="folio-mobile-controls">
              <button type="button" className="nabi-reader-btn" aria-label="Halaman sebelumnya" disabled={isCover || readerBusy} onClick={() => goPage(safePage - 1)}><ChevronLeft size={22}/></button>
              <div className="folio-mobile-progress">
                <div className="folio-progress-track" role="progressbar" aria-label="Kemajuan membaca" aria-valuemin={0} aria-valuemax={totalPages+2} aria-valuenow={safePage+2}><i style={{width: `${100*(safePage+2)/(totalPages+2)}%`}}/></div>
                <div className="folio-progress-caption"><span>{isCover ? 'Ketuk sampul untuk membaca' : 'Geser halaman atau gunakan panah'}</span><strong>{safePage+2} / {totalPages+2}</strong></div>
              </div>
              <button type="button" className="nabi-primary" aria-label={uiText(isReflection ? 'Selesai membaca' : 'Halaman berikutnya')} disabled={readerBusy} onClick={isReflection ? finishAndNext : () => goPage(safePage+1)}>{isReflection ? <Check size={22}/> : <ChevronRight size={22}/>}</button>
            </div>
            <div className="nabi-nav">
              <button type="button" className="nabi-reader-btn" disabled={isCover || readerBusy} onClick={() => goPage(safePage - 1)}><ChevronLeft size={21}/> Sebelumnya</button>
              {!isLastPage ? <button type="button" className="nabi-primary" disabled={readerBusy} onClick={() => goPage(safePage + 1)}>{uiText(isCover ? 'Buka buku' : 'Berikutnya')} <ChevronRight size={21}/></button> : <button type="button" className="nabi-primary" disabled={readerBusy} onClick={finishAndNext}><Check size={18}/> {uiText(nextNabi ? 'Selesai & lanjut' : 'Selesai & kembali')}</button>}
            </div>
          </footer>
        </dialog>, document.body)}
    </div>
  );
};
