import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, BookOpen, Bookmark, Check, ChevronLeft, ChevronRight, Copy, Search, Square, Volume2, X } from 'lucide-react';
import { KISAH_20_SAHABAT, SAHABAT_CATEGORY_META, type KisahSahabatItem, type SahabatCategory } from '../../data/kisahSahabatData';
import { SAHABAT_BOOKS, sahabatArt } from '../../data/sahabatStorybook';
import { useUiText } from '../../services/UiLanguageContext';
import { ProphetBookFlip, type ProphetBookFlipRef } from './ProphetBookFlip';
import './kisah-nabi.css';
import './prophet-book-flip.css';
import './kisah-sahabat.css';

interface Props { onToast: (msg: string) => void; onBack: () => void }
type Filter = 'all' | 'unread' | 'read' | SahabatCategory;
type Position = Record<number,number>;
type Speech = 'story' | 'hadith' | null;
const READ_KEY = 'lentera_kisah_sahabat_read_v1';
const POS_KEY = 'lentera_kisah_sahabat_position_v1';
const LAST_PAGE = 3, TOTAL_PAGES = 5;
const load = (key: string): unknown => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } };
const save = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
const validPage = (page: unknown): page is number => Number.isInteger(page) && (page as number) >= 0 && (page as number) <= LAST_PAGE;
const getPage = (id: number, page: number) => sahabatArt(id, page === LAST_PAGE ? 2 : page);
const loaded = new Map<string, Promise<void>>();
function warm(src: string) {
  let promise = loaded.get(src);
  if (!promise) {
    const image = new Image();
    image.src = src;
    promise = image.decode().catch(() => { loaded.delete(src); });
    loaded.set(src, promise);
    if (loaded.size > 16) loaded.delete(loaded.keys().next().value!);
  }
  return promise;
}
function warmNearby(id: number, page: number) {
  void warm(getPage(id, page));
  if (page < LAST_PAGE) void warm(getPage(id,page+1));
  if (page > -1) void warm(getPage(id,page-1));
}
function Art({ id, page, alt, className = '', animated = false }: {id:number;page:number;alt:string;className?:string;animated?:boolean}) {
  return <div className={`sahabat-art ${className} ${animated ? 'sahabat-art-animated' : ''}`}>
    <img src={getPage(id,page)} alt={alt} draggable={false} decoding="sync"/>
    {animated && <div className="sahabat-art-light" aria-hidden="true"><i/><i/><i/></div>}
  </div>;
}

export const KisahSahabatView: React.FC<Props> = ({onToast,onBack}) => {
  const t = useUiText();
  const [readIds,setReadIds] = useState<number[]>(() => {
    const v = load(READ_KEY);
    return Array.isArray(v) ? [...new Set(v.filter((id): id is number => Number.isInteger(id) && id >= 1 && id <= 20))] : [];
  });
  const [positions,setPositions] = useState<Position>(() => {
    const v = load(POS_KEY);
    return v && typeof v === 'object' && !Array.isArray(v) ? v as Position : {};
  });
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState<Filter>('all');
  const [selectedId,setSelectedId] = useState<number|null>(null);
  const [page,setPage] = useState(-1);
  const [busy,setBusy] = useState(false);
  const [details,setDetails] = useState(false);
  const [speaking,setSpeaking] = useState<Speech>(null);
  const [notice,setNotice] = useState('');
  const [motion,setMotion] = useState(true);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const flipRef = useRef<ProphetBookFlipRef>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement|null>(null);
  const request = useRef(0);
  const speechVersion = useRef(0);
  const detailClose = useRef<HTMLButtonElement>(null);
  const lastDetailTrigger = useRef<HTMLElement|null>(null);
  const active = KISAH_20_SAHABAT.find(s=>s.id===selectedId);
  const open = !!active;
  const story = active ? SAHABAT_BOOKS[active.id] : null;
  const isRead = !!active && readIds.includes(active.id);
  const next = active ? KISAH_20_SAHABAT.find(s=>s.id===active.id+1) : undefined;
  const cover = page === -1;
  const reflection = page === LAST_PAGE;

  useEffect(()=>save(READ_KEY,readIds),[readIds]);
  useEffect(()=>save(POS_KEY,positions),[positions]);
  useEffect(()=>{
    if (!notice) return;
    const timer = window.setTimeout(()=>setNotice(''),4200);
    return ()=>window.clearTimeout(timer);
  },[notice]);
  useLayoutEffect(()=>{
    if (!open || !dialogRef.current) return;
    const dialog=dialogRef.current;
    const previousOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    dialog.showModal();
    return ()=>{
      if(dialog.open) dialog.close();
      document.body.style.overflow=previousOverflow;
      opener.current?.focus({preventScroll:true});
    };
  },[open]);
  useLayoutEffect(()=>{scrollRef.current?.scrollTo({top:0,behavior:'instant'});},[selectedId,page]);
  useLayoutEffect(()=>{if(details) detailClose.current?.focus();},[details]);
  useEffect(()=>{if(active) warmNearby(active.id,page);},[selectedId,page]);
  useEffect(()=>()=>{request.current++; speechVersion.current++; if('speechSynthesis' in window) window.speechSynthesis.cancel();},[]);

  const announce=(message:string)=>{if(open) setNotice(t(message)); else onToast(t(message));};
  const stopSpeech=()=>{
    speechVersion.current++;
    if('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(null);
  };
  const speak=(text:string, mode:Exclude<Speech,null>)=>{
    if(speaking===mode) {stopSpeech();return;}
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance==='undefined') {announce(mode==='story'?'Perangkat ini belum dapat membacakan cerita.':'Bacaan suara Arab belum tersedia di perangkat ini.');return;}
    stopSpeech();
    const version=++speechVersion.current;
    try {
      const utterance=new SpeechSynthesisUtterance(text);
      utterance.lang=mode==='story'?'id-ID':'ar-SA';
      utterance.rate=mode==='story'?.88:.85;
      const voice=window.speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith(mode==='story'?'id':'ar'));
      if(voice) utterance.voice=voice;
      utterance.onend=()=>{if(speechVersion.current===version) setSpeaking(null);};
      utterance.onerror=()=>{if(speechVersion.current===version){setSpeaking(null);announce('Suara tidak dapat diputar. Periksa suara perangkat.');}};
      setSpeaking(mode);
      window.speechSynthesis.speak(utterance);
    }catch{setSpeaking(null);announce('Suara tidak dapat diputar.');}
  };
  const toggleRead=(id:number,force=false)=>{
    const done=readIds.includes(id);
    if(force && done) return;
    setReadIds(prev=>done ? prev.filter(x=>x!==id) : [...prev.filter(x=>x!==id),id]);
    announce(done?'Tanda selesai dibatalkan':'Kisah ditandai selesai dibaca');
  };
  const position=(id:number)=>validPage(positions[id]) ? positions[id] : -1;
  const openBook=async(item:KisahSahabatItem)=>{
    const ticket=++request.current;
    const start=readIds.includes(item.id)?-1:position(item.id);
    if(!open) opener.current=document.activeElement as HTMLElement;
    warmNearby(item.id,start);
    let timer:ReturnType<typeof setTimeout>|undefined;
    await Promise.race([warm(getPage(item.id,start)), new Promise<void>(resolve=>{timer=setTimeout(resolve,850);})]);
    clearTimeout(timer);
    if(ticket!==request.current) return;
    stopSpeech();setDetails(false);setNotice('');setBusy(false);setSelectedId(item.id);setPage(start);
  };
  const closeBook=()=>{
    request.current++; stopSpeech();setDetails(false);setNotice('');setBusy(false);setSelectedId(null);setPage(-1);
  };
  const go=(target:number)=>{
    if(busy || details || target===page || target < -1 || target>LAST_PAGE) return;
    flipRef.current?.turnTo(target);
  };
  const commit=(target:number)=>{
    setPage(target);
    if(active && target>=0) setPositions(prev=>({...prev,[active.id]:target}));
  };
  const showDetail=()=>{
    lastDetailTrigger.current=document.activeElement as HTMLElement;
    setDetails(true);
  };
  const hideDetail=()=>{
    if(speaking==='hadith') stopSpeech();
    setDetails(false);
    lastDetailTrigger.current?.focus({preventScroll:true});
  };
  const finish=()=>{
    if(!active) return;
    toggleRead(active.id,true);
    if(next) void openBook(next); else closeBook();
  };
  const copyHadith=async(item:KisahSahabatItem)=>{
    const h=item.haditsTerkait;
    try{
      await navigator.clipboard.writeText(`${h.arab}\n${h.latin}\n"${h.arti}"\n(${h.perawi} — terkait ${item.nama})`);
      announce('Hadits / riwayat berhasil disalin');
    }catch{announce('Tidak dapat menyalin. Tekan dan tahan teks untuk menyalin.');}
  };
  const filtered=useMemo(()=>{
    const q=query.trim().toLowerCase();
    return KISAH_20_SAHABAT.filter(s=>{
      if(filter==='read' && !readIds.includes(s.id)) return false;
      if(filter==='unread' && readIds.includes(s.id)) return false;
      if(filter!=='all' && filter!=='read' && filter!=='unread' && s.kategori!==filter) return false;
      return !q || [s.nama,s.namaArab,s.gelar,s.kategori,s.asalKabilah,SAHABAT_BOOKS[s.id].theme,...s.keistimewaan,...s.halamanCerita].some(v=>v.toLowerCase().includes(q));
    });
  },[query,filter,readIds]);

  const renderSide=(index:number,side:'left'|'right'|'mobile',interactive:boolean)=>{
    if(!active || !story) return null;
    const isCover=index<0, isReflection=index===LAST_PAGE;
    if(isCover){
      if(side==='left') return <div className="folio-blank"/>;
      return <section className="folio-coverface sahabat-jacket" style={{'--story-color':story.color} as React.CSSProperties}>
        <button type="button" className="folio-cover-artwork" onClick={()=>go(0)} aria-label={t('Buka buku')+' '+active.nama} tabIndex={interactive?0:-1}>
          <Art id={active.id} page={0} alt={'Ilustrasi sampul '+active.nama} animated={interactive && motion}/>
        </button>
        <div className="sahabat-jacket-heading"><span>{t('Kisah Sahabat')}</span><span>{String(active.id).padStart(2,'0')}</span></div>
        <div className="sahabat-jacket-title">
          <span className="sahabat-arabic font-arabic" lang="ar" dir="rtl">{active.namaArab}</span>
          <h1>{active.nama}</h1>
          <p>{story.theme}</p>
          <button type="button" className="sahabat-open" onClick={()=>go(0)}>{t('Buka buku')} <ChevronRight size={19}/></button>
        </div>
      </section>;
    }
    const chapter=story.chapters[index];
    const title=isReflection?'Hikmah & Keteladanan':chapter.title;
    const left=<figure className="folio-picture-page sahabat-picture">
      <Art id={active.id} page={index} alt={'Ilustrasi simbolik: '+title} animated={interactive && motion}/>
    </figure>;
    const right=<article className="folio-text-page nabi-page sahabat-page">
      <div className="sahabat-page-meta"><span>{t(isReflection?'Renungan':`Bagian ${index+1} dari 3`)}</span><span>{String(index+2).padStart(2,'0')}</span></div>
      <h1>{t(title)}</h1>
      {isReflection ? <ul className="sahabat-lessons">{active.hikmah.map((h,i)=><li key={i}><span><Check size={18}/></span><p>{h}</p></li>)}</ul> : <p className="sahabat-story-text">{chapter.text}</p>}
      {isReflection && <button type="button" onClick={finish} className="nabi-primary sahabat-finish"><Check size={18}/>{t(next?'Selesai & lanjut':'Selesai & kembali')}</button>}
      <button type="button" className="sahabat-detail-trigger" onClick={showDetail}><BookOpen size={17}/>{t('Profil, kisah lengkap & riwayat')}<ChevronRight size={16}/></button>
      <div className="sahabat-page-footer"><span>Lentera Ibrahim</span><span>{index+2} / {TOTAL_PAGES}</span></div>
    </article>;
    return side==='left'?left:side==='right'?right:<div className="folio-mobile-sheet">{left}{right}</div>;
  };
  const speechText=active && story ? (cover ? active.nama+'. '+story.theme : reflection ? active.hikmah.join('. ') : story.chapters[page].title+'. '+story.chapters[page].text) : '';
  return <div className="nabi-library sahabat-library">
    <header className="nabi-library-header sahabat-heading">
      <div className="nabi-library-heading"><button type="button" className="nabi-back" onClick={onBack} aria-label={t('Kembali ke Beranda')}><ArrowLeft size={20}/></button><div><h1>{t('Kisah 20 Sahabat Nabi')}</h1><p>{t('Cerita bergambar & teladan akhlak')} · {readIds.length} {t('dari 20 buku dibaca')}</p></div></div>
      <div className="nabi-library-progress"><div className="nabi-progress-track" role="progressbar" aria-label={t('Buku selesai dibaca')} aria-valuenow={readIds.length} aria-valuemin={0} aria-valuemax={20}><i style={{width:`${readIds.length*5}%`}}/></div></div>
    </header>
    <div className="nabi-toolbar sahabat-toolbar">
      <label className="nabi-search"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('Cari nama sahabat atau kisah…')} aria-label={t('Cari kisah sahabat')}/>{query && <button type="button" onClick={()=>setQuery('')} aria-label={t('Hapus pencarian')}><X size={18}/></button>}</label>
      <div className="nabi-filters" aria-label={t('Filter buku')}>
        {([['all','Semua'],...SAHABAT_CATEGORY_META.map(c=>[c.id,c.label]),['unread','Belum selesai'],['read','Selesai']] as [Filter,string][]).map(([id,label])=><button type="button" key={id} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{t(label)}</button>)}
      </div>
    </div>
    {filtered.length ? <div className="nabi-shelf sahabat-shelf">
      {filtered.map(item=>{
        const b=SAHABAT_BOOKS[item.id], done=readIds.includes(item.id), pos=position(item.id);
        return <button key={item.id} type="button" className="sahabat-book" style={{'--story-color':b.color} as React.CSSProperties} onPointerEnter={()=>warmNearby(item.id,pos)} onFocus={()=>warmNearby(item.id,pos)} onClick={()=>void openBook(item)} aria-label={`${item.nama}, ${t(done?'selesai dibaca':pos>=0?'lanjut membaca':'buka buku')}`}>
          <div className="sahabat-book-picture"><img src={sahabatArt(item.id)} alt="" loading={item.id<=4?'eager':'lazy'} decoding="async"/>
            {done && <span className="sahabat-book-status" title={t('Selesai')}><Check size={16}/></span>}
            {!done && pos>=0 && <span className="sahabat-book-status" title={t('Lanjut membaca')}><Bookmark size={15}/></span>}
          </div>
          <div className="sahabat-book-name"><span className="font-arabic" lang="ar" dir="rtl">{item.namaArab}</span><h2>{item.nama}</h2><p>{b.theme}</p>
            <span className="sahabat-book-action">{t(done?'Baca lagi':pos===LAST_PAGE?'Lanjut hikmah':pos>=0?'Lanjut bagian '+(pos+1):'Buka buku')}<ChevronRight size={15}/></span></div>
        </button>;
      })}
    </div> : <div className="nabi-empty"><BookOpen size={28}/><p>{t('Tidak ada kisah yang sesuai dengan pencarian.')}</p><button className="nabi-pill" onClick={()=>{setQuery('');setFilter('all');}}>{t('Lihat semua buku')}</button></div>}
    {active && story && createPortal(<dialog className={`nabi-reader sahabat-reader ${motion?'':'sahabat-motion-off'}`} ref={dialogRef} aria-labelledby="sahabat-title" onCancel={e=>{e.preventDefault();details?hideDetail():closeBook();}} onKeyDown={e=>{
      if(details || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if(e.key==='ArrowLeft'){e.preventDefault();go(page-1);}
      if(e.key==='ArrowRight'){e.preventDefault();go(page+1);}
    }}>
      <header className="nabi-reader-bar">
        <button type="button" className="nabi-reader-btn nabi-reader-back" aria-label={t('Kembali ke rak buku')} onClick={closeBook}><ArrowLeft size={20}/><span>{t('Rak buku')}</span></button>
        <div className="nabi-reader-title"><h2 id="sahabat-title">{active.nama}</h2><span>{t(cover?'Sampul buku':reflection?'Hikmah & keteladanan':`Bagian ${page+1} dari 3`)}</span></div>
        <div className="nabi-reader-actions">
          <button type="button" className="nabi-reader-btn" aria-label={t(speaking==='story'?'Hentikan cerita':'Bacakan cerita')} aria-pressed={speaking==='story'} disabled={busy} onClick={()=>speak(speechText,'story')}>{speaking==='story'?<Square size={18}/>:<Volume2 size={18}/>}<span>{t(speaking==='story'?'Hentikan':'Bacakan')}</span></button>
          <button type="button" className={`nabi-reader-btn ${isRead?'nabi-done':''}`} aria-label={t(isRead?'Batalkan tanda selesai':'Tandai selesai')} aria-pressed={isRead} onClick={()=>toggleRead(active.id)}><Check size={18}/><span>{t(isRead?'Selesai':'Tandai')}</span></button>
        </div>
      </header>
      {notice && <div className="nabi-notice" role="status">{notice}</div>}
      <div ref={scrollRef} className="nabi-reader-scroll folio-reader-scroll sahabat-scroll">
        <ProphetBookFlip key={active.id} ref={flipRef} page={page} lastPage={LAST_PAGE} renderSide={renderSide} onCommit={commit} onBusy={setBusy} onStart={()=>{stopSpeech();setDetails(false);}}/>
      </div>
      <footer className="nabi-reader-controls sahabat-controls">
        <div className="nabi-pager" aria-label={t('Pilih halaman buku')}>
          {[-1,0,1,2,3].map(i=><button type="button" disabled={busy} key={i} aria-current={i===page?'page':undefined} onClick={()=>go(i)}>{t(i===-1?'Sampul':i===3?'Hikmah':String(i+1))}</button>)}
        </div>
        <div className="sahabat-reader-options"><button type="button" className="nabi-reader-btn" aria-label={t('Profil & riwayat')} onClick={showDetail} disabled={busy}><BookOpen size={17}/><span>{t('Profil & riwayat')}</span></button><button type="button" className="nabi-reader-btn" aria-pressed={motion} onClick={()=>setMotion(v=>!v)}>{t(motion?'Animasi aktif':'Animasi nonaktif')}</button></div>
        <div className="folio-mobile-controls">
          <button type="button" className="nabi-reader-btn" aria-label={t('Halaman sebelumnya')} disabled={cover||busy} onClick={()=>go(page-1)}><ChevronLeft size={23}/></button>
          <div className="folio-mobile-progress"><div className="folio-progress-track" role="progressbar" aria-label={t('Kemajuan membaca')} aria-valuemin={0} aria-valuemax={TOTAL_PAGES} aria-valuenow={page+2}><i style={{width:`${100*(page+2)/TOTAL_PAGES}%`}}/></div><div className="folio-progress-caption"><span>{t(cover?'Ketuk sampul untuk membaca':'Geser halaman atau gunakan panah')}</span><strong>{page+2} / {TOTAL_PAGES}</strong></div></div>
          <button type="button" className="nabi-primary" aria-label={t(reflection?'Selesai membaca':'Halaman berikutnya')} disabled={busy} onClick={reflection?finish:()=>go(page+1)}>{reflection?<Check size={22}/>:<ChevronRight size={23}/>}</button>
        </div>
        <div className="nabi-nav"><button type="button" className="nabi-reader-btn" disabled={cover||busy} onClick={()=>go(page-1)}><ChevronLeft size={20}/>{t('Sebelumnya')}</button><button type="button" className="nabi-primary" disabled={busy} onClick={reflection?finish:()=>go(page+1)}>{t(reflection?(next?'Selesai & lanjut':'Selesai & kembali'):cover?'Buka buku':'Berikutnya')}{reflection?<Check size={19}/>:<ChevronRight size={20}/>}</button></div>
      </footer>
      {details && <aside className="sahabat-detail-panel" aria-label={t('Profil sahabat dan riwayat')}>
        <div className="sahabat-detail-header"><h2>{active.nama}</h2><button ref={detailClose} type="button" onClick={hideDetail} aria-label={t('Tutup profil')}><X size={22}/></button></div>
        <div className="sahabat-detail-body">
          <p className="font-arabic sahabat-detail-arabic" lang="ar" dir="rtl">{active.namaArab}</p>
          <strong>{active.gelar}</strong><p>{active.asalKabilah} · {active.kategori}</p>
          <h3>{t('Keistimewaan & jasa utama')}</h3><ul>{active.keistimewaan.map((v,i)=><li key={i}>{v}</li>)}</ul>
          <h3>{t('Kisah lengkap')}</h3>{active.halamanCerita.map((v,i)=><p key={i}>{v}</p>)}
          <section className="sahabat-hadith"><div className="sahabat-hadith-header"><h3>{t('Hadits / Riwayat Terkait')}</h3><div>
            <button type="button" aria-label={t(speaking==='hadith'?'Hentikan bacaan hadits':'Dengarkan hadits')} onClick={()=>speak(active.haditsTerkait.arab,'hadith')}>{speaking==='hadith'?<Square size={17}/>:<Volume2 size={17}/>}</button>
            <button type="button" aria-label={t('Salin hadits')} onClick={()=>void copyHadith(active)}><Copy size={16}/></button>
          </div></div><p className="font-arabic sahabat-detail-arabic" lang="ar" dir="rtl">{active.haditsTerkait.arab}</p><p>{active.haditsTerkait.latin}</p><p>{active.haditsTerkait.arti}</p><strong>{active.haditsTerkait.perawi}</strong></section>
          <p className="sahabat-source-note">{t('Cerita bergambar disederhanakan dari biografi Lentera Ibrahim. Rujukan riwayat tercantum di atas. Ilustrasi bersifat simbolik.')}</p>
        </div>
      </aside>}
    </dialog>,document.body)}
  </div>;
};
