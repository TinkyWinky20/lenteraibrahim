import { HADITS_40_SHAHIH } from '../data/hadits40Data';

export type HadithBookId =
  | 'bukhari'
  | 'muslim'
  | 'abu-daud'
  | 'tirmidzi'
  | 'nasai'
  | 'ibnu-majah'
  | 'ahmad'
  | 'malik'
  | 'darimi';

export type HadithBookCategory = 'SHAHIH' | 'SUNAN' | 'MUSNAD' | 'MUWATHA';

export interface HadithBookMeta {
  id: HadithBookId;
  name: string;
  fullTitle: string;
  imam: string;
  available: number;
  category: HadithBookCategory;
  iconBg: string;
  iconBorder: string;
  iconText: string;
  badgeCls: string;
}

export interface ApiHadithItem {
  number: number;
  arab: string;
  id: string;
}

export interface LoadedHadithBook {
  bookId: HadithBookId;
  hadiths: ApiHadithItem[];
  available: number;
  isFullBook: boolean;
  fromCache: boolean;
}

const BOOK_COUNTS_KEY = 'lentera_hadits_book_counts_v2';
const IDB_NAME = 'lentera_hadits_idb_v1';
const IDB_STORE = 'books';

const memoryBookCache = new Map<HadithBookId, ApiHadithItem[]>();
const inflightLoads = new Map<HadithBookId, Promise<LoadedHadithBook>>();

export const HADITH_BOOKS_META: HadithBookMeta[] = [
  {
    id: 'bukhari',
    name: 'HR. Bukhari',
    fullTitle: 'Shahih HR. Bukhari',
    imam: 'Imam Muhammad bin Ismail Al-Bukhari',
    available: 6638,
    category: 'SHAHIH',
    iconBg: 'bg-[#DDF3E4]',
    iconBorder: 'border-[#52A877]',
    iconText: 'text-[#14532D]',
    badgeCls: 'bg-[#E6F4EC] text-[#1F6352] border-[#B7D7C8]',
  },
  {
    id: 'muslim',
    name: 'HR. Muslim',
    fullTitle: 'Shahih HR. Muslim',
    imam: 'Imam Muslim bin Al-Hajjaj An-Naisaburi',
    available: 4930,
    category: 'SHAHIH',
    iconBg: 'bg-[#D6F0EC]',
    iconBorder: 'border-[#3E9C90]',
    iconText: 'text-[#134E4A]',
    badgeCls: 'bg-[#E4F4F2] text-[#0F766E] border-[#99D6CE]',
  },
  {
    id: 'abu-daud',
    name: 'HR. Abu Daud',
    fullTitle: 'Sunan HR. Abu Daud',
    imam: 'Imam Abu Daud As-Sijistani',
    available: 4419,
    category: 'SUNAN',
    iconBg: 'bg-[#FEF3C7]',
    iconBorder: 'border-[#D9A73B]',
    iconText: 'text-[#92400E]',
    badgeCls: 'bg-[#FEF9E7] text-[#B45309] border-[#F3D999]',
  },
  {
    id: 'tirmidzi',
    name: 'HR. Tirmidzi',
    fullTitle: 'Sunan HR. Tirmidzi',
    imam: 'Imam Abu Isa At-Tirmidzi',
    available: 3625,
    category: 'SUNAN',
    iconBg: 'bg-[#FFEDD5]',
    iconBorder: 'border-[#E08A43]',
    iconText: 'text-[#9A3412]',
    badgeCls: 'bg-[#FFF3E6] text-[#C2410C] border-[#F7C99E]',
  },
  {
    id: 'nasai',
    name: "HR. Nasa'i",
    fullTitle: "Sunan HR. Nasa'i",
    imam: "Imam Ahmad bin Syu'aib An-Nasa'i",
    available: 5364,
    category: 'SUNAN',
    iconBg: 'bg-[#DBEAFE]',
    iconBorder: 'border-[#5B9BF3]',
    iconText: 'text-[#1E3A8A]',
    badgeCls: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  },
  {
    id: 'ibnu-majah',
    name: 'HR. Ibnu Majah',
    fullTitle: 'Sunan HR. Ibnu Majah',
    imam: 'Imam Muhammad bin Yazid Ibnu Majah',
    available: 4285,
    category: 'SUNAN',
    iconBg: 'bg-[#E9E4FA]',
    iconBorder: 'border-[#8B75D9]',
    iconText: 'text-[#4C1D95]',
    badgeCls: 'bg-[#F3F0FD] text-[#6D28D9] border-[#CEC3F5]',
  },
  {
    id: 'ahmad',
    name: 'HR. Ahmad',
    fullTitle: 'Musnad HR. Ahmad',
    imam: 'Imam Ahmad bin Hanbal',
    available: 4305,
    category: 'MUSNAD',
    iconBg: 'bg-[#FCE7F3]',
    iconBorder: 'border-[#DB6FA4]',
    iconText: 'text-[#9D174D]',
    badgeCls: 'bg-[#FDF2F8] text-[#BE185D] border-[#F5BFE0]',
  },
  {
    id: 'malik',
    name: 'HR. Malik',
    fullTitle: 'Muwatha HR. Malik',
    imam: 'Imam Malik bin Anas',
    available: 1587,
    category: 'MUWATHA',
    iconBg: 'bg-[#E0F2FE]',
    iconBorder: 'border-[#4FA3D9]',
    iconText: 'text-[#0C4A6E]',
    badgeCls: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]',
  },
  {
    id: 'darimi',
    name: 'HR. Darimi',
    fullTitle: 'Sunan HR. Darimi',
    imam: 'Imam Abdullah bin Abdurrahman Ad-Darimi',
    available: 2949,
    category: 'SUNAN',
    iconBg: 'bg-[#F3EFE2]',
    iconBorder: 'border-[#B6A175]',
    iconText: 'text-[#5C4924]',
    badgeCls: 'bg-[#F8F5EC] text-[#785E2B] border-[#E0D3B5]',
  },
];

export function getBookMeta(bookId: string): HadithBookMeta {
  return HADITH_BOOKS_META.find((b) => b.id === bookId) ?? HADITH_BOOKS_META[0];
}

function saveBookCount(bookId: HadithBookId, count: number): void {
  if (!Number.isFinite(count) || count <= 0) return;
  try {
    const raw = localStorage.getItem(BOOK_COUNTS_KEY);
    const map: Record<string, number> = raw ? JSON.parse(raw) : {};
    map[bookId] = count;
    localStorage.setItem(BOOK_COUNTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCachedBooks(): HadithBookMeta[] {
  try {
    const raw = localStorage.getItem(BOOK_COUNTS_KEY);
    if (!raw) return HADITH_BOOKS_META;
    const counts = JSON.parse(raw) as Record<string, number>;
    return HADITH_BOOKS_META.map((meta) => ({
      ...meta,
      available:
        typeof counts[meta.id] === 'number' && counts[meta.id] > 0
          ? counts[meta.id]
          : meta.available,
    }));
  } catch {
    return HADITH_BOOKS_META;
  }
}

/* ---------- Lightweight IndexedDB helpers for full books ---------- */
function openIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readBookFromIdb(bookId: HadithBookId): Promise<ApiHadithItem[] | null> {
  const db = await openIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(bookId);
      req.onsuccess = () => {
        const data = req.result;
        if (Array.isArray(data) && data.length > 0) {
          resolve(data as ApiHadithItem[]);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeBookToIdb(bookId: HadithBookId, list: ApiHadithItem[]): Promise<void> {
  const db = await openIdb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(list, bookId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/* ---------- Multi-source CDN fetcher with timeout ---------- */
async function fetchJsonWithTimeout(url: string, timeoutMs: number): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'force-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    window.clearTimeout(timer);
  }
}

function normalizeHadithArray(raw: unknown): ApiHadithItem[] | null {
  const arr = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray((raw as { data?: { hadiths?: unknown[] } }).data?.hadiths)
    ? (raw as { data: { hadiths: unknown[] } }).data.hadiths
    : null;
  if (!arr || arr.length === 0) return null;

  const cleaned: ApiHadithItem[] = [];
  for (let i = 0; i < arr.length; i++) {
    const item = arr[i] as { number?: number; arab?: string; id?: string } | null;
    if (!item || typeof item.arab !== 'string') continue;
    const num = typeof item.number === 'number' && Number.isFinite(item.number) ? item.number : i + 1;
    cleaned.push({
      number: num,
      arab: item.arab,
      id: typeof item.id === 'string' ? item.id : '',
    });
  }
  return cleaned.length > 0 ? cleaned : null;
}

function buildLocalFallback(book: HadithBookMeta): ApiHadithItem[] {
  const matched = HADITS_40_SHAHIH.filter((h) => {
    const s = h.source.toLowerCase();
    if (book.id === 'bukhari') return s.includes('bukhari');
    if (book.id === 'muslim') return s.includes('muslim');
    if (book.id === 'tirmidzi') return s.includes('tirmidzi');
    return true;
  });
  const pool = matched.length > 0 ? matched : HADITS_40_SHAHIH;
  return pool.map((h) => ({
    number: h.id,
    arab: h.arabic,
    id: `${h.translation} (${h.narrator} — ${h.source})`,
  }));
}

/**
 * Loads the complete hadith array for a book using:
 * 1. In-memory cache (0ms)
 * 2. IndexedDB persistent cache (instant offline across sessions)
 * 3. jsDelivr static CDN (primary, fast global CORS)
 * 4. GitHub Raw mirror (fallback 2)
 * 5. Dynamic Gading API range 1-20 (fallback 3)
 * 6. Local curated 40 Shahih Hadits (final silent fallback)
 */
export async function loadFullHadithBook(bookId: HadithBookId): Promise<LoadedHadithBook> {
  const meta = getBookMeta(bookId);

  // 1. In-memory hit (0ms)
  const mem = memoryBookCache.get(bookId);
  if (mem && mem.length > 0) {
    return {
      bookId,
      hadiths: mem,
      available: mem.length,
      isFullBook: mem.length > 40,
      fromCache: true,
    };
  }

  // Deduplicate simultaneous calls for the same book
  const existing = inflightLoads.get(bookId);
  if (existing) return existing;

  const task = (async (): Promise<LoadedHadithBook> => {
    // 2. IndexedDB hit
    const idbData = await readBookFromIdb(bookId);
    if (idbData && idbData.length > 0) {
      memoryBookCache.set(bookId, idbData);
      saveBookCount(bookId, idbData.length);
      return {
        bookId,
        hadiths: idbData,
        available: idbData.length,
        isFullBook: idbData.length > 40,
        fromCache: true,
      };
    }

    // 3. Multi-Source CDN Fallback chain
    const sources: { url: string; timeoutMs: number; full: boolean }[] = [
      {
        url: `https://cdn.jsdelivr.net/gh/gadingnst/hadith-api@master/books/${bookId}.json`,
        timeoutMs: 14000,
        full: true,
      },
      {
        url: `https://raw.githubusercontent.com/gadingnst/hadith-api/master/books/${bookId}.json`,
        timeoutMs: 14000,
        full: true,
      },
      {
        url: `https://api.hadith.gading.dev/books/${bookId}?range=1-20`,
        timeoutMs: 8000,
        full: false,
      },
    ];

    for (const src of sources) {
      try {
        const raw = await fetchJsonWithTimeout(src.url, src.timeoutMs);
        const list = normalizeHadithArray(raw);
        if (list && list.length > 0) {
          memoryBookCache.set(bookId, list);
          if (src.full) {
            saveBookCount(bookId, list.length);
            void writeBookToIdb(bookId, list);
          }
          return {
            bookId,
            hadiths: list,
            available: src.full ? list.length : meta.available,
            isFullBook: src.full,
            fromCache: false,
          };
        }
      } catch {
        // Proceed silently to next mirror
      }
    }

    // 4. Final local fallback
    const localList = buildLocalFallback(meta);
    return {
      bookId,
      hadiths: localList,
      available: meta.available,
      isFullBook: false,
      fromCache: false,
    };
  })();

  inflightLoads.set(bookId, task);
  try {
    return await task;
  } finally {
    inflightLoads.delete(bookId);
  }
}

export function isBookCachedInMemory(bookId: HadithBookId): boolean {
  const mem = memoryBookCache.get(bookId);
  return Boolean(mem && mem.length > 0);
}
