import type { CityInfo, PrayerMethod, PrayerTimesData } from '../types';
import { HIJRI_MONTHS_ID, getPrayerMethodMeta } from '../data/constants';

export interface MonthlyImsakiyahDay {
  day: number;
  readableDate: string;
  hijriLabel: string;
  imsak: string;
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

/**
 * Approximate Hijri conversion using Intl Islamic calendar (fallback if API unavailable)
 */
export function getLocalHijriDate(date = new Date()): {
  day: number;
  month: number;
  monthName: string;
  year: string;
} {
  try {
    const parts = new Intl.DateTimeFormat('en-TN-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).formatToParts(date);
    const day = Number(parts.find((p) => p.type === 'day')?.value ?? 1);
    const month = Number(parts.find((p) => p.type === 'month')?.value ?? 1);
    const year = parts.find((p) => p.type === 'year')?.value ?? '1448';
    return {
      day,
      month,
      monthName: HIJRI_MONTHS_ID[(month - 1 + 12) % 12],
      year,
    };
  } catch {
    return { day: 1, month: 7, monthName: 'Rajab', year: '1448' };
  }
}

export function getFallbackPrayerTimes(city: CityInfo): PrayerTimesData {
  const hijri = getLocalHijriDate();
  const baseByCountry =
    city.country === 'Malaysia'
      ? { Fajr: '05:54', Sunrise: '07:12', Dhuhr: '13:18', Asr: '16:39', Maghrib: '19:21', Isha: '20:35' }
      : { Fajr: '04:58', Sunrise: '06:16', Dhuhr: '12:24', Asr: '15:46', Maghrib: '18:27', Isha: '19:40' };
  return {
    ...baseByCountry,
    hijriDay: hijri.day,
    hijriMonth: hijri.month,
    hijriMonthName: hijri.monthName,
    hijriYear: hijri.year,
    isFallback: true,
  };
}

function cleanTime(raw: string): string {
  return String(raw ?? '').split(' ')[0].slice(0, 5);
}

/**
 * Fetch daily prayer times & Hijri date via AlAdhan API.
 * Uses latitude/longitude (`timings`) for GPS-detected locations and `timingsByCity` for city list selections.
 */
export async function fetchPrayerTimes(
  city: CityInfo,
  method: PrayerMethod,
  date = new Date()
): Promise<PrayerTimesData> {
  const methodCode = getPrayerMethodMeta(method).aladhanCode;
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();

  const isGps = city.id.startsWith('gps-');
  const url = isGps
    ? `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=${encodeURIComponent(
        String(city.lat)
      )}&longitude=${encodeURIComponent(String(city.lng))}&method=${methodCode}`
    : `https://api.aladhan.com/v1/timingsByCity/${dd}-${mm}-${yyyy}?city=${encodeURIComponent(
        city.name
      )}&country=${encodeURIComponent(city.country)}&method=${methodCode}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error('Aladhan API non-OK');
    const json = await res.json();
    const timings = json?.data?.timings;
    const hijri = json?.data?.date?.hijri;
    if (!timings?.Fajr) throw new Error('Invalid timings payload');

    const monthNumber = Number(hijri?.month?.number ?? getLocalHijriDate(date).month);
    return {
      Fajr: cleanTime(timings.Fajr),
      Sunrise: cleanTime(timings.Sunrise),
      Dhuhr: cleanTime(timings.Dhuhr),
      Asr: cleanTime(timings.Asr),
      Maghrib: cleanTime(timings.Maghrib),
      Isha: cleanTime(timings.Isha),
      hijriDay: Number(hijri?.day ?? getLocalHijriDate(date).day),
      hijriMonth: monthNumber,
      hijriMonthName: HIJRI_MONTHS_ID[(monthNumber - 1 + 12) % 12],
      hijriYear: String(hijri?.year ?? getLocalHijriDate(date).year),
      isFallback: false,
    };
  } catch {
    return getFallbackPrayerTimes(city);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetch monthly Imsakiyah schedule via AlAdhan API (`calendar` for GPS coords, `calendarByCity` otherwise).
 * Cached per city/method/month/year in localStorage.
 */
export async function fetchMonthlyImsakiyah(
  city: CityInfo,
  method: PrayerMethod,
  month = new Date().getMonth() + 1,
  year = new Date().getFullYear()
): Promise<MonthlyImsakiyahDay[]> {
  const methodCode = getPrayerMethodMeta(method).aladhanCode;
  const isGps = city.id.startsWith('gps-');
  const locKey = isGps
    ? `gps_${city.lat.toFixed(2)}_${city.lng.toFixed(2)}`
    : city.name.toLowerCase();
  const cacheKey = `lentera_aladhan_cal_${locKey}_${methodCode}_${year}_${month}`;

  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached) as MonthlyImsakiyahDay[];
      if (Array.isArray(parsed) && parsed.length >= 28) return parsed;
    }
  } catch {
    // ignore
  }

  const url = isGps
    ? `https://api.aladhan.com/v1/calendar/${year}/${month}?latitude=${encodeURIComponent(
        String(city.lat)
      )}&longitude=${encodeURIComponent(String(city.lng))}&method=${methodCode}`
    : `https://api.aladhan.com/v1/calendarByCity/${year}/${month}?city=${encodeURIComponent(
        city.name
      )}&country=${encodeURIComponent(city.country)}&method=${methodCode}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error('Aladhan calendar API non-OK');
    const json = await res.json();
    const list = json?.data as Array<{
      timings: Record<string, string>;
      date: {
        readable: string;
        gregorian: { day: string };
        hijri: { day: string; month: { number: number } };
      };
    }>;
    if (!Array.isArray(list) || list.length === 0) return [];

    const mapped: MonthlyImsakiyahDay[] = list.map((row) => {
      const hm = Number(row.date.hijri.month.number ?? 1);
      const hmName = HIJRI_MONTHS_ID[(hm - 1 + 12) % 12].split(' ')[0];
      return {
        day: Number(row.date.gregorian.day),
        readableDate: row.date.readable,
        hijriLabel: `${row.date.hijri.day} ${hmName}`,
        imsak: cleanTime(row.timings.Imsak || row.timings.Fajr),
        fajr: cleanTime(row.timings.Fajr),
        dhuhr: cleanTime(row.timings.Dhuhr),
        asr: cleanTime(row.timings.Asr),
        maghrib: cleanTime(row.timings.Maghrib),
        isha: cleanTime(row.timings.Isha),
      };
    });

    try {
      localStorage.setItem(cacheKey, JSON.stringify(mapped));
    } catch {
      // ignore
    }
    return mapped;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Reverse geocode coordinates into a readable city/regency name via OpenStreetMap Nominatim:
 * `https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}`
 */
export async function reverseGeocodeCity(
  lat: number,
  lon: number
): Promise<{ cityName: string; countryName: 'Indonesia' | 'Malaysia' | 'Singapura' }> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
    String(lat)
  )}&lon=${encodeURIComponent(String(lon))}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error('Nominatim reverse geocode failed');
    const json = await res.json();
    const addr = (json?.address ?? {}) as Record<string, string>;
    const cityName =
      addr.city ||
      addr.town ||
      addr.municipality ||
      addr.county ||
      addr.state_district ||
      addr.village ||
      addr.state ||
      'Lokasi GPS';
    const rawCountry = String(addr.country ?? '').toLowerCase();
    const countryName: 'Indonesia' | 'Malaysia' | 'Singapura' = rawCountry.includes('singapore') || rawCountry.includes('singapura')
      ? 'Singapura'
      : rawCountry.includes('malaysia')
      ? 'Malaysia'
      : 'Indonesia';
    return { cityName: cityName.replace(/^(Kota|Kabupaten)\s+/i, '').trim() || cityName, countryName };
  } catch {
    return { cityName: 'Lokasi GPS', countryName: 'Indonesia' };
  } finally {
    clearTimeout(timer);
  }
}

export const PRAYER_ORDER: {
  key: keyof Pick<PrayerTimesData, 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha'>;
  label: string;
}[] = [
  { key: 'Fajr', label: 'Subuh' },
  { key: 'Sunrise', label: 'Terbit' },
  { key: 'Dhuhr', label: 'Dzuhur' },
  { key: 'Asr', label: 'Ashar' },
  { key: 'Maghrib', label: 'Maghrib' },
  { key: 'Isha', label: 'Isya' },
];

export function getNextPrayer(
  timings: PrayerTimesData,
  now: Date
): {
  key: string;
  label: string;
  time: string;
  countdown: string;
} {
  const currentSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const candidates = PRAYER_ORDER.filter((p) => p.key !== 'Sunrise');

  for (const item of candidates) {
    const [h, m] = timings[item.key].split(':').map(Number);
    const targetSec = h * 3600 + m * 60;
    if (targetSec > currentSec) {
      const diff = targetSec - currentSec;
      const hh = String(Math.floor(diff / 3600)).padStart(2, '0');
      const mm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const ss = String(diff % 60).padStart(2, '0');
      return { key: item.key, label: item.label, time: timings[item.key], countdown: `${hh}:${mm}:${ss}` };
    }
  }

  const [h, m] = timings.Fajr.split(':').map(Number);
  const diff = 24 * 3600 - currentSec + (h * 3600 + m * 60);
  const hh = String(Math.floor(diff / 3600)).padStart(2, '0');
  const mm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const ss = String(diff % 60).padStart(2, '0');
  return { key: 'Fajr', label: 'Subuh', time: timings.Fajr, countdown: `${hh}:${mm}:${ss}` };
}

/**
 * Great-circle initial bearing from (lat, lng) to Ka'bah (21.4225° N, 39.8262° E)
 */
export function calculateQiblaBearing(lat: number, lng: number): number {
  const kaabaLat = (21.422487 * Math.PI) / 180;
  const kaabaLng = (39.826206 * Math.PI) / 180;
  const phi1 = (lat * Math.PI) / 180;
  const dLambda = kaabaLng - (lng * Math.PI) / 180;

  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(kaabaLat) - Math.sin(phi1) * Math.cos(dLambda);
  const brng = (Math.atan2(y, x) * 180) / Math.PI;
  return (brng + 360) % 360;
}

export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(21.422487 - lat);
  const dLng = toRad(39.826206 - lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat)) * Math.cos(toRad(21.422487)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
