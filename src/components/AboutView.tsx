import { useUiText } from '../services/UiLanguageContext';
import React from 'react';
import { ArrowLeft, BookOpen, ExternalLink, Heart, Info, UserRound, ChartNoAxesCombined } from 'lucide-react';
import { BRAND_LOGO_PATH } from '../data/constants';
import './about.css';

const sources = [
  { title: 'Al-Qur’an Cloud & Islamic Network', detail: 'Teks mushaf Utsmani, terjemahan Indonesia dan audio tilawah Mishary Rashid Alafasy.', url: 'https://alquran.cloud/' },
  { title: 'eQuran.id', detail: 'Doa harian, bacaan Arab, arti dan keterangan doa.', url: 'https://equran.id/' },
  { title: 'Hadith API · Gading', detail: 'Kumpulan hadis dari kitab-kitab hadis yang tersedia melalui Hadith API.', url: 'https://github.com/gadingnst/hadith-api' },
  { title: 'Al-Qur’an, hadis & rujukan ibadah', detail: 'Kisah nabi dan sahabat, doa, zikir dan panduan ibadah dirangkum untuk pembelajaran. Rujukan ayat dan hadis ditampilkan pada materi yang bersangkutan.' },
  { title: 'Arabic Alphabet Audio', detail: 'Audio huruf hijaiyah untuk latihan pengenalan huruf.', url: 'https://github.com/Abdulaziz-A/arabic-alphabet-audio' },
  { title: 'AlAdhan', detail: 'Perhitungan jadwal salat, kalender Hijriah dan imsakiyah berdasarkan koordinat dan metode yang dipilih.', url: 'https://aladhan.com/' },
  { title: 'BigDataCloud, OpenStreetMap & Esri', detail: 'Nama daerah, peta jalan dan peta satelit untuk membantu menentukan lokasi dan arah kiblat.' },
];

interface Props { onBack: () => void; onProgress: () => void; onAccount: () => void }

export const AboutView: React.FC<Props> = ({ onBack, onProgress, onAccount }) => { const uiText = useUiText(); return (
  <div className="max-w-3xl mx-auto space-y-4 sm:space-y-5">
    <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline"><ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Beranda")}</button>
    <header className="about-intro rounded-3xl border border-[#DBD5C1] bg-[#FCF9F2] px-5 py-7 sm:p-8 text-center">
      <img src={BRAND_LOGO_PATH} alt="Lentera Ibrahim" className="w-36 h-auto mx-auto mb-3" />
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1B5E4B]">{uiText("Tentang Lentera Ibrahim")}</h1>
      <p className="text-sm text-[#43524B] leading-relaxed max-w-xl mx-auto mt-3">{uiText("Lentera Ibrahim adalah aplikasi belajar dan teman ibadah sehari-hari yang dibangun untuk membantu siapa saja mendekat kepada Allah melalui ilmu yang bermanfaat. Di dalamnya tersedia Al-Qur’an, latihan hafalan, Iqra dan tajwid, doa, zikir, hadis, kisah nabi dan panduan ibadah.")}</p>
      <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#E4EFE7] text-[#1B5E4B] px-3 py-1.5 text-xs font-bold"><Heart className="w-3.5 h-3.5" />{uiText(" Gratis, tanpa iklan dan langganan")}</div>
    </header>
    <section className="rounded-2xl border border-[#E6DEC8] bg-[#FCF9F2] p-5 sm:p-6 space-y-2">
      <h2 className="text-base font-extrabold text-[#1B5E4B]">Sebuah doa untuk ayahanda</h2>
      <p className="text-sm text-[#43524B] leading-relaxed">Aplikasi ini dipersembahkan sebagai amal jariyah untuk almarhum Ibrahim Sinambela bin Udin Sinambela. Semoga ilmu dan manfaat yang mengalir melalui Lentera Ibrahim menjadi kebaikan yang terus berlanjut. Mohon doakan beliau dan bacakan Al-Fatihah.</p>
    </section>
    <section className="rounded-2xl border border-[#E6DEC8] bg-[#FCF9F2] p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1B5E4B]"><BookOpen className="w-5 h-5" />{uiText(" Sumber pembelajaran & layanan")}</h2>
      <ul className="mt-3 divide-y divide-[#E6DEC8]">
        {sources.map(source => <li key={source.title} className="py-3">
          {source.url ? <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B5E4B] hover:underline">{uiText(source.title)}<ExternalLink className="w-3.5 h-3.5 shrink-0" /></a> : <h3 className="text-sm font-bold text-[#1C2B25]">{uiText(source.title)}</h3>}
          <p className="mt-1 text-xs sm:text-sm text-[#56655D] leading-relaxed">{uiText(source.detail)}</p>
        </li>)}
      </ul>
      <p className="flex items-start gap-2 text-xs text-[#56655D] leading-relaxed border-t border-[#E6DEC8] pt-3"><Info className="w-4 h-4 shrink-0 mt-0.5 text-[#1B5E4B]" />{uiText(" Materi merupakan sarana belajar. Untuk persoalan agama yang membutuhkan penjelasan lebih lanjut, silakan merujuk pada ulama atau guru yang terpercaya.")}</p>
    </section>
    <div className="grid grid-cols-2 gap-2.5">
      <button type="button" onClick={onProgress} className="btn-3d-cream flex items-center justify-center gap-2 text-xs sm:text-sm px-3 py-3"><ChartNoAxesCombined className="w-4 h-4" />{uiText(" Riwayat belajar")}</button>
      <button type="button" onClick={onAccount} className="btn-3d-cream flex items-center justify-center gap-2 text-xs sm:text-sm px-3 py-3"><UserRound className="w-4 h-4" />{uiText(" Kelola akun")}</button>
    </div>
    <section className="about-developer rounded-3xl overflow-hidden border border-[#C8D8C7] bg-[#E9F0E7] text-center p-5 sm:p-7" aria-labelledby="developer-name">
      <div className="about-mascot mx-auto relative w-48 h-48 sm:w-56 sm:h-56">
        <div className="about-mascot-halo" aria-hidden="true" />
        <img src="/about/salim-mascot.webp" alt="Ilustrasi karakter 3D anak laki-laki menyapa" className="about-mascot-image relative w-full h-full object-contain" width="320" height="480" loading="lazy" />
        <div className="about-mascot-shadow" aria-hidden="true" />
      </div>
      <p className="text-xs font-semibold tracking-wide text-[#56655D]">{uiText("Pengembang Lentera Ibrahim")}</p>
      <h2 id="developer-name" className="mt-1 text-xl sm:text-2xl font-extrabold text-[#1B5E4B]">Salim bin Ibrahim</h2>
      <p className="text-sm text-[#43524B] mt-1">{uiText("Putra ke-4 dari Ibrahim Sinambela")}</p>
    </section>
  </div>
); };
