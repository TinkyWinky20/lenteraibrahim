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

export const AboutView: React.FC<Props> = ({ onBack, onProgress, onAccount }) => {
  const uiText = useUiText();
  return (
    <article className="about-page" aria-labelledby="about-title">
      <button type="button" onClick={onBack} className="about-back">
        <ArrowLeft size={17} aria-hidden="true" />{uiText("Kembali ke Beranda")}
      </button>

      <header className="about-intro">
        <img src={BRAND_LOGO_PATH} alt="Lentera Ibrahim" className="about-brand" />
        <h1 id="about-title">{uiText("Tentang Lentera Ibrahim")}</h1>
        <p className="about-lead">{uiText("Lentera Ibrahim adalah aplikasi belajar dan teman ibadah sehari-hari yang dibangun untuk membantu siapa saja mendekat kepada Allah melalui ilmu yang bermanfaat. Di dalamnya tersedia Al-Qur’an, latihan hafalan, Iqra dan tajwid, doa, zikir, hadis, kisah nabi, kisah sahabat dan panduan ibadah.")}</p>
        <p className="about-free"><Heart size={16} aria-hidden="true" />{uiText("Gratis, tanpa iklan dan langganan")}</p>
      </header>

      <section className="about-section about-dedication">
        <h2>{uiText("Sebuah doa untuk ayahanda")}</h2>
        <p>{uiText("Aplikasi ini dipersembahkan sebagai amal jariyah untuk almarhum")} <strong>Ibrahim Sinambela bin Udin Sinambela.</strong> {uiText("Semoga ilmu dan manfaat yang mengalir melalui Lentera Ibrahim menjadi kebaikan yang terus berlanjut. Mohon doakan beliau dan bacakan Al-Fatihah.")}</p>
      </section>

      <section className="about-section">
        <h2 className="about-source-heading"><BookOpen size={21} aria-hidden="true" />{uiText("Sumber pembelajaran & layanan")}</h2>
        <ul className="about-sources">
          {sources.map(source => (
            <li key={source.title}>
              {source.url ? (
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="about-source-link">
                  {uiText(source.title)}<ExternalLink size={13} aria-hidden="true" />
                </a>
              ) : <h3>{uiText(source.title)}</h3>}
              <p>{uiText(source.detail)}</p>
            </li>
          ))}
        </ul>
        <p className="about-note"><Info size={16} aria-hidden="true" />{uiText("Materi merupakan sarana belajar. Untuk persoalan agama yang membutuhkan penjelasan lebih lanjut, silakan merujuk pada ulama atau guru yang terpercaya.")}</p>
      </section>

      <nav className="about-actions" aria-label={uiText("Riwayat belajar dan akun")}>
        <button type="button" onClick={onProgress} className="about-action"><ChartNoAxesCombined size={18} aria-hidden="true" />{uiText("Riwayat belajar")}</button>
        <button type="button" onClick={onAccount} className="about-action"><UserRound size={18} aria-hidden="true" />{uiText("Kelola akun")}</button>
      </nav>

      <section className="about-developer" aria-labelledby="developer-name">
        <div className="about-developer-layout">
          <img src="/about/salim-mascot-large.webp" alt="Ilustrasi karakter 3D anak laki-laki menyapa" className="about-mascot-image" width="640" height="960" loading="lazy" />
          <div className="about-developer-copy">
            <p className="about-developer-role">{uiText("Pengembang Lentera Ibrahim")}</p>
            <h2 id="developer-name">Salim bin Ibrahim</h2>
            <p className="about-developer-relation">{uiText("Putra ke-4 dari Ibrahim Sinambela")}</p>
          </div>
        </div>
      </section>
    </article>
  );
};
