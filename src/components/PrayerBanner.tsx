import React, { useEffect, useState } from 'react';
import {
  Calendar,
  MapPin,
  User,
  LocateFixed,
  ChevronRight,
  SlidersHorizontal,
  Moon,
  Sunrise,
  Sun,
  CloudSun,
  Sunset,
  MoonStar,
  ChevronDown,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { getPrayerMethodMeta } from '../data/constants';
import { PRAYER_ORDER, reverseGeocodeCity } from '../services/prayerApi';
import type { CityInfo, PrayerMethod, PrayerTimesData, UserAccount } from '../types';
import { PrayerLocationModal, PrayerMethodModal } from './AppModals';

interface PrayerBannerProps {
  prayerData: PrayerTimesData;
  city: CityInfo;
  method: PrayerMethod;
  user: UserAccount;
  loading: boolean;
  onChangeCity: (cityId: string) => void;
  onDetectGpsCity?: (detected: CityInfo) => void;
  onChangeMethod: (method: PrayerMethod) => void;
  onRetryPrayer?: () => void;
  onOpenCalendar: () => void;
  onOpenLogin: () => void;
  onOpenProfile: () => void;
}

function getGreeting(hour: number): string {
  if (hour >= 4 && hour < 11) return 'Selamat Pagi';
  if (hour >= 11 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

function getFriendlyNextPrayer(
  timings: PrayerTimesData,
  now: Date
): { key: string; label: string; time: string; relativeText: string } {
  const currentSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const candidates = PRAYER_ORDER.filter((p) => p.key !== 'Sunrise');

  let chosen = { key: 'Fajr', label: 'Subuh', time: timings.Fajr, diffSec: 0 };
  let found = false;

  for (const item of candidates) {
    const [h, m] = timings[item.key].split(':').map(Number);
    const targetSec = h * 3600 + m * 60;
    if (targetSec > currentSec) {
      chosen = { key: item.key, label: item.label, time: timings[item.key], diffSec: targetSec - currentSec };
      found = true;
      break;
    }
  }

  if (!found) {
    const [h, m] = timings.Fajr.split(':').map(Number);
    chosen = {
      key: 'Fajr',
      label: 'Subuh',
      time: timings.Fajr,
      diffSec: 24 * 3600 - currentSec + (h * 3600 + m * 60),
    };
  }

  const hrs = Math.floor(chosen.diffSec / 3600);
  const mins = Math.floor((chosen.diffSec % 3600) / 60);
  const relativeText =
    hrs > 0 ? `${hrs} jam ${mins} menit lagi` : `${Math.max(1, mins)} menit lagi`;

  return { key: chosen.key, label: chosen.label, time: chosen.time, relativeText };
}

const PRAYER_ICONS: Record<string, React.FC<{ className?: string }>> = {
  Fajr: Moon,
  Sunrise: Sunrise,
  Dhuhr: Sun,
  Asr: CloudSun,
  Maghrib: Sunset,
  Isha: MoonStar,
};

export const PrayerBanner: React.FC<PrayerBannerProps> = ({
  prayerData,
  city,
  method,
  user,
  loading,
  onChangeCity,
  onDetectGpsCity,
  onChangeMethod,
  onRetryPrayer,
  onOpenCalendar,
  onOpenLogin,
  onOpenProfile,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [detectingGps, setDetectingGps] = useState(false);
  const [showMethodModal, setShowMethodModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const methodMeta = getPrayerMethodMeta(method);

  const handleAutoDetectGps = () => {
    if (!navigator.geolocation || !onDetectGpsCity) return;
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
      },
      () => {
        setDetectingGps(false);
      }
    );
  };

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const nextPrayer = getFriendlyNextPrayer(prayerData, now);
  const greeting = getGreeting(now.getHours());
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const gregorianDate = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const isGuest = user.name === 'Tamu';

  const renderSelectors = () => (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={onOpenCalendar}
        className="w-full h-9 lg:h-7 px-2.5 rounded-lg bg-black/15 hover:bg-black/22 border border-white/12 flex items-center justify-between gap-2 text-[11px] font-medium text-white transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
          <Calendar className="w-3 h-3 text-[#FCD34D] shrink-0" />
          <span className="truncate">Kalender Hijriyah</span>
        </span>
        <ChevronDown className="w-3 h-3 text-white/60 shrink-0" />
      </button>

      <button
        type="button"
        onClick={() => setShowMethodModal(true)}
        className="w-full h-9 lg:h-7 px-2.5 rounded-lg bg-black/15 hover:bg-black/22 border border-white/12 flex items-center justify-between gap-2 text-[11px] font-medium text-white transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
          <SlidersHorizontal className="w-3 h-3 text-[#FCD34D] shrink-0" />
          <span className="truncate">{methodMeta.label}</span>
        </span>
        <ChevronDown className="w-3 h-3 text-white/60 shrink-0" />
      </button>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setShowLocationModal(true)}
          className="flex-1 min-w-0 h-9 lg:h-7 px-2.5 rounded-lg bg-black/15 hover:bg-black/22 border border-white/12 flex items-center justify-between gap-1.5 text-[11px] font-medium text-white transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
            <MapPin className="w-3 h-3 text-[#FCD34D] shrink-0" />
            <span className="truncate">{city.name}</span>
          </span>
          <ChevronDown className="w-3 h-3 text-white/60 shrink-0" />
        </button>

        {onDetectGpsCity && (
          <button
            type="button"
            onClick={handleAutoDetectGps}
            disabled={detectingGps}
            title="Gunakan lokasi saat ini"
            aria-label="Gunakan lokasi saat ini"
            className="shrink-0 h-9 w-9 lg:h-7 lg:w-7 rounded-lg bg-black/15 hover:bg-black/25 border border-white/12 text-[#FCD34D] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60"
          >
            <LocateFixed className={`w-3 h-3 ${detectingGps ? 'animate-pulse' : ''}`} />
          </button>
        )}
      </div>
    </div>
  );

  const renderMobileSelectors = () => (
    <div className="flex items-stretch gap-1.5">
      <button type="button" onClick={onOpenCalendar} aria-label="Buka kalender Hijriyah"
        className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/15 px-1 py-2 text-[11px] font-semibold">
        Kalender
      </button>
      <button type="button" onClick={() => setShowMethodModal(true)} aria-label={`Metode jadwal sholat: ${methodMeta.label}`}
        className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/15 px-1 py-2 text-[11px] font-semibold">
        Metode
      </button>
      <button type="button" onClick={() => setShowLocationModal(true)} aria-label={`Ganti lokasi: ${city.name}`}
        className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/15 px-1 py-2 text-[11px] font-semibold">
        Lokasi
      </button>
      {onDetectGpsCity && (
        <button type="button" onClick={handleAutoDetectGps} disabled={detectingGps}
          title="Gunakan lokasi saat ini" aria-label="Gunakan lokasi saat ini"
          className="w-9 shrink-0 rounded-lg border border-white/15 bg-black/15 text-[#FCD34D] flex items-center justify-center disabled:opacity-60">
          <LocateFixed className={`w-4 h-4 ${detectingGps ? 'animate-pulse' : ''}`} />
        </button>
      )}
    </div>
  );

  const renderGreetingPill = (compact = false) => (
    <div className="flex items-center gap-2 min-w-0">
      <button
        type="button"
        onClick={compact && isGuest ? onOpenLogin : onOpenProfile}
        className="inline-flex items-center gap-2 px-2 py-1 pr-3 rounded-full bg-black/18 hover:bg-black/26 border border-white/12 text-xs font-bold text-white transition-colors cursor-pointer min-w-0 max-w-full"
      >
        <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#FCD34D] to-[#CA8A04] text-[#1C2B25] text-[11px] font-extrabold flex items-center justify-center shrink-0">
          {user.name.slice(0, 1).toUpperCase()}
        </span>
        <span className="truncate">
          {greeting}, {user.name}
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-white/70 shrink-0" />
      </button>

      {isGuest && !compact && (
        <button
          type="button"
          onClick={onOpenLogin}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAB308] hover:bg-[#FACC15] text-[#1C2B25] text-[11px] font-extrabold transition-colors cursor-pointer shrink-0"
        >
          <User className="w-3 h-3" />
          Profil
        </button>
      )}
    </div>
  );

  return (
    <section
      aria-label="Jadwal sholat hari ini"
      className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1F6352] via-[#246E5B] to-[#1F6352] text-white shadow-[0_6px_20px_rgba(27,94,75,0.16)]"
    >
      {/* Subtle geometric Islamic star linework (opacity-10) on left & right */}
      <svg
        viewBox="0 0 180 180"
        className="pointer-events-none absolute -top-8 -right-8 w-44 h-44 opacity-10"
        fill="none"
        aria-hidden="true"
      >
        <rect x="35" y="35" width="110" height="110" stroke="#FCD34D" strokeWidth="1.8" />
        <rect x="35" y="35" width="110" height="110" transform="rotate(45 90 90)" stroke="#FCD34D" strokeWidth="1.8" />
        <circle cx="90" cy="90" r="36" stroke="#FCD34D" strokeWidth="1.4" />
        <circle cx="90" cy="90" r="64" stroke="#FCD34D" strokeWidth="1" strokeDasharray="4 4" />
      </svg>
      <svg
        viewBox="0 0 180 180"
        className="pointer-events-none absolute -bottom-10 -left-10 w-40 h-40 opacity-10"
        fill="none"
        aria-hidden="true"
      >
        <rect x="35" y="35" width="110" height="110" stroke="#FCD34D" strokeWidth="1.8" />
        <rect x="35" y="35" width="110" height="110" transform="rotate(45 90 90)" stroke="#FCD34D" strokeWidth="1.8" />
        <circle cx="90" cy="90" r="36" stroke="#FCD34D" strokeWidth="1.4" />
      </svg>

      {/* ==================== DESKTOP LAYOUT (COMPACT 3-COLUMN + ◇ DIVIDERS) ==================== */}
      <div className="relative z-10 hidden lg:grid grid-cols-[31%_1px_35%_1px_34%] items-center px-5 py-3.5 min-h-[166px] gap-x-0">
        {/* Column 1: Greeting + 3 compact h-7 dark pills */}
        <div className="pr-4 space-y-2">
          {renderGreetingPill()}
          {renderSelectors()}
        </div>

        {/* Vertical divider 1 with ◇ diamond */}
        <div className="relative self-stretch flex flex-col items-center justify-center">
          <div className="flex-1 w-px bg-white/15" />
          <span className="my-1.5 w-2 h-2 rotate-45 border border-[#FCD34D]/60 shrink-0" />
          <div className="flex-1 w-px bg-white/15" />
        </div>

        {/* Column 2: Centered Hijri + Gregorian + Sharp Clock + Countdown */}
        <div className="px-4 text-center">
          <div className="text-[11px] font-semibold text-[#FCD34D] leading-snug">
            {prayerData.hijriDay} {prayerData.hijriMonthName} {prayerData.hijriYear} H
          </div>
          <div className="text-[10.5px] text-white/80 leading-snug">{gregorianDate}</div>
          <div className="text-4xl font-extrabold tracking-tight tabular-nums leading-none my-1.5">
            {hh}:{mm}
          </div>
          <div className="text-[11px] font-semibold leading-snug">
            <span className="text-white/95">{nextPrayer.label}</span>{' '}
            <span className="text-[#FCD34D] font-bold">{nextPrayer.relativeText}</span>
          </div>
        </div>

        {/* Vertical divider 2 with ◇ diamond */}
        <div className="relative self-stretch flex flex-col items-center justify-center">
          <div className="flex-1 w-px bg-white/15" />
          <span className="my-1.5 w-2 h-2 rotate-45 border border-[#FCD34D]/60 shrink-0" />
          <div className="flex-1 w-px bg-white/15" />
        </div>

        {/* Column 3: Compact 3x2 Prayer Times Grid */}
        <div className="pl-5 grid grid-cols-3 gap-x-5 gap-y-2 text-center">
          {PRAYER_ORDER.map((item) => {
            const isNext = nextPrayer.key === item.key;
            const Icon = PRAYER_ICONS[item.key] ?? Sun;
            return (
              <div key={item.key} className="flex flex-col items-center gap-0.5">
                <span
                  className={`text-[10.5px] font-semibold leading-tight ${
                    isNext ? 'text-[#FCD34D]' : 'text-white/85'
                  }`}
                >
                  {item.label}
                </span>
                <Icon
                  className={`w-3.5 h-3.5 ${isNext ? 'text-[#FCD34D]' : 'text-white/65'}`}
                />
                <span
                  className={`text-xs font-extrabold tabular-nums leading-tight ${
                    isNext ? 'text-[#FCD34D]' : 'text-white'
                  }`}
                >
                  {loading ? '--:--' : prayerData[item.key]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ==================== MOBILE LAYOUT (STACKED 2-TIER + 6-COL SINGLE ROW) ==================== */}
      <div className="prayer-mobile relative z-10 lg:hidden p-3.5 sm:p-4 space-y-3">
        {/* Greeting bar */}
        {renderGreetingPill(true)}

        {/* Top 2 columns: Clock Left, 3 Stacked Selectors Right */}
        <div className="grid grid-cols-12 gap-2.5 items-center">
          <div className="col-span-6 space-y-0.5 min-w-0">
            <div className="text-xs font-semibold text-[#FCD34D] leading-tight">
              {prayerData.hijriDay} {prayerData.hijriMonthName} {prayerData.hijriYear} H
            </div>
            <div className="text-[11px] text-white/80 leading-tight">{gregorianDate}</div>
            <div className="text-[2rem] sm:text-4xl font-extrabold tracking-tight tabular-nums leading-tight pt-0.5">
              {hh}:{mm}
            </div>
            <div className="text-[11px] font-semibold leading-snug">
              <span className="text-white/95">{nextPrayer.label}</span>{' '}
              <span className="text-[#FCD34D] font-bold">{nextPrayer.relativeText}</span>
            </div>
          </div>

          <div className="col-span-6 min-w-0 border-l border-white/15 pl-3 space-y-1">
            <div className="flex items-start gap-1.5 text-xs font-bold text-white leading-snug">
              <MapPin className="w-3.5 h-3.5 text-[#FCD34D] shrink-0 mt-0.5" aria-hidden="true" />
              <span className="min-w-0 break-words">{city.name}</span>
            </div>
            <div className="text-[11px] text-white/80 leading-snug break-words">{methodMeta.label}</div>
          </div>
        </div>
        {renderMobileSelectors()}

        {/* Readable prayer times, with the next prayer highlighted. */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center pt-2 border-t border-white/15">
          {PRAYER_ORDER.map((item) => {
            const isNext = nextPrayer.key === item.key;
            const Icon = PRAYER_ICONS[item.key] ?? Sun;
            return (
              <div key={item.key} className={`rounded-lg px-1.5 py-2 flex flex-col items-center gap-1.5 ${isNext ? 'bg-white/15 ring-1 ring-[#FCD34D]/60' : 'bg-black/10'}`}>
                <span
                  className={`text-[11px] font-semibold leading-none ${
                    isNext ? 'text-[#FCD34D]' : 'text-white/80'
                  }`}
                >
                  {item.label}
                </span>
                <Icon
                  className={`w-3.5 h-3.5 ${isNext ? 'text-[#FCD34D]' : 'text-white/65'}`}
                />
                <span
                  className={`text-[13px] font-bold tabular-nums leading-none ${
                    isNext ? 'text-[#FCD34D]' : 'text-white'
                  }`}
                >
                  {loading ? '--:--' : prayerData[item.key]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {prayerData.isFallback && !loading && (
        <div
          role="alert"
          className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#7C2D12]/85 border-t border-white/15 text-[11.5px] font-semibold text-[#FEF3C7]"
        >
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-[#FCD34D] shrink-0" />
            <span>Jadwal sementara; periksa kembali sebelum sholat.</span>
          </span>
          {onRetryPrayer && (
            <button
              type="button"
              onClick={onRetryPrayer}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FCD34D] hover:bg-[#FDE68A] text-[#1C2B25] text-[11px] font-extrabold transition-colors cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3 h-3" />
              Coba lagi
            </button>
          )}
        </div>
      )}

      <PrayerMethodModal
        open={showMethodModal}
        onClose={() => setShowMethodModal(false)}
        method={method}
        onSelectMethod={onChangeMethod}
      />
      <PrayerLocationModal
        open={showLocationModal}
        onClose={() => setShowLocationModal(false)}
        activeCity={city}
        onSelectCity={onChangeCity}
        onDetectGpsCity={(detected) => onDetectGpsCity?.(detected)}
      />
    </section>
  );
};
