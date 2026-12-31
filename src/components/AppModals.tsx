import React, { useState } from 'react';
import { X, CheckCircle2, Cloud, Calendar, Smartphone, Share, PlusSquare, Sparkles } from 'lucide-react';
import { CHANGELOG_ITEMS } from '../data/constants';
import type { UserAccount, PrayerTimesData } from '../types';
import { isFirebaseConfigured } from '../services/firebaseAdapter';

interface ModalBaseProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export const ModalBase: React.FC<ModalBaseProps> = ({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-lg',
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D211B]/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} max-h-[88vh] flex flex-col rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] shadow-2xl overflow-hidden animate-popup-spring`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6DEC8]">
          <h3 className="text-lg font-bold text-[#1C2B25]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-[#56655D] hover:bg-[#EFE9DA] transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto custom-scroll">{children}</div>
      </div>
    </div>
  );
};

export const ChangelogModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => (
  <ModalBase open={open} onClose={onClose} title="Apa yang Baru di Lentera Ibrahim">
    {CHANGELOG_ITEMS.map((item) => (
      <div key={item.version} className="space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#1B5E4B] text-white">
            v{item.version}
          </span>
          <span className="text-xs font-medium text-[#56655D]">{item.date}</span>
        </div>
        <h4 className="text-base font-bold text-[#1C2B25]">{item.title}</h4>
        <ul className="space-y-2.5">
          {item.highlights.map((hl, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm text-[#43524B] leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-[#1B5E4B] shrink-0 mt-0.5" />
              <span>{hl}</span>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </ModalBase>
);

export const HijriCalendarModal: React.FC<{
  open: boolean;
  onClose: () => void;
  prayerData: PrayerTimesData;
  onOpenRamadhan: () => void;
}> = ({ open, onClose, prayerData, onOpenRamadhan }) => {
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  return (
    <ModalBase open={open} onClose={onClose} title="Kalender Hijriyah">
      <div className="rounded-2xl bg-gradient-to-br from-[#1B5E4B] to-[#246D58] text-white p-5 mb-5 flex items-center justify-between">
        <div>
          <div className="text-xs text-[#FDE68A] font-medium">Bulan Hijriyah Aktif</div>
          <div className="text-2xl font-extrabold mt-0.5">
            {prayerData.hijriDay} {prayerData.hijriMonthName} {prayerData.hijriYear} H
          </div>
          <div className="text-xs text-white/80 mt-1">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
        </div>
        <Calendar className="w-10 h-10 text-[#FDE68A]" />
      </div>

      <div className="grid grid-cols-7 gap-2 mb-5">
        {days.map((d) => {
          const isToday = d === prayerData.hijriDay;
          const isSunnah = d === 13 || d === 14 || d === 15;
          return (
            <div
              key={d}
              className={`h-10 rounded-xl flex flex-col items-center justify-center text-sm font-semibold tabular-nums border ${
                isToday
                  ? 'bg-[#EAB308] text-[#1C2B25] border-[#CA8A04] font-extrabold'
                  : isSunnah
                  ? 'bg-[#E3EFEA] text-[#1B5E4B] border-[#B7D7C8]'
                  : 'bg-[#F4EFE6] text-[#1C2B25] border-[#E6DEC8]'
              }`}
              title={isSunnah ? 'Puasa Ayyamul Bidh' : undefined}
            >
              {d}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6DEC8]">
        <div className="flex items-center gap-3 text-xs text-[#56655D]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#EAB308]" /> Hari ini
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#E3EFEA] border border-[#B7D7C8]" /> Ayyamul Bidh
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenRamadhan();
          }}
          className="text-xs font-bold text-[#1B5E4B] hover:underline cursor-pointer"
        >
          Kelola Jadwal Qadha →
        </button>
      </div>
    </ModalBase>
  );
};

export const LoginModal: React.FC<{
  open: boolean;
  onClose: () => void;
  user: UserAccount;
  onSignIn: (name: string, email: string) => void;
  onSignOut: () => void;
}> = ({ open, onClose, user, onSignIn, onSignOut }) => {
  const [name, setName] = useState(user.provider === 'guest' && user.name !== 'Tamu' ? user.name : '');
  const [email, setEmail] = useState(user.email);
  const firebaseReady = isFirebaseConfigured();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSignIn(name.trim(), email.trim());
    onClose();
  };

  return (
    <ModalBase open={open} onClose={onClose} title={user.name !== 'Tamu' ? 'Akun & Sinkronisasi' : 'Masuk ke Lentera Ibrahim'}>
      <div className="rounded-2xl bg-[#E3EFEA] border border-[#B7D7C8] p-4 mb-5 flex items-start gap-3">
        <Cloud className="w-5 h-5 text-[#1B5E4B] shrink-0 mt-0.5" />
        <div className="text-xs text-[#1C2B25] leading-relaxed">
          <p className="font-bold">
            {firebaseReady ? 'Firebase Auth & Firestore Aktif' : 'Mode Tamu Otomatis (Siap Sinkronisasi Firebase)'}
          </p>
          <p className="text-[#43524B] mt-0.5">
            Progres belajar, XP, penanda bacaan, dan jadwal qadha saat ini disimpan aman di perangkat Anda (localStorage) dan siap disinkronkan ke cloud saat akun Firebase dihubungkan.
          </p>
        </div>
      </div>

      {user.name !== 'Tamu' ? (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#F4EFE6] border border-[#E6DEC8] p-4">
            <div className="text-sm font-bold text-[#1C2B25]">{user.name}</div>
            <div className="text-xs text-[#56655D] mt-0.5">{user.email || 'Profil lokal perangkat'}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              onSignOut();
              onClose();
            }}
            className="w-full py-2.5 rounded-xl text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
          >
            Keluar ke Mode Tamu
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1C2B25] mb-1.5">Nama Panggilan</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Ahmad"
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6DEC8] text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E4B]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1C2B25] mb-1.5">Email (Opsional)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6DEC8] text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E4B]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl text-sm font-bold text-white bg-[#1B5E4B] hover:bg-[#154A3B] transition-colors cursor-pointer"
          >
            Simpan Profil & Lanjutkan
          </button>
        </form>
      )}
    </ModalBase>
  );
};

export const InstallGuideModal: React.FC<{ open: boolean; onClose: () => void; isIOS: boolean }> = ({
  open,
  onClose,
  isIOS,
}) => (
  <ModalBase open={open} onClose={onClose} title="Pasang Lentera Ibrahim">
    <div className="space-y-4 text-sm text-[#43524B]">
      <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#E3EFEA] border border-[#B7D7C8]">
        <Smartphone className="w-7 h-7 text-[#1B5E4B] shrink-0" />
        <p className="text-xs leading-relaxed text-[#1C2B25]">
          Pasang langsung ke layar utama HP atau desktop agar lebih cepat dibuka dan tetap bisa diakses saat koneksi lemah.
        </p>
      </div>

      {isIOS ? (
        <ol className="space-y-3 list-decimal list-inside">
          <li>
            Ketuk ikon <strong className="inline-flex items-center gap-1"><Share className="w-3.5 h-3.5" /> Bagikan</strong> di bilah bawah Safari.
          </li>
          <li>
            Gulir lalu pilih <strong className="inline-flex items-center gap-1"><PlusSquare className="w-3.5 h-3.5" /> Tambah ke Layar Utama</strong>.
          </li>
          <li>Ketuk <strong>Tambah</strong> di pojok kanan atas.</li>
        </ol>
      ) : (
        <ol className="space-y-3 list-decimal list-inside">
          <li>Buka menu browser (ikon titik tiga di Chrome/Edge).</li>
          <li>Pilih <strong>Pasang aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>.</li>
          <li>Konfirmasi pemasangan, ikon Lentera Ibrahim siap dipakai seperti aplikasi native.</li>
        </ol>
      )}
    </div>
  </ModalBase>
);

export const ComingSoonModal: React.FC<{
  title: string | null;
  onClose: () => void;
  notified: boolean;
  onNotify: (title: string) => void;
}> = ({ title, onClose, notified, onNotify }) => (
  <ModalBase open={Boolean(title)} onClose={onClose} title={title ?? 'Segera Hadir'}>
    <div className="text-center space-y-4">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] flex items-center justify-center">
        <Sparkles className="w-7 h-7 text-[#B45309]" />
      </div>
      <p className="text-sm text-[#56655D] leading-relaxed">
        Rubrik <strong>{title}</strong> sedang kami susun dengan riwayat sahih, ilustrasi lembut, dan pesan hikmah untuk keluarga.
      </p>
      <button
        type="button"
        onClick={() => title && onNotify(title)}
        className={`w-full py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
          notified
            ? 'bg-[#E3EFEA] text-[#1B5E4B]'
            : 'bg-[#1B5E4B] text-white hover:bg-[#154A3B]'
        }`}
      >
        {notified ? 'Tersimpan · Pengingat Aktif' : 'Ingatkan Saya Saat Rilis'}
      </button>
    </div>
  </ModalBase>
);
