import React from 'react';
import type { UiLanguage } from '../types';
import { DOA_LIST, DOA_SETELAH_SHALAT_LIST, type DoaItem } from '../data/worshipData';

export interface EquranSurahSummary {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
  deskripsi: string;
  audioFull: Record<string, string>;
}

export interface EquranAyah {
  globalNumber: number; // Global ayah index (1–6236) for Islamic Network CDN
  nomorAyat: number;
  page?: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: Record<string, string>;
}

export interface EquranSurahDetail {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
  deskripsi: string;
  audioFull: Record<string, string>;
  ayat: EquranAyah[];
}

export interface MushafPageAyah {
  globalNumber: number;
  surahNumber: number;
  surahName: string;
  surahLatin: string;
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksTranslation: string;
  juz: number;
}

export interface MushafPageData {
  page: number;
  ayahs: MushafPageAyah[];
}

const ALQURAN_BASE = 'https://api.alquran.cloud/v1';
const ISLAMIC_NET_AYAH_AUDIO = 'https://cdn.islamic.network/quran/audio/128/ar.alafasy';
const ISLAMIC_NET_SURAH_AUDIO = 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy';

const LIST_CACHE_KEY = 'lentera_alquran_cloud_list_v1';
const DETAIL_CACHE_PREFIX = 'lentera_alquran_cloud_detail_v1_';
const PAGE_CACHE_PREFIX = 'lentera_alquran_cloud_page_v1_';
const DOA_CACHE_KEY = 'lentera_equran_doa_api_v2';

function safeReadCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteCache(key: string, data: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota limits
  }
}

/** Build Islamic Network CDN audio URL for a single global ayah number (1–6236) */
export function getAyahAudioUrl(globalAyahNumber: number): string {
  return `${ISLAMIC_NET_AYAH_AUDIO}/${globalAyahNumber}.mp3`;
}

/** Build Islamic Network CDN audio URL for an entire surah (1–114) */
export function getSurahAudioUrl(surahNumber: number): string {
  return `${ISLAMIC_NET_SURAH_AUDIO}/${surahNumber}.mp3`;
}

/** Pick preferred reciter audio URL (Islamic Network CDN Mishary Rashid) */
export function pickAudioUrl(audioMap?: Record<string, string>): string | null {
  if (!audioMap) return null;
  return audioMap['05'] || audioMap['alafasy'] || Object.values(audioMap)[0] || null;
}

/**
 * Fetch all 114 surahs from AlQuran.cloud API (`https://api.alquran.cloud/v1/surah`)
 * with localStorage cache for instant reload & offline resilience.
 */
export async function fetchEquranSurahList(): Promise<EquranSurahSummary[]> {
  const cached = safeReadCache<EquranSurahSummary[]>(LIST_CACHE_KEY);
  if (cached && Array.isArray(cached) && cached.length === 114) {
    return cached;
  }

  const res = await fetch(`${ALQURAN_BASE}/surah`);
  if (!res.ok) throw new Error('Gagal memuat daftar surah dari AlQuran.cloud');
  const json = await res.json();
  const raw = json?.data as Array<{
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    numberOfAyahs: number;
    revelationType: string;
  }>;

  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error('Format daftar surah tidak valid');
  }

  const mapped: EquranSurahSummary[] = raw.map((s) => ({
    nomor: s.number,
    nama: s.name,
    namaLatin: s.englishName,
    jumlahAyat: s.numberOfAyahs,
    tempatTurun: s.revelationType === 'Meccan' ? 'Makkiyah' : 'Madaniyah',
    arti: s.englishNameTranslation,
    deskripsi: '',
    audioFull: { alafasy: getSurahAudioUrl(s.number) },
  }));

  safeWriteCache(LIST_CACHE_KEY, mapped);
  return mapped;
}

/**
 * Fetch full surah with multiple editions from AlQuran.cloud API:
 * - Arabic: `quran-uthmani` (default) or `quran-simple` (Kemenag/sederhana)
 * - Translation: `id.indonesian` (Indonesia) or `ms.basmeih` (Melayu)
 * - Transliteration: `en.transliteration`
 * Audio URLs use Islamic Network CDN (`ar.alafasy`).
 */
export async function fetchEquranSurahDetail(
  nomor: number,
  mushaf: 'utsmani' | 'kemenag' = 'utsmani',
  language: UiLanguage = 'id'
): Promise<EquranSurahDetail> {
  const arabEd = mushaf === 'kemenag' ? 'quran-simple' : 'quran-uthmani';
  const transEd = language === 'ms' ? 'ms.basmeih' : 'id.indonesian';
  const cacheKey = `${DETAIL_CACHE_PREFIX}${nomor}_${arabEd}_${transEd}`;

  const cached = safeReadCache<EquranSurahDetail>(cacheKey);
  if (cached && Array.isArray(cached.ayat) && cached.ayat.length > 0) {
    return cached;
  }

  const url = `${ALQURAN_BASE}/surah/${nomor}/editions/${arabEd},${transEd},en.transliteration`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Gagal memuat Surah #${nomor} dari AlQuran.cloud`);
  const json = await res.json();
  const editions = json?.data as Array<{
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    numberOfAyahs: number;
    revelationType: string;
    ayahs: Array<{
      number: number;
      numberInSurah: number;
      page?: number;
      text: string;
    }>;
  }>;

  if (!Array.isArray(editions) || editions.length < 2) {
    throw new Error('Format detail multi-edisi surah tidak valid');
  }

  const arab = editions[0];
  const trans = editions[1];
  const latin = editions[2];

  const ayat: EquranAyah[] = arab.ayahs.map((a, idx) => ({
    globalNumber: a.number,
    nomorAyat: a.numberInSurah,
    page: a.page,
    teksArab: a.text,
    teksLatin: latin?.ayahs[idx]?.text ?? '',
    teksIndonesia: trans?.ayahs[idx]?.text ?? '',
    audio: { alafasy: getAyahAudioUrl(a.number) },
  }));

  const detail: EquranSurahDetail = {
    nomor: arab.number,
    nama: arab.name,
    namaLatin: arab.englishName,
    jumlahAyat: arab.numberOfAyahs,
    tempatTurun: arab.revelationType === 'Meccan' ? 'Makkiyah' : 'Madaniyah',
    arti: arab.englishNameTranslation,
    deskripsi: '',
    audioFull: { alafasy: getSurahAudioUrl(arab.number) },
    ayat,
  };

  safeWriteCache(cacheKey, detail);
  return detail;
}

/**
 * Fetch a single full Mushaf page (1–604) from AlQuran.cloud page endpoint:
 * `https://api.alquran.cloud/v1/page/{page}/quran-uthmani`
 * Plus translation edition for the bottom quick panel.
 */
export async function fetchMushafPage(
  pageNumber: number,
  mushaf: 'utsmani' | 'kemenag' = 'utsmani',
  language: UiLanguage = 'id'
): Promise<MushafPageData> {
  const safePage = Math.max(1, Math.min(604, Math.round(pageNumber)));
  const arabEd = mushaf === 'kemenag' ? 'quran-simple' : 'quran-uthmani';
  const transEd = language === 'ms' ? 'ms.basmeih' : 'id.indonesian';
  const cacheKey = `${PAGE_CACHE_PREFIX}${safePage}_${arabEd}_${transEd}`;

  const cached = safeReadCache<MushafPageData>(cacheKey);
  if (cached && Array.isArray(cached.ayahs) && cached.ayahs.length > 0) {
    return cached;
  }

  const [arabRes, transRes] = await Promise.all([
    fetch(`${ALQURAN_BASE}/page/${safePage}/${arabEd}`),
    fetch(`${ALQURAN_BASE}/page/${safePage}/${transEd}`),
  ]);

  if (!arabRes.ok) throw new Error(`Gagal memuat halaman mushaf ${safePage}`);
  const arabJson = await arabRes.json();
  const transJson = transRes.ok ? await transRes.json() : null;

  const arabAyahs = (arabJson?.data?.ayahs ?? []) as Array<{
    number: number;
    numberInSurah: number;
    text: string;
    juz: number;
    surah: { number: number; name: string; englishName: string };
  }>;
  const transAyahs = (transJson?.data?.ayahs ?? []) as Array<{ text: string }>;

  const data: MushafPageData = {
    page: safePage,
    ayahs: arabAyahs.map((a, idx) => ({
      globalNumber: a.number,
      surahNumber: a.surah.number,
      surahName: a.surah.name,
      surahLatin: a.surah.englishName,
      nomorAyat: a.numberInSurah,
      teksArab: a.text,
      teksLatin: '',
      teksTranslation: transAyahs[idx]?.text ?? '',
      juz: a.juz,
    })),
  };

  safeWriteCache(cacheKey, data);
  return data;
}

function classifyDoaCategory(title: string, group?: string): { id: string; label: string } {
  const g = (group ?? '').toLowerCase().trim();
  const s = `${title} ${g}`.toLowerCase();

  // Exact eQuran.id API group mappings
  if (
    g.includes('setelah shalat') ||
    g.includes('selepas shalat') ||
    g.includes('sesudah shalat') ||
    g.includes('ba\'da shalat')
  ) {
    return { id: 'setelah-shalat', label: 'Doa Setelah Shalat' };
  }

  if (
    g.includes('sebelum dan sesudah tidur') ||
    g.includes('kamar mandi') ||
    g.includes('berpakaian') ||
    g.includes('perjalanan') ||
    g.includes('keluar dan masuk rumah') ||
    g.includes('terkait makan') ||
    g.includes('terkait majelis')
  ) {
    return { id: 'aktivitas', label: 'Doa Aktivitas Sehari-hari' };
  }

  if (
    g.includes('wudhu') ||
    g.includes('adzan') ||
    g.includes('terkait shalat') ||
    g.includes('masjid')
  ) {
    return { id: 'shalat-adzan-wudhu', label: 'Doa Shalat, Adzan & Wudhu' };
  }

  if (
    g.includes('pernikahan') ||
    g.includes('orang tua') ||
    g.includes('istri dan anak') ||
    g.includes('anak yang baru lahir')
  ) {
    return { id: 'keluarga-orangtua', label: 'Doa Keluarga & Orang Tua' };
  }

  if (
    g.includes('harta dan hutang') ||
    g.includes('memohon surga') ||
    g.includes('akhlak mulia') ||
    g.includes('keteguhan hati') ||
    g.includes('memohon ampun') ||
    g.includes('memohon ilmu') ||
    g === 'doa memohon kebaikan'
  ) {
    return { id: 'ilmu-rezeki-kebaikan', label: 'Doa Ilmu, Rezeki & Kebaikan' };
  }

  if (
    g.includes('saat sakit') ||
    g.includes('orang sakit') ||
    g.includes('menjelang wafat') ||
    g.includes('jenazah') ||
    g.includes('sedih dan sulit') ||
    g.includes('mendapat kabar')
  ) {
    return { id: 'sakit-sedih-musibah', label: 'Doa Sakit, Sedih & Musibah' };
  }

  if (
    g.includes('berlindung') ||
    g.includes('doa perlindungan') ||
    g.includes('fenomena alam') ||
    g.includes('musuh dan penguasa') ||
    g.includes('keburukan')
  ) {
    return { id: 'perlindungan', label: 'Doa Perlindungan' };
  }

  if (
    g.includes('puasa') ||
    g.includes('ramadhan') ||
    g.includes('hari raya') ||
    g.includes('haji') ||
    g.includes('umroh')
  ) {
    return { id: 'puasa-ramadhan-haji', label: 'Doa Puasa, Ramadhan & Haji' };
  }

  if (
    g.includes('kagum') ||
    g.includes('adab dan keutamaan') ||
    g.includes('istighfar dan taubat') ||
    g.includes('lafal dzikir')
  ) {
    return { id: 'lainnya', label: 'Doa & Dzikir Lainnya' };
  }

  // Fallback keyword classification
  if (/setelah shalat|selepas shalat/.test(s)) return { id: 'setelah-shalat', label: 'Doa Setelah Shalat' };
  if (/tidur|bangun|makan|minum|pakaian|rumah|safar|perjalanan|kendaraan|majelis/.test(s)) {
    return { id: 'aktivitas', label: 'Doa Aktivitas Sehari-hari' };
  }
  if (/wudhu|adzan|azan|shalat|sholat|masjid/.test(s)) {
    return { id: 'shalat-adzan-wudhu', label: 'Doa Shalat, Adzan & Wudhu' };
  }
  if (/orang tua|ibu|bapak|anak|istri|suami|nikah|keluarga/.test(s)) {
    return { id: 'keluarga-orangtua', label: 'Doa Keluarga & Orang Tua' };
  }
  if (/ilmu|rezeki|harta|hutang|surga|akhlak|ampun|kebaikan/.test(s)) {
    return { id: 'ilmu-rezeki-kebaikan', label: 'Doa Ilmu, Rezeki & Kebaikan' };
  }
  if (/sakit|wafat|jenazah|sedih|sulit|musibah|duka/.test(s)) {
    return { id: 'sakit-sedih-musibah', label: 'Doa Sakit, Sedih & Musibah' };
  }
  if (/lindung|setan|syirik|keburukan|bahaya|bencana|musuh|zalim/.test(s)) {
    return { id: 'perlindungan', label: 'Doa Perlindungan' };
  }
  if (/puasa|ramadhan|hari raya|idul|haji|umroh/.test(s)) {
    return { id: 'puasa-ramadhan-haji', label: 'Doa Puasa, Ramadhan & Haji' };
  }
  return { id: 'lainnya', label: 'Doa & Dzikir Lainnya' };
}

function extractShortSource(tentang: string): string {
  if (!tentang) return 'Doa Harian Pilihan';
  const lines = tentang.split('\n').map((l) => l.trim()).filter(Boolean);
  const firstLine = lines[0] ?? '';
  if (firstLine.length > 0 && firstLine.length <= 72) return firstLine;
  const hrMatch = tentang.match(/(HR\.[^.\n]+|QS\.[^.\n]+)/i);
  if (hrMatch) return hrMatch[1].trim().slice(0, 72);
  return firstLine.slice(0, 68) || 'Doa Harian Pilihan';
}

/** Read cached daily prayers synchronously for flicker-free reload */
export function getCachedDailyDoas(): DoaItem[] | null {
  const cached = safeReadCache<DoaItem[]>(DOA_CACHE_KEY);
  return cached && cached.length > 0 ? cached : null;
}

/**
 * Fetch daily prayers dynamically from eQuran.id Doa API (`https://equran.id/api/doa`)
 * with localStorage cache and graceful fallback to bundled DOA_LIST when offline.
 */
export async function fetchDailyDoasFromApi(): Promise<{ items: DoaItem[]; fromApi: boolean }> {
  const cached = safeReadCache<DoaItem[]>(DOA_CACHE_KEY);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);

  try {
    const res = await fetch('https://equran.id/api/doa', { signal: controller.signal });
    if (!res.ok) throw new Error('eQuran Doa API non-OK');
    const json = await res.json();
    const rawList = (Array.isArray(json) ? json : json?.data) as Array<Record<string, unknown>>;
    if (!Array.isArray(rawList) || rawList.length === 0) {
      throw new Error('Empty doa list');
    }

    const mapped: DoaItem[] = [];
    rawList.forEach((item, idx) => {
      const title = String(item.nama ?? item.doa ?? item.judul ?? '').trim();
      const arabic = String(item.ar ?? item.ayat ?? item.arab ?? '').trim();
      const latin = String(item.tr ?? item.latin ?? '').trim();
      const translation = String(item.idn ?? item.artinya ?? item.terjemah ?? '').trim();
      const group = String(item.grup ?? item.kategori ?? '').trim();
      const rawTentang = String(item.tentang ?? item.sumber ?? item.riwayat ?? '').trim();
      const rawTags = Array.isArray(item.tag)
        ? item.tag.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
        : [];
      if (!title || !arabic) return;
      const cat = classifyDoaCategory(title, group);
      mapped.push({
        id: `api-doa-${String(item.id ?? idx)}`,
        categoryId: cat.id,
        category: cat.label,
        title,
        arabic,
        latin,
        translation,
        source: extractShortSource(rawTentang),
        description: rawTentang || (group ? `${group}\n\nSumber: eQuran.id` : 'Sumber: eQuran.id'),
        tags: rawTags.length > 0 ? rawTags : ['doa'],
      });
    });

    if (mapped.length === 0) throw new Error('No valid doa entries');

    // Prepend 7 curated Doa Setelah Shalat prayers + deduplicate against API
    const curatedTitles = new Set(DOA_SETELAH_SHALAT_LIST.map((d) => d.title.toLowerCase()));
    const filteredApi = mapped.filter((m) => !curatedTitles.has(m.title.toLowerCase()));
    const combined = [...DOA_SETELAH_SHALAT_LIST, ...filteredApi];
    safeWriteCache(DOA_CACHE_KEY, combined);
    return { items: combined, fromApi: true };
  } catch {
    if (cached && cached.length > 0) {
      return { items: cached, fromApi: true };
    }
    return { items: DOA_LIST, fromApi: false };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Splits an Arabic ayah into playable word tokens, removing standalone waqaf signs
 * and trailing ornament glyphs so Susun Kalam tiles stay clean and fair.
 */
export function tokenizeArabicAyah(teksArab: string): string[] {
  const WAQAF_REGEX = /^[\u06D6-\u06ED\u0600-\u0605\u06DD\u06DE\u06E9\u08D4-\u08E1\uFD3E\uFD3F\u0640\s.,،؛؟!۝۞]+$/;
  return teksArab
    .replace(/[\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g, '') // strip inline waqaf/sajdah marks
    .trim()
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 0 && !WAQAF_REGEX.test(w));
}

export function toArabicIndicDigits(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num)
    .split('')
    .map((ch) => digits[Number(ch)] ?? ch)
    .join('');
}

/**
 * Safely renders Tajwid-highlighted Arabic text using React spans (no dangerouslySetInnerHTML).
 */
export function renderTajwidArabic(text: string, enabled: boolean): React.ReactNode {
  if (!enabled) return text;
  const words = text.split(' ');
  return words.map((word, idx) => {
    const isGhunnah = /[نم]\u0651/.test(word) || /[نم]\u064E?\u0651/.test(word);
    const isQalqalah = /[قطبجد]\u0652/.test(word);
    const isMad = /[آ\u0653\u0670]/.test(word);
    const isTanwinOrNunSukun = /ن\u0652|[\u064B\u064C\u064D]/.test(word);

    let colorClass = '';
    let title = '';
    if (isGhunnah) {
      colorClass = 'text-[#059669]';
      title = 'Ghunnah (dengung 2 harakat)';
    } else if (isQalqalah) {
      colorClass = 'text-[#D97706]';
      title = 'Qalqalah (pantulan)';
    } else if (isMad) {
      colorClass = 'text-[#BE123C]';
      title = 'Mad (bacaan panjang)';
    } else if (isTanwinOrNunSukun) {
      colorClass = 'text-[#2563EB]';
      title = 'Hukum Nun Sukun / Tanwin';
    }

    return React.createElement(
      React.Fragment,
      { key: idx },
      colorClass
        ? React.createElement('span', { className: colorClass, title }, word)
        : word,
      idx < words.length - 1 ? ' ' : ''
    );
  });
}

/** Standard Juz starting surah ranges (inclusive start surah numbers for filtering) */
export const JUZ_SURAH_RANGES: Record<number, [number, number]> = {
  1: [1, 2], 2: [2, 2], 3: [2, 3], 4: [3, 4], 5: [4, 4],
  6: [4, 5], 7: [5, 6], 8: [6, 7], 9: [7, 8], 10: [8, 9],
  11: [9, 11], 12: [11, 12], 13: [12, 14], 14: [15, 16], 15: [17, 18],
  16: [18, 20], 17: [21, 22], 18: [23, 25], 19: [25, 27], 20: [27, 29],
  21: [29, 33], 22: [33, 36], 23: [36, 39], 24: [39, 41], 25: [41, 45],
  26: [46, 51], 27: [51, 57], 28: [58, 66], 29: [67, 77], 30: [78, 114],
};
