import { useUiText } from '../services/UiLanguageContext';
import React, { useState } from 'react';
import { CustomModuleIcon } from './MenuIcons';
import {
  ArrowLeft,
  Check,
  Cloud,
  Copy,
  Globe,
  Heart,
  BookOpen,
  Palette,
  Share2,
  Trash2,
} from 'lucide-react';
import { CITIES, PRAYER_METHODS } from '../data/constants';
import { OFFLINE_QURAN_SURAHS } from '../data/quranData';
import type { CityInfo, PastelTheme, PrayerMethod, UiLanguage, UserProgress, UserSettings } from '../types';
import { ModalBase } from './AppModals';

export const PASTEL_THEMES: { id: PastelTheme; label: string; bg: string; swatch: string; border: string }[] = [
  { id: 'sand', label: 'Krem Pasir', bg: '#F4EFE6', swatch: '#F4EFE6', border: '#D8CEB7' },
  { id: 'mint', label: 'Mint Lembut', bg: '#EDF5F1', swatch: '#EDF5F1', border: '#BDD7CB' },
  { id: 'sky', label: 'Langit Hangat', bg: '#EEF3F7', swatch: '#EEF3F7', border: '#C0D0DE' },
  { id: 'rose', label: 'Mawar Lembut', bg: '#F8F0F0', swatch: '#F8F0F0', border: '#E1C5C5' },
];

interface SettingsViewProps {
  progress: UserProgress;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  activeCity: CityInfo;
  activeMethod: PrayerMethod;
  onSelectCity: (cityId: string) => void;
  onRequestGps: () => Promise<boolean>;
  detectingGps: boolean;
  gpsStatus: string | null;
  onOpenLogin: () => void;
  onResetAll: () => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  progress,
  onUpdateSettings,
  activeCity, activeMethod, onSelectCity, onRequestGps, detectingGps, gpsStatus,
  onOpenLogin,
  onResetAll,
  onToast,
  onBack,
}) => {
  const uiText = useUiText();
  const [confirmReset, setConfirmReset] = useState(false);
  const { settings } = progress;

  const handleLanguageChange = (lang: UiLanguage) => {
    onUpdateSettings({ language: lang });
    onToast(lang === 'ms' ? 'Bahasa Melayu aktif' : 'Bahasa Indonesia aktif');
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline mb-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Beranda")}</button>
        <h1 className="text-2xl font-extrabold text-[#1C2B25] tracking-tight">{uiText("Pengaturan")}</h1>
        <p className="text-sm text-[#56655D]">{uiText("Sesuaikan bahasa, tema latar pastel, lokasi jadwal sholat, tampilan huruf Arab, dan penyimpanan data.")}</p>
      </div>

      {/* Language & Prayer Method */}
      <section className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#1B5E4B]" />
          <h2 className="text-sm font-extrabold text-[#1C2B25]">{uiText("Bahasa & Jadwal Sholat")}</h2>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#56655D]">{uiText("Bahasa Antarmuka")}</div>
          <p className="text-[11px] text-[#56655D]">{uiText("Bahasa menu dan tombol. Terjemahan Al-Qur’an dan materi tetap dalam bahasa aslinya.")}</p>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'id' as const, label: 'Indonesia', sub: 'Bahasa Indonesia' },
              { id: 'ms' as const, label: 'Melayu', sub: 'Bahasa Melayu' },
            ].map((lang) => {
              const active = settings.language === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => handleLanguageChange(lang.id)}
                  aria-pressed={active}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1B5E4B] border-[#1B5E4B] text-white shadow-xs'
                      : 'bg-white border-[#E6DEC8] text-[#1C2B25] hover:border-[#1B5E4B]/50'
                  }`}
                >
                  <div className="text-sm font-extrabold">{uiText(lang.label)}</div>
                  <div className={`text-[11px] mt-0.5 ${active ? 'text-[#FDE68A]' : 'text-[#56655D]'}`}>
                    {lang.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E6DEC8]">
          <div>
            <label className="block text-xs font-semibold text-[#56655D] mb-1">{uiText("Kota")}</label>
            <select
              value={settings.locationMode === 'auto' ? 'auto' : settings.cityId}
              onChange={(e) => e.target.value === 'auto' ? void onRequestGps() : onSelectCity(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E6DEC8] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#1B5E4B]"
            >
              <option value="auto">{uiText("Lokasi otomatis (GPS)")}</option>
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.country})
                </option>
              ))}
            </select>
            <button type="button" className="mt-2 text-xs font-bold text-[#1B5E4B] underline" disabled={detectingGps} onClick={() => void onRequestGps()}>{uiText(detectingGps ? 'Mendeteksi lokasi…' : 'Gunakan lokasi perangkat')}</button>
            <p className="text-xs text-[#56655D] mt-1">{activeCity.id === 'unconfirmed' ? uiText('Lokasi belum dipilih') : activeCity.name + ' · ' + activeCity.country + (activeCity.accuracy !== undefined ? ` · ±${activeCity.accuracy} m` : '')}</p>
            {gpsStatus && <p role="status" className="text-xs text-[#8A4720] mt-1">{uiText(gpsStatus)}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#56655D] mb-1">{uiText("Metode Perhitungan")}</label>
            <select
              value={settings.methodAuto === false ? activeMethod : "auto"}
              onChange={(e) => onUpdateSettings(e.target.value === "auto" ? { methodAuto: true } : { method: e.target.value as PrayerMethod, methodAuto: false })}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E6DEC8] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#1B5E4B]"
            >
              <option value="auto">{uiText("Otomatis sesuai lokasi (")}{PRAYER_METHODS.find(pm => pm.id === activeMethod)?.shortLabel})</option>
              {PRAYER_METHODS.map((pm) => (
                <option key={pm.id} value={pm.id}>
                  {uiText(pm.label)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Pastel Background Theme Picker */}
      <section className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-5 space-y-3.5">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-[#1B5E4B]" />
          <h2 className="text-sm font-extrabold text-[#1C2B25]">Tema Latar Pastel</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {PASTEL_THEMES.map((theme) => {
            const active = settings.pastelTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => {
                  onUpdateSettings({ pastelTheme: theme.id });
                  onToast(`Tema latar diubah ke ${theme.label}`);
                }}
                className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer space-y-2 ${
                  active ? 'border-[#1B5E4B] shadow-xs bg-white' : 'border-[#E6DEC8] bg-white/60 hover:border-[#1B5E4B]/40'
                }`}
              >
                <div
                  className="h-9 w-full rounded-xl border flex items-center justify-center"
                  style={{ backgroundColor: theme.swatch, borderColor: theme.border }}
                >
                  {active && (
                    <span className="w-5 h-5 rounded-full bg-[#1B5E4B] text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <div className="text-xs font-extrabold text-[#1C2B25]">{uiText(theme.label)}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Display & Feedback */}
      <section className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-5 space-y-4">
        <h2 className="text-sm font-extrabold text-[#1C2B25]">{uiText("Tampilan & Pengalaman Belajar")}</h2>

        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-[#1C2B25]">{uiText("Ukuran Huruf Arab")}</div>
            <div className="text-xs text-[#56655D]">Berlaku pada mushaf Al-Qur&apos;an.</div>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-[#EFE9DA]">
            {(['sm', 'md', 'lg'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onUpdateSettings({ arabicSize: sz })}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  settings.arabicSize === sz ? 'bg-[#FCF9F2] text-[#1B5E4B] shadow-xs' : 'text-[#56655D]'
                }`}
              >
                {sz === 'sm' ? 'Kecil' : sz === 'md' ? 'Sedang' : 'Besar'}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 pt-3 border-t border-[#E6DEC8] cursor-pointer">
          <div>
            <div className="text-sm font-semibold text-[#1C2B25]">{uiText("Efek Suara Perayaan")}</div>
            <div className="text-xs text-[#56655D]">{uiText("Nada ringan saat menyelesaikan latihan & kuis.")}</div>
          </div>
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
            className="w-5 h-5 accent-[#1B5E4B] cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-3 pt-3 border-t border-[#E6DEC8] cursor-pointer">
          <div>
            <div className="text-sm font-semibold text-[#1C2B25]">Animasi Konfeti</div>
            <div className="text-xs text-[#56655D]">{uiText("Tampilkan animasi saat latihan selesai.")}</div>
          </div>
          <input
            type="checkbox"
            checked={settings.confettiEnabled}
            onChange={(e) => onUpdateSettings({ confettiEnabled: e.target.checked })}
            className="w-5 h-5 accent-[#1B5E4B] cursor-pointer"
          />
        </label>
      </section>

      {/* Local Profile & Data */}
      <section className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-5 space-y-3">
        <div className="flex items-start gap-3">
          <Cloud className="w-5 h-5 text-[#1B5E4B] shrink-0 mt-0.5" />
          <div className="space-y-1 flex-1">
            <h2 className="text-sm font-extrabold text-[#1C2B25]">{uiText("Profil & Penyimpanan Data")}</h2>
            <p className="text-xs text-[#56655D] leading-relaxed">{uiText("Riwayat belajar, penanda bacaan, dzikir, dan qadha tersimpan di perangkat ini.")}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenLogin}
          className="px-4 py-2 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer"
        >{uiText("Kelola Profil")}</button>
      </section>

      {/* Reset Progress */}
      <section className="rounded-2xl bg-rose-50/70 border border-rose-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-extrabold text-rose-800">{uiText("Hapus riwayat belajar")}</h2>
          <p className="text-xs text-rose-700/85">{uiText("Menghapus poin, penanda bacaan, riwayat dzikir, dan jadwal qadha di perangkat ini.")}</p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />{uiText(" Hapus")}</button>
      </section>

      <ModalBase open={confirmReset} onClose={() => setConfirmReset(false)} title={uiText("Hapus riwayat belajar?")} maxWidth="max-w-sm">
        <p className="text-sm text-[#43524B] leading-relaxed mb-5">{uiText("Poin, penanda bacaan, riwayat dzikir, dan jadwal qadha akan dihapus dari perangkat ini. Tindakan ini tidak dapat dibatalkan.")}</p>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => setConfirmReset(false)}
            className="flex-1 py-2.5 rounded-xl bg-[#EFE9DA] text-[#1C2B25] text-xs font-bold cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              onResetAll();
              setConfirmReset(false);
            }}
            className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
          >{uiText("Ya, hapus")}</button>
        </div>
      </ModalBase>
    </div>
  );
};

export const SupportView: React.FC<{ onToast: (msg: string) => void; onBack: () => void }> = ({
  onToast,
  onBack,
}) => {
  const uiText = useUiText();
  const [showTranslation, setShowTranslation] = useState(false);
  const alFatihah = OFFLINE_QURAN_SURAHS[1];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      onToast('Tautan aplikasi berhasil disalin');
    } catch {
      onToast('Tautan belum dapat disalin. Salin alamat dari bilah browser.');
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Lentera Ibrahim',
      text: 'Teman ibadah dan belajar Islam gratis. Mari doakan almarhum Ibrahim Sinambela bin Udin Sinambela.',
      url: window.location.origin,
    };
    if (!navigator.share) {
      await handleCopy();
      return;
    }
    try {
      await navigator.share(shareData);
    } catch (error) {
      if (!(error instanceof Error) || error.name !== 'AbortError') {
        onToast('Belum dapat dibagikan. Gunakan Salin Tautan.');
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-5">
      <header>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline mb-2 min-h-8 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />{uiText(" Kembali ke Beranda")}</button>
        <div className="flex items-center gap-3">
          <CustomModuleIcon iconKey="support" alt="" className="w-10 h-10 rounded-xl shrink-0" />
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1C2B25] tracking-tight">Dukung Kami</h1>
        </div>
      </header>

      <section aria-labelledby="memorial-name" className="rounded-3xl bg-gradient-to-br from-[#16493D] to-[#246D58] text-[#FCF9F2] p-5 sm:p-8 shadow-sm text-center relative overflow-hidden">
        <div className="border border-[#E8CE8B]/35 rounded-[1.25rem] px-4 py-6 sm:px-8 sm:py-8">
          <div className="flex items-center justify-center gap-3 text-[#E8CE8B] mb-4" aria-hidden="true">
            <span className="w-10 sm:w-16 border-t border-[#E8CE8B]/55" />
            <Heart className="w-5 h-5" strokeWidth={1.6} />
            <span className="w-10 sm:w-16 border-t border-[#E8CE8B]/55" />
          </div>
          <p className="text-[11px] sm:text-xs font-semibold tracking-wide text-[#F4DFA6]">Untuk almarhum ayahanda tercinta</p>
          <h2 id="memorial-name" className="font-serif text-[clamp(1.65rem,5.7vw,2.5rem)] leading-[1.19] font-semibold mt-2">
            Ibrahim Sinambela
            <span className="block mt-1 text-[clamp(1.05rem,3.8vw,1.4rem)] font-normal text-[#F4DFA6]">bin Udin Sinambela</span>
          </h2>
          <div className="mx-auto mt-5 mb-4 w-12 border-t border-[#E8CE8B]/65" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-[#F7F3E8] max-w-lg mx-auto">{uiText("Lentera Ibrahim dibangun dengan ikhlas dan dapat digunakan gratis, tanpa imbalan materi.")}</p>
          <p className="mt-3 text-sm leading-relaxed font-medium text-[#F4DFA6] max-w-lg mx-auto">
            Jika aplikasi ini bermanfaat, mohon bacakan Surah Al-Fatihah dan doakan beliau sebagai bentuk terima kasih.
          </p>
        </div>
      </section>

      <section aria-labelledby="fatihah-heading" className="rounded-3xl border border-[#DAD3BC] bg-[#FCF9F2] p-5 sm:p-7 shadow-sm">
        <div className="flex items-start justify-between gap-3 flex-wrap pb-4 border-b border-[#E6DEC8]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#E3EFEA] text-[#1B5E4B] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="fatihah-heading" className="text-base sm:text-lg font-extrabold text-[#1C2B25] leading-snug">Surah Al-Fatihah</h2>
              <p className="text-xs text-[#56655D] mt-0.5">Al-Qur&apos;an · 7 ayat</p>
            </div>
          </div>
          <button type="button"
            aria-pressed={showTranslation}
            onClick={() => setShowTranslation(value => !value)}
            className={`min-h-10 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer transition-colors shrink-0 ${showTranslation ? 'bg-[#E3EFEA] border-[#A9CABE] text-[#1B5E4B]' : 'bg-[#F4EFE6] border-[#E6DEC8] text-[#56655D] hover:bg-[#E3EFEA]'}`}
          >
            {uiText(showTranslation ? 'Sembunyikan arti' : 'Lihat terjemahan')}
          </button>
        </div>

        <div className="divide-y divide-[#E6DEC8]/80">
          {alFatihah.map(ayah => (
            <div key={ayah.numberInSurah} className="py-2.5 sm:py-3">
              <p lang="ar" dir="rtl" className="font-arabic text-[clamp(1.65rem,5.8vw,2rem)] text-[#1B5E4B] leading-[2.05] text-right">
                {ayah.arabic.slice(0, ayah.arabic.lastIndexOf(' '))}{' '}
                <span className="whitespace-nowrap">
                  {ayah.arabic.slice(ayah.arabic.lastIndexOf(' ') + 1)}{' '}
                  <span className="inline-flex items-center justify-center align-middle w-6 h-6 text-[13px] leading-none text-[#80662D] border border-[#CDBB88] rounded-full mx-1 tabular-nums" aria-label={`Ayat ${ayah.numberInSurah}`}>
                    {ayah.numberInSurah.toLocaleString('ar-EG')}
                  </span>
                </span>
              </p>
              {showTranslation && (
                <p className="text-xs sm:text-sm leading-relaxed mt-1 text-[#56655D]">{ayah.translation}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="memorial-prayer" className="rounded-3xl border border-[#DAD3BC] bg-[#FCF9F2] p-5 sm:p-7 text-center space-y-3 shadow-sm">
        <h2 id="memorial-prayer" className="text-base sm:text-lg font-extrabold text-[#1C2B25]">Doa untuk almarhum</h2>
        <p lang="ar" dir="rtl" className="font-arabic text-[clamp(1.55rem,5.2vw,2rem)] text-[#1B5E4B] leading-[2]">
          اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ
        </p>
        <p className="text-sm text-[#56655D] leading-relaxed max-w-lg mx-auto">
          Ya Allah, ampunilah beliau, rahmatilah beliau, berilah keselamatan kepadanya, dan maafkanlah beliau.
        </p>
        <p className="text-sm text-[#43524B] leading-relaxed max-w-lg mx-auto">
          Semoga Allah melapangkan dan menerangi kuburnya, serta menempatkan beliau di tempat terbaik di sisi-Nya. Semoga setiap ilmu yang bermanfaat dari Lentera Ibrahim menjadi amal jariyah. Amin ya Rabbal &apos;alamin.
        </p>
        <div className="pt-3 border-t border-[#E6DEC8]">
          <p className="text-sm font-extrabold text-[#1B5E4B]">Jazakumullahu khairan katsiran.</p>
          <p className="mt-1 text-xs leading-relaxed text-[#56655D]">Terima kasih atas ketulusan doa yang Anda panjatkan untuk ayahanda kami.</p>
        </div>
      </section>

      <div className="rounded-2xl border border-[#E6DEC8] bg-[#FCF9F2] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3">
        <p className="text-xs text-[#56655D] leading-relaxed flex-1">{uiText("Jika berkenan, bagikan Lentera Ibrahim agar semakin banyak orang memperoleh manfaat.")}</p>
        <div className="grid grid-cols-2 sm:flex gap-2">
          <button type="button" onClick={handleShare} className="inline-flex items-center justify-center gap-1.5 min-h-10 px-3 py-2 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer">
            <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />{uiText(" Bagikan")}</button>
          <button type="button" onClick={handleCopy} className="inline-flex items-center justify-center gap-1.5 min-h-10 px-3 py-2 rounded-xl bg-[#EFE9DA] hover:bg-[#E6DEC8] text-[#1C2B25] text-xs font-bold cursor-pointer">
            <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />{uiText(" Salin tautan")}</button>
        </div>
      </div>
    </div>
  );
};
