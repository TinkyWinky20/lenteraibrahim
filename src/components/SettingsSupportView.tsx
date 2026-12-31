import React, { useState } from 'react';
import { CustomModuleIcon } from './MenuIcons';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  CreditCard,
  Globe,
  Heart,
  Palette,
  QrCode,
  Share2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { CITIES, PRAYER_METHODS } from '../data/constants';
import { isFirebaseConfigured } from '../services/firebaseAdapter';
import type { PastelTheme, PrayerMethod, UiLanguage, UserProgress, UserSettings } from '../types';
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
  onOpenLogin: () => void;
  onResetAll: () => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  progress,
  onUpdateSettings,
  onOpenLogin,
  onResetAll,
  onToast,
  onBack,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const { settings } = progress;
  const firebaseReady = isFirebaseConfigured();

  const handleLanguageChange = (lang: UiLanguage) => {
    const autoMethod: PrayerMethod = lang === 'ms' ? 'jakim' : 'kemenag';
    onUpdateSettings({ language: lang, method: autoMethod });
    onToast(
      lang === 'ms'
        ? 'Bahasa Melayu aktif · Metode sholat otomatis JAKIM'
        : 'Bahasa Indonesia aktif · Metode sholat otomatis Kemenag RI'
    );
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline mb-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
        </button>
        <h1 className="text-2xl font-extrabold text-[#1C2B25] tracking-tight">Pengaturan</h1>
        <p className="text-sm text-[#56655D]">
          Sesuaikan bahasa, tema latar pastel, lokasi jadwal sholat, tampilan huruf Arab, dan penyimpanan data.
        </p>
      </div>

      {/* Language & Prayer Method */}
      <section className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#1B5E4B]" />
          <h2 className="text-sm font-extrabold text-[#1C2B25]">Bahasa &amp; Jadwal Sholat</h2>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#56655D]">Bahasa Antarmuka</div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'id' as const, label: 'Indonesia', sub: 'Otomatis Kemenag RI' },
              { id: 'ms' as const, label: 'Melayu', sub: 'Otomatis JAKIM Malaysia' },
            ].map((lang) => {
              const active = settings.language === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => handleLanguageChange(lang.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1B5E4B] border-[#1B5E4B] text-white shadow-xs'
                      : 'bg-white border-[#E6DEC8] text-[#1C2B25] hover:border-[#1B5E4B]/50'
                  }`}
                >
                  <div className="text-sm font-extrabold">{lang.label}</div>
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
            <label className="block text-xs font-semibold text-[#56655D] mb-1">Kota</label>
            <select
              value={settings.cityId}
              onChange={(e) => onUpdateSettings({ cityId: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E6DEC8] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#1B5E4B]"
            >
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.country})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#56655D] mb-1">Metode Perhitungan</label>
            <select
              value={settings.method}
              onChange={(e) => onUpdateSettings({ method: e.target.value as PrayerMethod })}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E6DEC8] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#1B5E4B]"
            >
              {PRAYER_METHODS.map((pm) => (
                <option key={pm.id} value={pm.id}>
                  {pm.label}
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
                <div className="text-xs font-extrabold text-[#1C2B25]">{theme.label}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Display & Feedback */}
      <section className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-5 space-y-4">
        <h2 className="text-sm font-extrabold text-[#1C2B25]">Tampilan &amp; Pengalaman Belajar</h2>

        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-[#1C2B25]">Ukuran Huruf Arab</div>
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
            <div className="text-sm font-semibold text-[#1C2B25]">Efek Suara Perayaan</div>
            <div className="text-xs text-[#56655D]">Nada ringan saat menyelesaikan latihan &amp; kuis.</div>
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
            <div className="text-xs text-[#56655D]">Tampilkan konfeti emas pada popup hasil 3D.</div>
          </div>
          <input
            type="checkbox"
            checked={settings.confettiEnabled}
            onChange={(e) => onUpdateSettings({ confettiEnabled: e.target.checked })}
            className="w-5 h-5 accent-[#1B5E4B] cursor-pointer"
          />
        </label>
      </section>

      {/* Cloud Sync Readiness */}
      <section className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-5 space-y-3">
        <div className="flex items-start gap-3">
          <Cloud className="w-5 h-5 text-[#1B5E4B] shrink-0 mt-0.5" />
          <div className="space-y-1 flex-1">
            <h2 className="text-sm font-extrabold text-[#1C2B25]">Penyimpanan &amp; Sinkronisasi Cloud</h2>
            <p className="text-xs text-[#56655D] leading-relaxed">
              {firebaseReady
                ? 'Firebase Auth & Firestore siap digunakan untuk sinkronisasi lintas perangkat.'
                : 'Mode tamu aktif: XP, level, penanda bacaan, riwayat dzikir, jadwal qadha, dan posisi panduan tersimpan aman di localStorage. Arsitektur adapter Firebase Auth & Firestore sudah siap dipasang.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenLogin}
          className="px-4 py-2 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer"
        >
          Kelola Akun
        </button>
      </section>

      {/* Reset Progress */}
      <section className="rounded-2xl bg-rose-50/70 border border-rose-200 p-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-extrabold text-rose-800">Reset Progres Lokal</h2>
          <p className="text-xs text-rose-700/85">Menghapus XP, level, bookmark, riwayat dzikir, dan jadwal qadha di perangkat ini.</p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" /> Reset
        </button>
      </section>

      <ModalBase open={confirmReset} onClose={() => setConfirmReset(false)} title="Konfirmasi Reset Data" maxWidth="max-w-sm">
        <p className="text-sm text-[#43524B] leading-relaxed mb-5">
          Semua progres lokal (XP, level, bookmark, riwayat dzikir, dan jadwal qadha) akan dikembalikan ke awal. Tindakan ini tidak dapat dibatalkan.
        </p>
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
          >
            Ya, Reset
          </button>
        </div>
      </ModalBase>
    </div>
  );
};

export const SupportView: React.FC<{ onToast: (msg: string) => void; onBack: () => void }> = ({
  onToast,
  onBack,
}) => {
  const handleCopy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // ignore
    }
    onToast(`${label} berhasil disalin`);
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Lentera Ibrahim',
      text: 'Teman ibadah & belajar Islam harian gratis tanpa iklan dan langganan.',
      url: window.location.origin,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard.writeText(window.location.origin);
      onToast('Tautan aplikasi disalin untuk dibagikan');
    } catch {
      onToast('Tautan siap dibagikan');
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline mb-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
        </button>
        <div className="flex items-center gap-3 mt-1">
          <CustomModuleIcon iconKey="support" alt="Support" className="w-11 h-11 rounded-2xl shadow-xs" />
          <div>
            <h1 className="text-2xl font-extrabold text-[#1C2B25] tracking-tight leading-tight">Dukung Lentera Ibrahim</h1>
            <p className="text-sm text-[#56655D]">Komitmen kami: Gratis Tanpa Iklan &amp; Langganan untuk seluruh umat.</p>
          </div>
        </div>
      </div>

      {/* Commitment Card */}
      <div className="rounded-3xl bg-gradient-to-br from-[#1B5E4B] to-[#246D58] text-white p-6 sm:p-7 space-y-3 shadow-md">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#FDE68A] text-xs font-extrabold">
          <ShieldCheck className="w-4 h-4" /> Gratis Tanpa Iklan &amp; Langganan
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
          Menjaga Ibadah Tetap Tenang Tanpa Gangguan Iklan
        </h2>
        <p className="text-sm text-white/85 leading-relaxed">
          Lentera Ibrahim dibangun untuk memudahkan membaca Al-Qur&apos;an, berdzikir, dan mempelajari ilmu Islam harian tanpa biaya berlangganan maupun pop-up iklan.
        </p>
      </div>

      {/* Donation Info Placeholders */}
      <div className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-[#1C2B25]">Saluran Dukungan Operasional (Opsional)</h3>
            <p className="text-xs text-[#56655D]">
              Nomor di bawah merupakan contoh/placeholder — silakan ganti dengan data resmi sebelum dipublikasikan.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#FEF9C3] border border-[#FDE047] text-[10px] font-extrabold text-[#854D0E]">
            Placeholder Info
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="rounded-2xl bg-[#F4EFE6] border border-[#E6DEC8] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-[#1B5E4B]">
              <CreditCard className="w-4 h-4" />
              <span className="text-xs font-extrabold">Transfer Bank (Contoh)</span>
            </div>
            <div>
              <div className="text-[11px] text-[#56655D]">Bank Syariah Indonesia (BSI)</div>
              <div className="text-lg font-extrabold text-[#1C2B25] tabular-nums tracking-wide">
                7000 0000 0000
              </div>
              <div className="text-xs text-[#56655D]">a.n. Lentera Ibrahim (Placeholder)</div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('700000000000', 'Nomor rekening contoh')}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white border border-[#E6DEC8] hover:bg-[#EFE9DA] text-xs font-bold text-[#1C2B25] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Salin Nomor Rekening
            </button>
          </div>

          <div className="rounded-2xl bg-[#F4EFE6] border border-[#E6DEC8] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-[#1B5E4B]">
              <QrCode className="w-4 h-4" />
              <span className="text-xs font-extrabold">E-Wallet / QRIS (Contoh)</span>
            </div>
            <div>
              <div className="text-[11px] text-[#56655D]">DANA / GoPay / ShopeePay</div>
              <div className="text-lg font-extrabold text-[#1C2B25] tabular-nums tracking-wide">
                0800 0000 0000
              </div>
              <div className="text-xs text-[#56655D]">QRIS: Slot gambar resmi (Placeholder)</div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('080000000000', 'Nomor e-wallet contoh')}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white border border-[#E6DEC8] hover:bg-[#EFE9DA] text-xs font-bold text-[#1C2B25] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Salin Nomor E-Wallet
            </button>
          </div>
        </div>
      </div>

      {/* Prayer & Share Card */}
      <div className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-[#1C2B25]">Doa untuk Para Pendukung</h3>
            <p className="text-xs text-[#56655D]">Jazakumullahu khairan katsiran atas setiap kebaikan.</p>
          </div>
        </div>

        <p className="font-arabic text-right text-2xl text-[#1C2B25] leading-[2.1]">
          جَزَاكُمُ اللَّهُ خَيْرًا كَثِيرًا وَبَارَكَ اللَّهُ فِيكُمْ
        </p>
        <p className="text-xs text-[#43524B] leading-relaxed">
          Semoga Allah membalas dengan kebaikan yang berlimpah, melapangkan rezeki, menyehatkan keluarga, dan menjadikan setiap ayat serta ilmu yang diamalkan sebagai amal jariyah.
        </p>

        <ul className="space-y-2 text-xs sm:text-sm text-[#43524B]">
          {[
            'Bagikan Lentera Ibrahim kepada keluarga, sahabat, atau majelis taklim.',
            'Gunakan secara rutin sebagai teman dzikir dan murajaah harian.',
          ].map((line, i) => (
            <li key={i} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1B5E4B] shrink-0 mt-0.5" />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer"
          >
            <Share2 className="w-4 h-4" /> Bagikan Aplikasi
          </button>
          <button
            type="button"
            onClick={() => handleCopy(window.location.origin, 'Tautan aplikasi')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EFE9DA] hover:bg-[#E6DEC8] text-[#1C2B25] text-xs font-bold cursor-pointer"
          >
            <Copy className="w-4 h-4" /> Salin Tautan
          </button>
        </div>
      </div>
    </div>
  );
};
