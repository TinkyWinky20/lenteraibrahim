import React, { useMemo, useState } from 'react';
import {
  X,
  CheckCircle2,
  Cloud,
  Calendar,
  Smartphone,
  Share,
  PlusSquare,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Search,
  Navigation,
  MapPin,
  Check,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CHANGELOG_ITEMS,
  CITIES,
  HIJRI_MONTHS_ID,
  ISLAMIC_MAJOR_EVENTS,
  PRAYER_METHODS,
} from '../data/constants';
import type { CityInfo, PrayerMethod, PrayerTimesData, UserAccount } from '../types';
import { getLocalHijriDate, reverseGeocodeCity } from '../services/prayerApi';
import { isFirebaseConfigured } from '../services/firebaseAdapter';

interface ModalBaseProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: string;
}

export const ModalBase: React.FC<ModalBaseProps> = ({
  open,
  onClose,
  title,
  subtitle,
  icon,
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
        className={`w-full ${maxWidth} max-h-[90vh] flex flex-col rounded-3xl bg-[#FCF9F2] border-2 border-[#E2D8C3] shadow-xl overflow-hidden animate-popup-spring`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-[#E6DEC8]">
          <div className="flex items-center gap-3 min-w-0">
            {icon && <div className="shrink-0">{icon}</div>}
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-[#1C2B25] leading-snug">
                {title}
              </h3>
              {subtitle && (
                <p className="text-[11px] font-medium text-[#6E675C] mt-0.5 leading-snug">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl text-[#56655D] hover:bg-[#EFE9DA] transition-colors cursor-pointer shrink-0"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 sm:p-6 overflow-y-auto custom-scroll">{children}</div>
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

const DAY_HEADERS = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const HijriCalendarModal: React.FC<{
  open: boolean;
  onClose: () => void;
  prayerData: PrayerTimesData;
  onOpenRamadhan: () => void;
}> = ({ open, onClose, prayerData, onOpenRamadhan }) => {
  const today = useMemo(() => new Date(), []);
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());

  const calendarMeta = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const startWeekday = firstDay.getDay(); // 0=Sun..6=Sat

    const cells: Array<{
      date: Date;
      day: number;
      dow: number;
      hijriDay: number;
      hijriMonth: number;
      hijriMonthName: string;
      hijriYear: string;
      isToday: boolean;
      isAyyamulBidh: boolean;
      isSeninKamis: boolean;
    }> = [];

    const eventsFound: Array<{ key: string; title: string; dateLabel: string }> = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewYear, viewMonth, d);
      const dow = date.getDay();
      const h = getLocalHijriDate(date);
      const isToday =
        d === today.getDate() &&
        viewMonth === today.getMonth() &&
        viewYear === today.getFullYear();

      const isAyyamulBidh = h.day === 13 || h.day === 14 || h.day === 15;
      const isSeninKamis = dow === 1 || dow === 4;

      cells.push({
        date,
        day: d,
        dow,
        hijriDay: h.day,
        hijriMonth: h.month,
        hijriMonthName: h.monthName,
        hijriYear: h.year,
        isToday,
        isAyyamulBidh,
        isSeninKamis,
      });

      const matching = ISLAMIC_MAJOR_EVENTS.filter(
        (ev) => ev.month === h.month && ev.day === h.day
      );
      for (const ev of matching) {
        eventsFound.push({
          key: `${h.year}-${h.month}-${h.day}-${ev.title}`,
          title: ev.title,
          dateLabel: `${h.day} ${HIJRI_MONTHS_ID[(h.month - 1 + 12) % 12]} ${h.year} H`,
        });
      }
    }

    const firstH = cells[0];
    const lastH = cells[cells.length - 1];
    const hijriRange =
      firstH.hijriMonth === lastH.hijriMonth && firstH.hijriYear === lastH.hijriYear
        ? `${firstH.hijriMonthName} ${firstH.hijriYear} H`
        : `${firstH.hijriMonthName} ${firstH.hijriYear} H – ${lastH.hijriMonthName} ${lastH.hijriYear} H`;

    return {
      startWeekday,
      cells,
      hijriRange,
      eventsFound,
    };
  }, [viewMonth, viewYear, today]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <ModalBase
      open={open}
      onClose={onClose}
      maxWidth="max-w-md"
      title="Kalender Hijriyah (Kemenag)"
      subtitle="Standar Bimas Islam Kemenag RI"
      icon={
        <div className="w-10 h-10 rounded-xl bg-[#E3EFEA] border border-[#BDD7CA] flex items-center justify-center text-[#1F6352]">
          <Calendar className="w-5 h-5" />
        </div>
      }
    >
      <div className="space-y-4">
        {/* Navigasi Bulan */}
        <div className="flex items-center justify-between gap-2 bg-[#F4EFE6] border border-[#E6DEC8] rounded-2xl px-3 py-2.5">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Bulan sebelumnya"
            className="w-8 h-8 rounded-full bg-[#FCF9F2] border border-[#DFD5C0] hover:border-[#1F6352] flex items-center justify-center text-[#1C2B25] cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="text-center leading-tight min-w-0">
            <div className="text-sm sm:text-base font-extrabold text-[#1C2B25]">
              {MONTH_NAMES_ID[viewMonth]} {viewYear}
            </div>
            <div className="text-[11px] font-bold text-[#1F6352] mt-0.5 truncate">
              {calendarMeta.hijriRange}
            </div>
          </div>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Bulan berikutnya"
            className="w-8 h-8 rounded-full bg-[#FCF9F2] border border-[#DFD5C0] hover:border-[#1F6352] flex items-center justify-center text-[#1C2B25] cursor-pointer transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Header Hari */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {DAY_HEADERS.map((dh, idx) => (
            <div
              key={dh}
              className={`text-[10px] font-extrabold tracking-wider py-1 ${
                idx === 0 ? 'text-rose-600' : idx === 5 ? 'text-[#1F6352]' : 'text-[#6E675C]'
              }`}
            >
              {dh}
            </div>
          ))}
        </div>

        {/* Grid Kalender 7 Kolom */}
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: calendarMeta.startWeekday }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-13" />
          ))}

          {calendarMeta.cells.map((cell) => (
            <div
              key={cell.day}
              title={
                [
                  `${cell.day} ${MONTH_NAMES_ID[viewMonth]} ${viewYear}`,
                  `${cell.hijriDay} ${cell.hijriMonthName} ${cell.hijriYear} H`,
                  cell.isAyyamulBidh ? 'Puasa Ayyamul Bidh' : '',
                  cell.isSeninKamis ? 'Puasa Senin-Kamis' : '',
                ]
                  .filter(Boolean)
                  .join(' • ')
              }
              className={`h-13 rounded-xl border flex flex-col items-center justify-center px-0.5 transition-colors tabular-nums ${
                cell.isToday
                  ? 'bg-[#1F6352] border-[#164A3D] text-white shadow-xs'
                  : 'bg-[#F8F3E8] border-[#E6DEC8] text-[#1C2B25]'
              }`}
            >
              <span className="text-[11px] font-extrabold leading-none">
                {cell.day}M
              </span>
              <span
                className={`text-[9.5px] font-semibold leading-none mt-1 ${
                  cell.isToday ? 'text-[#FDE68A]' : 'text-[#6E675C]'
                }`}
              >
                {cell.hijriDay}H
              </span>
              <div className="flex items-center justify-center gap-0.5 mt-1 h-1.5">
                {cell.isAyyamulBidh && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      cell.isToday ? 'bg-[#FDE047]' : 'bg-[#EAB308]'
                    }`}
                  />
                )}
                {cell.isSeninKamis && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      cell.isToday ? 'bg-[#86EFAC]' : 'bg-[#16A34A]'
                    }`}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Legenda */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[10.5px] font-semibold text-[#56655D] pt-2 border-t border-[#E6DEC8]">
          <span>M = Masehi • H = Hijriyah</span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#EAB308]" /> Ayyamul Bidh (13–15 H)
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#16A34A]" /> Puasa Senin-Kamis
          </span>
        </div>

        {/* Hari Besar Islam Bulan Ini */}
        <div className="rounded-2xl bg-[#E3EFEA] border border-[#BDD7CA] p-3.5 space-y-2">
          <div className="text-[10.5px] font-extrabold tracking-wider uppercase text-[#1F6352]">
            HARI BESAR ISLAM BULAN INI
          </div>
          {calendarMeta.eventsFound.length > 0 ? (
            <ul className="space-y-1">
              {calendarMeta.eventsFound.map((ev) => (
                <li
                  key={ev.key}
                  className="text-xs font-bold text-[#1C2B25] flex items-center justify-between gap-2"
                >
                  <span>{ev.title}</span>
                  <span className="text-[11px] font-semibold text-[#1F6352] whitespace-nowrap">
                    {ev.dateLabel}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#4B5B53]">
              Tidak ada hari besar utama pada rentang {calendarMeta.hijriRange}.
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-[11px] font-semibold text-[#6E675C]">
            Hari ini: {prayerData.hijriDay} {prayerData.hijriMonthName} {prayerData.hijriYear} H
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenRamadhan();
            }}
            className="text-xs font-extrabold text-[#1F6352] hover:underline cursor-pointer"
          >
            Kelola Jadwal Qadha →
          </button>
        </div>
      </div>
    </ModalBase>
  );
};

export const PrayerMethodModal: React.FC<{
  open: boolean;
  onClose: () => void;
  method: PrayerMethod;
  onSelectMethod: (method: PrayerMethod) => void;
}> = ({ open, onClose, method, onSelectMethod }) => (
  <ModalBase
    open={open}
    onClose={onClose}
    maxWidth="max-w-md"
    title="Pengaturan Jadwal Sholat"
    icon={
      <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] border border-[#E5CA6A] flex items-center justify-center text-[#B45309]">
        <SlidersHorizontal className="w-5 h-5" />
      </div>
    }
  >
    <div className="space-y-4">
      <p className="text-xs text-[#56655D] leading-relaxed">
        Untuk ibadah, ikuti jadwal masjid setempat. Pilih metode perhitungan sesuai ketentuan wilayah atau organisasi yang kamu ikuti.
      </p>

      <div className="space-y-2">
        <div className="text-[10.5px] font-extrabold tracking-wider uppercase text-[#6E675C]">
          METODE PERHITUNGAN
        </div>

        <div className="space-y-2">
          {PRAYER_METHODS.map((item) => {
            const active = method === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectMethod(item.id);
                  onClose();
                }}
                className={`w-full rounded-2xl p-3.5 text-left flex items-center justify-between gap-3 transition-all cursor-pointer border-2 ${
                  active
                    ? 'bg-[#EBF3EF] border-[#1F6352] shadow-xs'
                    : 'bg-[#F8F3E8] border-[#E6DEC8] hover:border-[#1F6352]/40'
                }`}
              >
                <div className="min-w-0 leading-snug">
                  <div className="text-sm font-extrabold text-[#1C2B25]">{item.label}</div>
                  <div className="text-[11px] text-[#56655D] mt-0.5">{item.desc}</div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    active
                      ? 'border-[#1F6352] bg-[#1F6352]'
                      : 'border-[#C7BFA9] bg-white'
                  }`}
                >
                  {active && <span className="w-2 h-2 rounded-full bg-white" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  </ModalBase>
);

export const PrayerLocationModal: React.FC<{
  open: boolean;
  onClose: () => void;
  activeCity: CityInfo;
  onSelectCity: (cityId: string) => void;
  onDetectGpsCity: (detected: CityInfo) => void;
}> = ({ open, onClose, activeCity, onSelectCity, onDetectGpsCity }) => {
  const [query, setQuery] = useState('');
  const [detectingGps, setDetectingGps] = useState(false);

  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CITIES;
    return CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }, [query]);

  const handleUseGps = () => {
    if (!navigator.geolocation) return;
    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const geo = await reverseGeocodeCity(lat, lng);
        setDetectingGps(false);
        onDetectGpsCity({
          id: `gps-${geo.cityName.toLowerCase().replace(/\s+/g, '-')}`,
          name: geo.cityName,
          region: 'Terdeteksi GPS',
          country: geo.countryName,
          countryCode:
            geo.countryName === 'Singapura'
              ? 'SG'
              : geo.countryName === 'Malaysia'
              ? 'MY'
              : 'ID',
          lat,
          lng,
          timezone:
            geo.countryName === 'Singapura'
              ? 'Asia/Singapore'
              : geo.countryName === 'Malaysia'
              ? 'Asia/Kuala_Lumpur'
              : 'Asia/Jakarta',
        });
        onClose();
      },
      () => {
        setDetectingGps(false);
      }
    );
  };

  return (
    <ModalBase
      open={open}
      onClose={onClose}
      maxWidth="max-w-md"
      title="Lokasi Jadwal Sholat"
      icon={
        <div className="w-10 h-10 rounded-xl bg-[#E3EFEA] border border-[#BDD7CA] flex items-center justify-center text-[#1F6352]">
          <MapPin className="w-5 h-5" />
        </div>
      }
    >
      <div className="space-y-3.5">
        <button
          type="button"
          onClick={handleUseGps}
          disabled={detectingGps}
          className="w-full btn-3d-green py-2.5 px-4 text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <Navigation className={`w-4 h-4 ${detectingGps ? 'animate-pulse' : ''}`} />
          {detectingGps ? 'Mendeteksi lokasi GPS...' : 'Gunakan lokasi saya (GPS)'}
        </button>

        <div className="relative">
          <Search className="w-4 h-4 text-[#6E675C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kota atau provinsi..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border-2 border-[#E2D8C3] text-sm text-[#1C2B25] placeholder:text-[#8A948E] focus:outline-none focus:border-[#1F6352]"
          />
        </div>

        <div className="max-h-72 overflow-y-auto custom-scroll space-y-2 pr-1">
          {filteredCities.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#6E675C] rounded-xl bg-[#F4EFE6] border border-dashed border-[#DFD5C0]">
              Kota atau provinsi tidak ditemukan.
            </div>
          ) : (
            filteredCities.map((c) => {
              const isSelected = activeCity.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onSelectCity(c.id);
                    onClose();
                  }}
                  className={`w-full rounded-xl px-3.5 py-2.5 border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#EBF3EF] border-[#1F6352] border-2'
                      : 'bg-[#F8F3E8] border-[#E6DEC8] hover:border-[#1F6352]/40'
                  }`}
                >
                  <div className="min-w-0 leading-tight">
                    <div className="text-sm font-extrabold text-[#1C2B25] truncate">
                      {c.name}
                    </div>
                    <div className="text-[11px] text-[#6E675C] mt-0.5 truncate">
                      {c.region} • {c.country}
                    </div>
                  </div>
                  {isSelected && (
                    <span className="w-6 h-6 rounded-full bg-[#1F6352] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        <p className="text-[10.5px] text-[#6E675C] leading-relaxed pt-2 border-t border-[#E6DEC8] text-center">
          Metode perhitungan mengikuti lokasi dan bisa diatur di pengaturan jadwal. Lokasi hanya disimpan di perangkat ini.
        </p>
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
