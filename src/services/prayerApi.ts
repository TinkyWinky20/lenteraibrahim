import type { CityInfo, PrayerMethod, PrayerTimesData } from '../types';
import { CITIES, HIJRI_MONTHS_ID, getPrayerMethodMeta } from '../data/constants';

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

/** Time and date consistently follow the selected location, not the browser's wall clock. */
export function getZonedClock(date: Date, timezone?: string) {
  const options: Intl.DateTimeFormatOptions = { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' };
  let parts: Intl.DateTimeFormatPart[];
  try { parts = new Intl.DateTimeFormat('en-GB', options).formatToParts(date); }
  catch { parts = new Intl.DateTimeFormat('en-GB', { ...options, timeZone: undefined }).formatToParts(date); }
  const n = (key: string) => Number(parts.find(p => p.type === key)?.value);
  const year=n('year'), month=n('month'), day=n('day');
  return { year, month, day, hour:n('hour'), minute:n('minute'), second:n('second'),
    dateKey: `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}` };
}

export function getDefaultMethodForCountry(country: CityInfo['country']): PrayerMethod {
  return country === 'Malaysia' ? 'jakim' : country === 'Singapura' ? 'muis' : country === 'Indonesia' ? 'kemenag' : 'mwl';
}

export function getUnconfirmedCity(): CityInfo {
  return { id: 'unconfirmed', name: 'Pilih lokasi', region: '', country: 'Lainnya', countryCode: '', lat: 0, lng: 0, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' };
}

/**
 * Approximate Hijri conversion using Intl Islamic calendar (fallback if API unavailable)
 */
export function getLocalHijriDate(date = new Date(), timezone?: string): {
  day: number;
  month: number;
  monthName: string;
  year: string;
} {
  try {
    const parts = new Intl.DateTimeFormat('en-TN-u-ca-islamic-umalqura', {
      timeZone: timezone,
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
  const hijri = getLocalHijriDate(new Date(), city.timezone);
  return {
    Fajr: '--:--', Sunrise: '--:--', Dhuhr: '--:--', Asr: '--:--', Maghrib: '--:--', Isha: '--:--',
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
  if (city.id === 'unconfirmed') return getFallbackPrayerTimes(city);
  const methodCode = getPrayerMethodMeta(method).aladhanCode;
  const { day, month, year } = getZonedClock(date, city.timezone);
  const dd = String(day).padStart(2, '0'), mm = String(month).padStart(2, '0');
  const url = `https://api.aladhan.com/v1/timings/${dd}-${mm}-${year}?latitude=${encodeURIComponent(city.lat)}&longitude=${encodeURIComponent(city.lng)}&method=${methodCode}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error('Aladhan API non-OK');
    const json = await res.json();
    const timings = json?.data?.timings;
    const hijri = json?.data?.date?.hijri;
    if (!['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].every(key => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(cleanTime(timings?.[key])))) throw new Error('Invalid timings payload');

    const monthNumber = Number(hijri?.month?.number ?? getLocalHijriDate(date, city.timezone).month);
    return {
      Fajr: cleanTime(timings.Fajr),
      Sunrise: cleanTime(timings.Sunrise),
      Dhuhr: cleanTime(timings.Dhuhr),
      Asr: cleanTime(timings.Asr),
      Maghrib: cleanTime(timings.Maghrib),
      Isha: cleanTime(timings.Isha),
      hijriDay: Number(hijri?.day ?? getLocalHijriDate(date, city.timezone).day),
      hijriMonth: monthNumber,
      hijriMonthName: HIJRI_MONTHS_ID[(monthNumber - 1 + 12) % 12],
      hijriYear: String(hijri?.year ?? getLocalHijriDate(date, city.timezone).year),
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
  month = getZonedClock(new Date(), city.timezone).month,
  year = getZonedClock(new Date(), city.timezone).year
): Promise<MonthlyImsakiyahDay[]> {
  if (city.id === 'unconfirmed') return [];
  const methodCode = getPrayerMethodMeta(method).aladhanCode;
  const locKey = `${city.lat.toFixed(2)}_${city.lng.toFixed(2)}`;
  const cacheKey = `lentera_aladhan_cal_v2_${locKey}_${methodCode}_${year}_${month}`;

  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached) as MonthlyImsakiyahDay[];
      if (Array.isArray(parsed) && parsed.length >= 28) return parsed;
    }
  } catch {
    // ignore
  }

  const url = `https://api.aladhan.com/v1/calendar/${year}/${month}?latitude=${encodeURIComponent(city.lat)}&longitude=${encodeURIComponent(city.lng)}&method=${methodCode}`;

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

/** Resolve the measured coordinates to a locality. Never replace GPS with a city centre. */
export async function reverseGeocodeCity(lat: number, lng: number): Promise<CityInfo> {
  const nearest = [...CITIES].sort((a,b) => distanceKm(a.lat,a.lng,lat,lng)-distanceKm(b.lat,b.lng,lat,lng))[0];
  const nearby = distanceKm(nearest.lat,nearest.lng,lat,lng) < 12 ? nearest : undefined;
  const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  let code = nearby?.countryCode || (['Asia/Kuala_Lumpur','Asia/Kuching'].includes(deviceZone) ? 'MY' : deviceZone === 'Asia/Singapore' ? 'SG' : ['Asia/Jakarta','Asia/Pontianak','Asia/Makassar','Asia/Jayapura'].includes(deviceZone) ? 'ID' : '');
  let name = 'Lokasi GPS', region = '';
  let addressResolved = false;
  let localityKnown = false;
  const uniqueLabel = (...parts: (string | undefined)[]) =>
    [...new Set(parts.map(p => (p || '').trim()).filter(Boolean))].join(', ');
  async function json(url: string) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    try {
      const res = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('Location lookup failed');
      return await res.json();
    } finally { clearTimeout(timer); }
  }
  // BigDataCloud supports browser-side GPS locality naming; Nominatim is a fallback.
  try {
    const result = await json(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=id`);
    code = String(result.countryCode || code).toUpperCase();
    region = String(result.principalSubdivision || '');
    const locality = String(result.locality || '');
    const city = String(result.city || '');
    const label = uniqueLabel(locality, city || region);
    if (label) { name = label; addressResolved = true; localityKnown = Boolean(locality && city && locality.toLowerCase() !== city.toLowerCase()); }
  } catch { /* Continue with another locality provider. */ }
  if (!localityKnown) try {
    const result = await json(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&lat=${lat}&lon=${lng}&accept-language=id`);
    const addr = result.address || {};
    code = String(addr.country_code || code).toUpperCase();
    region = String(addr.state || region);
    const label = uniqueLabel(addr.suburb || addr.city_district || addr.village || addr.hamlet, addr.city || addr.town || addr.municipality || addr.county || addr.state_district || region);
    if (label && (!addressResolved || addr.suburb || addr.city_district || addr.village || addr.hamlet)) { name = label; addressResolved = true; }
  } catch { /* Coordinates remain valid; do not invent a locality. */ }
  const country: CityInfo['country'] = code === 'MY' ? 'Malaysia' : code === 'SG' ? 'Singapura' : code === 'ID' ? 'Indonesia' : 'Lainnya';
  const timezone = code === 'MY' ? (deviceZone === 'Asia/Kuching' ? deviceZone : 'Asia/Kuala_Lumpur') : code === 'SG' ? 'Asia/Singapore' :
    code === 'ID' ? (['Asia/Jakarta','Asia/Pontianak','Asia/Makassar','Asia/Jayapura'].includes(deviceZone) ? deviceZone : lng >= 125 ? 'Asia/Jayapura' : lng >= 115 ? 'Asia/Makassar' : 'Asia/Jakarta') :
    deviceZone;
  return { id: 'gps-' + lat.toFixed(5) + '-' + lng.toFixed(5), name, region, country, countryCode: code, lat, lng, timezone, addressResolved };
}

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = (v:number) => v*Math.PI/180;
  const a = Math.sin(rad(bLat-aLat)/2)**2+Math.cos(rad(aLat))*Math.cos(rad(bLat))*Math.sin(rad(bLng-aLng)/2)**2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1-a)));
}

/** Collect several fresh fixes, retaining the most accurate rather than the first network fix. */
export function requestDevicePosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error('Lokasi tidak tersedia di perangkat ini.')); return; }
    let best: GeolocationPosition | undefined;
    let watch: number | undefined;
    let finished = false;
    let timer: ReturnType<typeof setTimeout>;
    const complete = (error?: unknown) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      if (watch !== undefined) navigator.geolocation.clearWatch(watch);
      if (best && (error as GeolocationPositionError | undefined)?.code !== 1) resolve(best);
      else reject(error || { code: 3 });
    };
    timer = setTimeout(() => complete(), 18500);
    try {
      watch = navigator.geolocation.watchPosition(pos => {
        if (finished) return;
        const { latitude, longitude, accuracy } = pos.coords;
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !Number.isFinite(accuracy) || accuracy <= 0 || Math.abs(latitude) > 90 || Math.abs(longitude) > 180 || Date.now() - pos.timestamp > 30000) return;
        if (!best || accuracy <= best.coords.accuracy) best = pos;
        if (accuracy <= 35) complete();
      }, error => { if (error.code === 1 || error.code === 3) complete(error); }, {
        enableHighAccuracy: true, timeout: 18000, maximumAge: 0,
      });
      if (finished) navigator.geolocation.clearWatch(watch);
    } catch (error) { complete(error); }
  });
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
