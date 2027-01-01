import type { CityInfo, PrayerMethod } from '../types';
import { getZonedClock } from './prayerApi';
import { getPrayerMethodMeta } from '../data/constants';

export const ADHAN_PRAYERS = ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'] as const;
export type AdhanPrayer = typeof ADHAN_PRAYERS[number];
export type AdhanEvent = { at: number; prayer: AdhanPrayer };
export type CalendarRow = { date: { gregorian: { date: string } }; timings: Record<string, string> };
const API_PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;

/** Interpret local wall time in the selected city's timezone (not the device timezone). */
export function zonedEpoch(date: string, time: string, zone: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  const wanted = Date.UTC(year, month - 1, day, hour, minute);
  let candidate = wanted;
  try {
    // Reject unknown time zones instead of silently using device time.
    new Intl.DateTimeFormat('en', { timeZone: zone });
    for (let i = 0; i < 4; i++) {
      const z = getZonedClock(new Date(candidate), zone);
      const delta = wanted - Date.UTC(z.year, z.month - 1, z.day, z.hour, z.minute);
      if (delta === 0) return z.dateKey === date && z.hour === hour && z.minute === minute ? candidate : null;
      candidate += delta;
    }
  } catch { /* invalid timezone */ }
  return null;
}

export function calendarEvents(rows: CalendarRow[], zone: string, now: number): AdhanEvent[] {
  const events: AdhanEvent[] = [];
  const keys = new Set<string>();
  for (const row of rows) {
    const rawDate = row.date?.gregorian?.date;
    if (typeof rawDate !== 'string' || !/^\d{2}-\d{2}-\d{4}$/.test(rawDate)) continue;
    const date = rawDate.split('-').reverse().join('-');
    const dayEvents = API_PRAYERS.map((key, i) => {
      const time = String(row.timings?.[key] ?? '').split(' ')[0];
      return { at: zonedEpoch(date, time, zone), prayer: ADHAN_PRAYERS[i] };
    });
    // Never schedule a partially malformed day.
    if (dayEvents.some(e => e.at === null)) continue;
    for (const event of dayEvents) {
      if (event.at === null || event.at <= now || keys.has(date + event.prayer)) continue;
      keys.add(date + event.prayer);
      events.push({ at: event.at, prayer: event.prayer });
    }
  }
  return events.sort((a,b) => a.at - b.at);
}

async function monthRows(city: CityInfo, method: PrayerMethod, year: number, month: number, signal: AbortSignal): Promise<CalendarRow[]> {
  const key = `lentera_adhan_v1_${city.lat}_${city.lng}_${city.timezone}_${method}_${year}_${month}`;
  let cached: CalendarRow[] = [];
  try { const data = JSON.parse(localStorage.getItem(key) || '[]'); if (Array.isArray(data)) cached = data; } catch {}
  if (cached.length === new Date(Date.UTC(year, month, 0)).getUTCDate()) return cached;
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.addEventListener('abort', abort, { once: true });
  if (signal.aborted) controller.abort();
  const timeout = setTimeout(abort, 10000);
  try {
    const params = new URLSearchParams({ latitude: String(city.lat), longitude: String(city.lng), method: String(getPrayerMethodMeta(method).aladhanCode) });
    const res = await fetch(`https://api.aladhan.com/v1/calendar/${year}/${month}?${params}`, { signal: controller.signal });
    if (!res.ok) return [];
    const result = await res.json();
    const rows = result?.data;
    if (!Array.isArray(rows) || rows.length !== new Date(Date.UTC(year, month, 0)).getUTCDate()) return [];
    try { localStorage.setItem(key, JSON.stringify(rows)); } catch {}
    return rows;
  } catch { return []; }
  finally { clearTimeout(timeout); signal.removeEventListener('abort', abort); }
}

export async function loadAdhanEvents(city: CityInfo, method: PrayerMethod, signal: AbortSignal): Promise<AdhanEvent[]> {
  if (city.id === 'unconfirmed') return [];
  const now = Date.now();
  const {year, month} = getZonedClock(new Date(now), city.timezone);
  const months = [0,1,2].map(offset => {
    const d = new Date(Date.UTC(year, month - 1 + offset, 1));
    return monthRows(city, method, d.getUTCFullYear(), d.getUTCMonth()+1, signal);
  });
  const results = await Promise.all(months);
  // If a month fails, retain only the contiguous schedule, never jump over a gap.
  const rows: CalendarRow[] = [];
  for (const result of results) { if (!result.length) break; rows.push(...result); }
  return calendarEvents(rows, city.timezone, now);
}
