import { useUiText } from '../../services/UiLanguageContext';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Filter,
  Heart,
  History,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { DOA_CATEGORIES, DOA_LIST, DZIKIR_LIST, type DoaItem } from '../../data/worshipData';
import { fetchDailyDoasFromApi, getCachedDailyDoas } from '../../services/equranApi';
import type { CustomTasbihPreset, DoaLastState, DzikirLastState, UserProgress } from '../../types';
import { ModalBase } from '../AppModals';

interface DoaViewProps {
  progress: UserProgress;
  onToggleFavorite: (id: string) => void;
  onUpdateDoaState: (patch: Partial<DoaLastState>) => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

const VALID_CATEGORY_IDS = new Set(DOA_CATEGORIES.map((c) => c.id));

export const DoaView: React.FC<DoaViewProps> = ({
  progress,
  onToggleFavorite,
  onUpdateDoaState,
  onToast,
}) => {
  const uiText = useUiText();
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [doaItems, setDoaItems] = useState<DoaItem[]>(() => getCachedDailyDoas() ?? DOA_LIST);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    fetchDailyDoasFromApi()
      .then(({ items }) => {
        if (!cancelled && items.length > 0) {
          setDoaItems(items);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const rawCategoryId = progress.doaLastState?.categoryId ?? null;
  const selectedCategoryId =
    rawCategoryId && VALID_CATEGORY_IDS.has(rawCategoryId) ? rawCategoryId : null;
  const selectedDoaId = progress.doaLastState?.doaId ?? null;
  const favoriteDoas = progress.favoriteDoas ?? [];

  // Reset the mobile reading position only when opening a different category or prayer.
  useEffect(() => {
    if (window.matchMedia('(max-width: 767px)').matches) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [selectedCategoryId, selectedDoaId]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    DOA_CATEGORIES.forEach((c) => {
      map[c.id] = 0;
    });
    doaItems.forEach((d) => {
      map[d.categoryId] = (map[d.categoryId] ?? 0) + 1;
    });
    return map;
  }, [doaItems]);

  const selectedCategory = useMemo(
    () => DOA_CATEGORIES.find((c) => c.id === selectedCategoryId) ?? null,
    [selectedCategoryId]
  );

  const selectedDoa = useMemo(
    () => (selectedDoaId ? doaItems.find((d) => d.id === selectedDoaId) ?? null : null),
    [doaItems, selectedDoaId]
  );

  const trimmedQuery = query.trim().toLowerCase();

  const filteredDoas = useMemo(() => {
    return doaItems.filter((d) => {
      if (selectedCategoryId && !trimmedQuery && !selectedTag) {
        return d.categoryId === selectedCategoryId;
      }
      if (selectedTag) {
        const hasTag = (d.tags ?? []).some((t) => t.toLowerCase() === selectedTag.toLowerCase());
        if (!hasTag) return false;
      }
      if (selectedCategoryId && (trimmedQuery || selectedTag)) {
        if (d.categoryId !== selectedCategoryId) return false;
      }
      if (trimmedQuery) {
        const tagsStr = (d.tags ?? []).join(' ');
        const hay = `${d.title} ${d.category} ${tagsStr} ${d.translation} ${d.latin} ${d.source}`.toLowerCase();
        return hay.includes(trimmedQuery);
      }
      return true;
    });
  }, [doaItems, selectedCategoryId, selectedTag, trimmedQuery]);

  const handleCopyDoa = async (doa: DoaItem) => {
    const text = `${doa.title}\n\n${doa.arabic}\n\n${doa.latin}\n\nArtinya:\n"${doa.translation}"\n\n(${doa.source})`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored gracefully in restricted iframe contexts
    }
    onToast('Doa berhasil disalin!');
  };

  const handleSelectCategory = (catId: string | null) => {
    setSelectedTag(null);
    onUpdateDoaState({ categoryId: catId, doaId: null });
  };

  const handleTagClick = (tag: string) => {
    setQuery('');
    setSelectedTag(tag.toLowerCase());
    onUpdateDoaState({ categoryId: null, doaId: null });
  };

  // =====================================================================
  // TINGKAT 3 — LAYAR BACA DETAIL DOA
  // =====================================================================
  if (selectedDoa) {
    const isFav = favoriteDoas.includes(selectedDoa.id);
    const catInfo = DOA_CATEGORIES.find((c) => c.id === selectedDoa.categoryId);
    const siblingDoas = doaItems.filter((d) => d.categoryId === selectedDoa.categoryId);
    const idx = siblingDoas.findIndex((d) => d.id === selectedDoa.id);
    const prevDoa = idx > 0 ? siblingDoas[idx - 1] : null;
    const nextDoa = idx >= 0 && idx < siblingDoas.length - 1 ? siblingDoas[idx + 1] : null;
    const tags = selectedDoa.tags && selectedDoa.tags.length > 0 ? selectedDoa.tags : ['doa'];
    const detailDescription =
      selectedDoa.description && selectedDoa.description.trim().length > 0
        ? selectedDoa.description.trim()
        : selectedDoa.source;

    return (
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
          <button
            type="button"
            onClick={() =>
              onUpdateDoaState({ categoryId: selectedDoa.categoryId, doaId: null })
            }
            className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{uiText("Kembali ke Daftar Doa")}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!prevDoa}
              onClick={() =>
                prevDoa && onUpdateDoaState({ categoryId: prevDoa.categoryId, doaId: prevDoa.id })
              }
              className="btn-3d-cream px-3 py-2 text-xs inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              disabled={!nextDoa}
              onClick={() =>
                nextDoa && onUpdateDoaState({ categoryId: nextDoa.categoryId, doaId: nextDoa.id })
              }
              className="btn-3d-cream px-3 py-2 text-xs inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>{uiText("Berikutnya")}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Main Detail Card */}
        <article className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-3xl overflow-hidden shadow-sm">
          {/* Header Banner Hijau Zamrud */}
          <div className="bg-[#1F6352] px-6 py-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-[#164A3D]">
            <div className="min-w-0 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#154539] border border-[#FCD34D]/35 text-[#FCD34D] text-[10px] font-extrabold tracking-wider uppercase">
                <span aria-hidden="true">📿</span>
                <span>{(catInfo?.title ?? selectedDoa.category).toUpperCase()}</span>
              </div>
              <h1 className="text-xl md:text-2xl font-extrabold leading-tight tracking-tight">
                {uiText(selectedDoa.title)}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
              <button
                type="button"
                onClick={() => {
                  onToggleFavorite(selectedDoa.id);
                  onToast(isFav ? 'Dihapus dari favorit' : 'Disimpan ke doa favorit');
                }}
                aria-label="Simpan doa favorit"
                className={`w-9 h-9 rounded-full border-2 border-b-[3px] flex items-center justify-center transition-all active:translate-y-[2px] cursor-pointer ${
                  isFav
                    ? 'bg-rose-500 border-rose-700 text-white'
                    : 'bg-white/15 border-white/25 hover:bg-white/25 text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => handleCopyDoa(selectedDoa)}
                className="btn-3d-gold px-3.5 py-1.5 text-xs !rounded-full inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Salin Doa</span>
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5">
            {/* Arabic Text Box */}
            <div className="bg-[#F7F2E7] border border-[#E6DEC8] rounded-2xl p-6 text-right">
              <p className="font-arabic text-2xl md:text-3xl leading-[2.3] text-[#1F2937]">
                {selectedDoa.arabic}
              </p>
            </div>

            {/* Bacaan Latin */}
            {selectedDoa.latin && (
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500 mb-1.5">{uiText("Bacaan Latin")}</div>
                <p className="italic font-semibold text-sm text-[#1F6352] leading-relaxed">
                  {selectedDoa.latin}
                </p>
              </div>
            )}

            {/* Artinya */}
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500 mb-1.5">{uiText("Artinya")}</div>
              <p className="text-sm text-[#1F2937] leading-relaxed">
                &ldquo;{selectedDoa.translation}&rdquo;
              </p>
            </div>

            {/* Keterangan & Sumber */}
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center gap-1">
                <span aria-hidden="true">✨</span>
                <span>Keterangan &amp; Sumber</span>
              </div>
              <div className="bg-[#F7F2E7] border border-[#E6DEC8] rounded-xl p-4 text-xs text-[#43524B] leading-relaxed whitespace-pre-line">
                {detailDescription}
              </div>
            </div>

            {/* Tags Footer */}
            <div className="pt-3 border-t border-[#E6DEC8] flex flex-wrap items-center gap-2">
              <Tag className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagClick(tag)}
                  className="px-2.5 py-1 rounded-full bg-[#EFE9DA] hover:bg-[#1F6352] hover:text-white border border-[#DFD5C0] text-[11px] font-bold text-[#43524B] transition-colors cursor-pointer"
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>
        </article>
      </div>
    );
  }

  // =====================================================================
  // TINGKAT 1 & TINGKAT 2
  // =====================================================================
  const isListing = Boolean(selectedCategoryId || trimmedQuery || selectedTag);

  const bannerTitle = selectedCategory
    ? selectedCategory.title
    : selectedTag
    ? `Doa Tag #${selectedTag}`
    : trimmedQuery
    ? 'Hasil Pencarian Doa'
    : 'Doa-Doa Pilihan';

  const bannerSubtitle = selectedCategory
    ? selectedCategory.subtitle
    : selectedTag
    ? `Menampilkan seluruh doa yang memiliki label #${selectedTag}.`
    : trimmedQuery
    ? `Menampilkan doa yang cocok dengan kata kunci "${query.trim()}".`
    : 'Pilih kategori doa di bawah ini atau langsung cari judul doa yang ingin dibaca.';

  const bannerBadge = isListing
    ? `${filteredDoas.length} Doa`
    : `${DOA_CATEGORIES.length} Kategori • ${doaItems.length} Doa`;

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Banner Hijau Zamrud */}
      <div className="bg-[#1F6352] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-2 border-[#164A3D] border-b-4 shadow-sm">
        <div className="min-w-0">
          <h1 className="text-2xl md:text-[26px] font-extrabold tracking-tight leading-tight">
            {bannerTitle}
          </h1>
          <p className="text-xs md:text-sm text-white/85 mt-1 leading-relaxed">
            {bannerSubtitle}
          </p>
        </div>

        <span className="self-start sm:self-center shrink-0 px-4 py-1.5 rounded-full bg-white/12 border border-white/20 text-[#FCD34D] text-xs font-extrabold whitespace-nowrap tabular-nums">
          {bannerBadge}
        </span>
      </div>

      {/* Baris Pencarian & Filter */}
      <div className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-2.5 flex flex-col md:flex-row gap-2.5 shadow-[0_3px_8px_rgba(45,38,25,0.04)]">
        {isListing && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedTag(null);
              onUpdateDoaState({ categoryId: null, doaId: null });
            }}
            className="btn-3d-cream px-3.5 py-2 text-xs whitespace-nowrap inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Semua Kategori</span>
          </button>
        )}

        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={uiText("Cari judul doa, kategori, atau tag...")}
            className="w-full bg-[#FBF8F1] border-2 border-[#E2D8C3] focus:border-[#1F6352] focus:outline-none rounded-xl pl-10 pr-9 py-2.5 text-xs font-medium text-[#1F2937] placeholder:text-gray-400 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={uiText("Hapus pencarian")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg hover:bg-[#EFE9DA] flex items-center justify-center text-gray-500 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="relative md:w-64 shrink-0">
          <Filter className="w-3.5 h-3.5 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={selectedCategoryId ?? 'all'}
            onChange={(e) => {
              const val = e.target.value;
              handleSelectCategory(val === 'all' ? null : val);
            }}
            aria-label={uiText("Filter kategori doa")}
            className="w-full appearance-none bg-[#FBF8F1] border-2 border-[#E2D8C3] focus:border-[#1F6352] focus:outline-none rounded-xl pl-9 pr-8 py-2.5 text-xs font-bold text-[#1F2937] cursor-pointer transition-colors"
          >
            <option value="all">Semua Kategori ({doaItems.length})</option>
            {DOA_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {uiText(cat.title)} ({categoryCounts[cat.id] ?? 0})
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Active Tag Chip */}
      {selectedTag && (
        <div className="flex items-center gap-2 text-xs">
          <span className="text-gray-500 font-semibold">{uiText("Filter tag aktif:")}</span>
          <button
            type="button"
            onClick={() => setSelectedTag(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1F6352] text-white font-bold cursor-pointer"
          >
            <span>#{selectedTag}</span>
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* TINGKAT 1 — GRID 9 KARTU KATEGORI */}
      {!isListing && (
        <div className="category-grid doa-category-grid grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {DOA_CATEGORIES.map((cat) => {
            const count = categoryCounts[cat.id] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className="card-3d-tactile p-4 flex items-center justify-between gap-2 text-left"
              >
                <span
                  className="w-12 h-12 rounded-xl border-2 border-b-4 overflow-hidden shrink-0 flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"
                  style={{
                    backgroundColor: cat.bgTint,
                    borderColor: cat.borderTint,
                    borderBottomColor: cat.bottomBorderTint,
                  }}
                >
                  <img
                    src={cat.iconSrc}
                    alt={uiText(cat.title)}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </span>

                <div className="flex-1 px-2 min-w-0">
                  <div className="text-xs font-extrabold text-[#1F2937] break-words">
                    {uiText(cat.title)}
                  </div>
                  <div className="text-[11px] font-medium text-gray-500 mt-0.5 tabular-nums">
                    {count} Doa
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
              </button>
            );
          })}
        </div>
      )}

      {/* TINGKAT 2 — GRID 3 KOLOM DAFTAR DOA */}
      {isListing && (
        <div>
          {isLoading && filteredDoas.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[72px] rounded-2xl bg-[#FCF9F2] border-2 border-[#E2D8C3] animate-pulse"
                />
              ))}
            </div>
          ) : filteredDoas.length === 0 ? (
            <div className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-10 text-center space-y-2">
              <p className="text-sm font-extrabold text-[#1F2937]">{uiText("Doa tidak ditemukan")}</p>
              <p className="text-xs text-gray-500">{uiText("Coba kata kunci lain atau pilih salah satu dari 9 kategori doa.")}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {filteredDoas.map((doa) => (
                <button
                  key={doa.id}
                  type="button"
                  onClick={() =>
                    onUpdateDoaState({ categoryId: doa.categoryId, doaId: doa.id })
                  }
                  className="card-3d-tactile p-4 flex items-center justify-between gap-2 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-[#1F2937] leading-snug">
                      {uiText(doa.title)}
                    </div>
                    <div className="text-[11px] font-medium text-gray-500 mt-0.5 truncate">
                      {doa.category}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface DzikirViewProps {
  progress: UserProgress;
  onAddDzikir: (count: number, xpDelta?: number) => void;
  onUpdateDzikirState: (patch: Partial<DzikirLastState>) => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

type DzikirCategoryKey = 'pagi' | 'petang' | 'sholat' | 'wirid';

interface DzikirCategoryMeta {
  id: DzikirCategoryKey;
  title: string;
  count: number;
  iconSrc: string;
  bgTint: string;
  borderTint: string;
  bottomBorderTint: string;
  subtitle: string;
}

const DZIKIR_CATEGORIES: DzikirCategoryMeta[] = [
  {
    id: 'pagi',
    title: 'Dzikir Pagi',
    count: 7,
    iconSrc: '/assets/aistudio/image_3015d1c5.webp',
    bgTint: '#FEF3C7',
    borderTint: '#E5CA77',
    bottomBorderTint: '#CFAF4E',
    subtitle: 'Rangkaian dzikir pembuka hari selepas waktu Subuh',
  },
  {
    id: 'petang',
    title: 'Dzikir Petang',
    count: 7,
    iconSrc: '/assets/aistudio/image_0c202951.webp',
    bgTint: '#EEE8FB',
    borderTint: '#C8B8E8',
    bottomBorderTint: '#AE9AD6',
    subtitle: 'Rangkaian dzikir penjaga hati menjelang waktu malam',
  },
  {
    id: 'sholat',
    title: 'Setelah Sholat',
    count: 7,
    iconSrc: '/assets/aistudio/image_191cb01e.webp',
    bgTint: '#FEE7CE',
    borderTint: '#E5B98A',
    bottomBorderTint: '#CE9B64',
    subtitle: 'Dzikir ma’tsur seusai salam dari sholat fardhu',
  },
  {
    id: 'wirid',
    title: 'Wirid Harian',
    count: 4,
    iconSrc: '/assets/aistudio/image_8e4383fd.webp',
    bgTint: '#D6F2EC',
    borderTint: '#8ACBBF',
    bottomBorderTint: '#65B1A3',
    subtitle: 'Amalan ringan berlipat pahala sepanjang hari',
  },
];

const DEFAULT_TASBIH_PRESETS: CustomTasbihPreset[] = [
  {
    id: 'subhanallah',
    label: 'Subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    latin: 'Subhaanallaah',
    meaning: 'Mahasuci Allah',
  },
  {
    id: 'alhamdulillah',
    label: 'Alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    latin: 'Alhamdulillaah',
    meaning: 'Segala puji bagi Allah',
  },
  {
    id: 'allahuakbar',
    label: 'Allahu Akbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    latin: 'Allaahu Akbar',
    meaning: 'Allah Mahabesar',
  },
  {
    id: 'istighfar',
    label: 'Istighfar',
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ',
    latin: 'Astaghfirullaahal-‘Azhiim',
    meaning: 'Aku memohon ampun kepada Allah Yang Maha Agung',
  },
  {
    id: 'tahlil',
    label: 'Tahlil',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    latin: 'Laa ilaaha illallaah',
    meaning: 'Tiada Tuhan yang berhak disembah selain Allah',
  },
  {
    id: 'shalawat',
    label: 'Shalawat',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    latin: 'Allaahumma shalli ‘alaa Muhammad',
    meaning: 'Ya Allah, limpahkan shalawat kepada Nabi Muhammad ﷺ',
  },
];

const TARGET_OPTIONS = [
  { value: 33, label: '33x' },
  { value: 99, label: '99x' },
  { value: 100, label: '100x' },
  { value: 0, label: 'Bebas' },
];

const VALID_DZIKIR_TABS = new Set<DzikirLastState['tab']>([
  'hub',
  'pagi',
  'petang',
  'sholat',
  'wirid',
  'tasbih',
]);

function formatLcdDigits(value: number): { leading: string; active: string } {
  const safe = Math.max(0, Math.floor(value));
  const raw = String(safe);
  const padded = safe < 10000 ? raw.padStart(4, '0') : raw;
  if (safe === 0) {
    return { leading: padded.slice(0, -1), active: padded.slice(-1) };
  }
  const firstNonZero = padded.search(/[1-9]/);
  if (firstNonZero <= 0) {
    return { leading: '', active: padded };
  }
  return {
    leading: padded.slice(0, firstNonZero),
    active: padded.slice(firstNonZero),
  };
}

function formatDayShort(dateStr: string): string {
  try {
    const dt = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(dt.getTime())) return dateStr.slice(-2);
    return dt.toLocaleDateString('id-ID', { weekday: 'short' });
  } catch {
    return dateStr.slice(-2);
  }
}

export const DzikirView: React.FC<DzikirViewProps> = ({
  progress,
  onAddDzikir,
  onUpdateDzikirState,
  onToast,
}) => {
  const uiText = useUiText();
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmResetTasbihOpen, setConfirmResetTasbihOpen] = useState(false);
  const [confirmResetSessionOpen, setConfirmResetSessionOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [celebrateBanner, setCelebrateBanner] = useState(false);
  const [ripples, setRipples] = useState<number[]>([]);

  // Form states for "+ Tambah Dzikir"
  const [newLabel, setNewLabel] = useState('');
  const [newArabic, setNewArabic] = useState('');
  const [newLatin, setNewLatin] = useState('');
  const [newMeaning, setNewMeaning] = useState('');

  const audioCtxRef = useRef<AudioContext | null>(null);
  const rippleTimersRef = useRef<number[]>([]);
  const celebrateTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      rippleTimersRef.current.forEach((id) => window.clearTimeout(id));
      rippleTimersRef.current = [];
      if (celebrateTimerRef.current !== null) {
        window.clearTimeout(celebrateTimerRef.current);
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const state = progress.dzikirLastState;
  const activeTab: DzikirLastState['tab'] = VALID_DZIKIR_TABS.has(state?.tab) ? state.tab : 'hub';
  const target = typeof state?.target === 'number' ? state.target : 33;
  const count = Math.max(0, state?.tasbihCount ?? 0);
  const presetId = state?.presetId ?? 'subhanallah';
  const customPresets = state?.customPresets ?? [];
  const itemCounts = state?.itemCounts ?? {};

  const allPresets = useMemo(
    () => [...DEFAULT_TASBIH_PRESETS, ...customPresets],
    [customPresets]
  );

  const activePresetIdx = Math.max(
    0,
    allPresets.findIndex((p) => p.id === presetId)
  );
  const activePreset = allPresets[activePresetIdx] ?? DEFAULT_TASBIH_PRESETS[0];

  const todayRecord = progress.dzikirHistory[progress.dzikirHistory.length - 1];
  const todayCount = todayRecord?.count ?? 0;

  const playSoftClick = () => {
    if (progress.settings?.soundEnabled === false) return;
    try {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + 0.032);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.038);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.042);
    } catch {
      // Ignore Web Audio restriction errors
    }
  };

  const handleOpenTab = (nextTab: DzikirLastState['tab']) => {
    setSearchQuery('');
    onUpdateDzikirState({ tab: nextTab });
  };

  const handleTasbihTap = () => {
    try {
      navigator.vibrate?.(25);
    } catch {
      // ignore
    }
    playSoftClick();

    const rippleId = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-2), rippleId]);
    const tid = window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r !== rippleId));
      rippleTimersRef.current = rippleTimersRef.current.filter((id) => id !== tid);
    }, 560);
    rippleTimersRef.current.push(tid);

    const next = count + 1;
    onUpdateDzikirState({ tasbihCount: next });
    const bonusXp = target > 0 && next === target ? 10 : next % 33 === 0 ? 5 : 0;
    onAddDzikir(1, bonusXp);

    if (target > 0 && next === target) {
      setCelebrateBanner(true);
      if (celebrateTimerRef.current !== null) {
        window.clearTimeout(celebrateTimerRef.current);
      }
      celebrateTimerRef.current = window.setTimeout(() => {
        setCelebrateBanner(false);
      }, 3600);
      onToast(`MasyaAllah! Target ${target}x ${activePreset.label} tercapai +10 XP`);
    }
  };

  const handleConfirmResetTasbih = () => {
    onUpdateDzikirState({ tasbihCount: 0 });
    setCelebrateBanner(false);
    setConfirmResetTasbihOpen(false);
    onToast('Hitungan tasbih kembali ke nol');
  };

  const handleAddCustomPreset = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newLabel.trim();
    if (!label) {
      onToast('Nama dzikir wajib diisi');
      return;
    }
    const id = `custom-${Date.now()}`;
    const created: CustomTasbihPreset = {
      id,
      label,
      arabic: newArabic.trim(),
      latin: newLatin.trim() || label,
      meaning: newMeaning.trim() || 'Bacaan dzikir pilihan pribadi',
    };
    onUpdateDzikirState({
      customPresets: [...customPresets, created],
      presetId: id,
      tasbihCount: 0,
    });
    setNewLabel('');
    setNewArabic('');
    setNewLatin('');
    setNewMeaning('');
    setAddModalOpen(false);
    onToast(`"${label}" ditambahkan ke Tasbih Digital`);
  };

  const handleDeleteCustomPreset = (id: string, label: string) => {
    const remaining = customPresets.filter((p) => p.id !== id);
    onUpdateDzikirState({
      customPresets: remaining,
      presetId: presetId === id ? 'subhanallah' : presetId,
    });
    onToast(`"${label}" dihapus`);
  };

  const handleTapSequenceItem = (id: string, itemTarget: number) => {
    const curr = itemCounts[id] ?? 0;
    if (curr >= itemTarget) return;
    const next = curr + 1;
    try {
      navigator.vibrate?.(18);
    } catch {
      // ignore
    }
    playSoftClick();
    onUpdateDzikirState({
      itemCounts: { ...itemCounts, [id]: next },
    });
    const completedBonus = next === itemTarget ? 5 : 0;
    onAddDzikir(1, completedBonus);
    if (next === itemTarget) {
      onToast('Alhamdulillah, bacaan selesai! +5 XP');
    }
  };

  const handleResetCategorySession = (catId: DzikirCategoryKey, catTitle: string) => {
    const nextCounts = { ...itemCounts };
    DZIKIR_LIST.filter((item) => item.time === catId).forEach((item) => {
      delete nextCounts[item.id];
    });
    onUpdateDzikirState({ itemCounts: nextCounts });
    setConfirmResetSessionOpen(false);
    onToast(`Hitungan ${catTitle} direset`);
  };

  // =========================================================================
  // 1. HALAMAN UTAMA DZIKIR & WIRID (HUB)
  // =========================================================================
  if (activeTab === 'hub') {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        {/* Banner Hijau Zamrud */}
        <div className="bg-[#1F6352] text-white rounded-2xl p-6 border-2 border-[#164A3D] border-b-4 shadow-sm">
          <h1 className="text-2xl md:text-[26px] font-extrabold tracking-tight leading-tight">{uiText("Dzikir & Wirid")}</h1>
          <p className="text-xs md:text-sm text-white/85 mt-1 leading-relaxed">{uiText("Pilih rangkaian dzikir pagi, petang, setelah sholat, wirid harian, atau gunakan Tasbih Digital.")}</p>
        </div>

        {/* Grid Asimetris 2 Bagian */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Kartu Besar Kiri — Tasbih Digital */}
          <button
            type="button"
            onClick={() => handleOpenTab('tasbih')}
            className="lg:col-span-5 card-3d-tactile p-5 flex flex-col justify-between gap-5 text-left"
          >
            <div className="space-y-4 w-full">
              <div className="flex items-start justify-between gap-3">
                <span className="w-14 h-14 rounded-2xl border-2 border-b-4 border-[#90C4E0] border-b-[#6DA6C6] bg-[#CBEAF8] overflow-hidden shrink-0 flex items-center justify-center shadow-[inset_0_2px_0_rgba(255,255,255,0.75)]">
                  <img
                    src="/assets/aistudio/image_2f7b27e5.webp"
                    alt="Tasbih Digital"
                    className="w-full h-full object-cover"
                  />
                </span>

                <span className="badge-3d-new px-3 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase whitespace-nowrap">
                  TASBIH
                </span>
              </div>

              <div>
                <h2 className="text-xl font-extrabold text-[#1F2937] tracking-tight">
                  Tasbih Digital
                </h2>
                <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">{uiText("Hitung dzikir sesuai target dan lihat riwayat harian.")}</p>
              </div>
            </div>

            <div className="w-full pt-3.5 border-t border-[#E6DEC8] flex items-center justify-between text-xs font-extrabold text-[#1F6352]">
              <span>Buka Tasbih Digital</span>
              <ChevronRight className="w-4 h-4 text-[#1F6352]" />
            </div>
          </button>

          {/* Grid 2x2 Kanan — 4 Rangkaian Dzikir */}
          <div className="category-grid dzikir-category-grid lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {DZIKIR_CATEGORIES.map((cat) => {
              const catItems = DZIKIR_LIST.filter((d) => d.time === cat.id);
              const doneInCat = catItems.filter(
                (item) => (itemCounts[item.id] ?? 0) >= item.target
              ).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleOpenTab(cat.id)}
                  className="card-3d-tactile p-4 flex items-center justify-between gap-3 text-left"
                >
                  <span
                    className="w-12 h-12 rounded-xl border-2 border-b-4 overflow-hidden shrink-0 flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"
                    style={{
                      backgroundColor: cat.bgTint,
                      borderColor: cat.borderTint,
                      borderBottomColor: cat.bottomBorderTint,
                    }}
                  >
                    <img
                      src={cat.iconSrc}
                      alt={uiText(cat.title)}
                      className="w-full h-full object-cover"
                    />
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-extrabold text-[#1F2937] break-words">
                      {uiText(cat.title)}
                    </div>
                    <div className="text-[11px] font-semibold text-gray-500 mt-0.5 tabular-nums">
                      {catItems.length} Bacaan
                      {doneInCat > 0 ? ` • ${doneInCat} Selesai` : ''}
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. SUB-HALAMAN TASBIH DIGITAL 3D
  // =========================================================================
  if (activeTab === 'tasbih') {
    const lcd = formatLcdDigits(count);
    const total7Days = progress.dzikirHistory.reduce((acc, d) => acc + d.count, 0);
    const maxDayCount = Math.max(1, ...progress.dzikirHistory.map((d) => d.count));
    const isCustomActive = customPresets.some((p) => p.id === activePreset.id);

    return (
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Baris Atas */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleOpenTab('hub')}
            className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{uiText("Kembali ke Dzikir & Wirid")}</span>
          </button>
        </div>

        {/* Kartu Utama Tasbih */}
        <div className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-3xl p-5 md:p-6 space-y-5 shadow-sm">
          {/* Toolbar Target & Aksi */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500 mr-1">{uiText("Target:")}</span>
              {TARGET_OPTIONS.map((opt) => {
                const isActive = target === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateDzikirState({ target: opt.value })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 border-b-[3px] transition-all active:translate-y-[1px] cursor-pointer ${
                      isActive
                        ? 'bg-[#1F6352] border-[#164A3D] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                        : 'bg-[#F7F2E7] border-[#DFD5C0] text-[#1F2937] hover:bg-[#EFE9DA]'
                    }`}
                  >
                    {uiText(opt.label)}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="btn-3d-cream px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#1F6352]" />
                <span>{uiText("Tambah Dzikir")}</span>
              </button>
              <button
                type="button"
                onClick={() => setHistoryModalOpen(true)}
                className="btn-3d-cream px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <History className="w-3.5 h-3.5 text-[#1F6352]" />
                <span>{uiText("Riwayat")}</span>
              </button>
            </div>
          </div>

          {/* Kartu Bacaan Dzikir Aktif */}
          <div className="bg-[#F7F2E7] border border-[#E6DEC8] rounded-2xl p-5 text-center space-y-3">
            <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold">
              <span className="text-[#B45309] uppercase tracking-wider">{uiText("DZIKIR PILIHAN • ")}{activePresetIdx + 1}/{allPresets.length}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E3EFEA] border border-[#B7D7C8] text-[#1F6352] tabular-nums">
                Hari ini: {todayCount.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="py-1">
              {activePreset.arabic ? (
                <p className="font-arabic text-3xl md:text-4xl text-[#1F2937] leading-[2] my-2">
                  {activePreset.arabic}
                </p>
              ) : (
                <p className="text-2xl md:text-3xl font-extrabold text-[#1F2937] my-3">
                  {uiText(activePreset.label)}
                </p>
              )}
              <p className="text-sm font-bold text-[#1F2937]">{activePreset.latin}</p>
              <p className="text-xs text-gray-500 mt-1">{activePreset.meaning}</p>

              {isCustomActive && (
                <button
                  type="button"
                  onClick={() => handleDeleteCustomPreset(activePreset.id, activePreset.label)}
                  className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-[10px] font-bold text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{uiText("Hapus dzikir kustom ini")}</span>
                </button>
              )}
            </div>

            {/* Tab Pill Horizontal Dzikir Pilihan */}
            <div className="pt-3 border-t border-[#E6DEC8] flex items-center gap-2 overflow-x-auto custom-scroll pb-1 justify-start md:justify-center">
              {allPresets.map((preset) => {
                const isActive = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onUpdateDzikirState({ presetId: preset.id })}
                    className={`relative shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#FCF9F2] text-[#1F6352] border-[#1F6352] shadow-xs'
                        : 'bg-[#EFE9DA]/80 text-gray-600 border-[#E2D8C3] hover:bg-[#FCF9F2] hover:text-[#1F2937]'
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0 left-2 right-2 h-[3px] rounded-b-full bg-[#1F6352]"
                      />
                    )}
                    {uiText(preset.label)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Celebration Toast Banner */}
          {celebrateBanner && (
            <div className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FEF3C7] border-2 border-[#E5B842] text-[#854D0E] text-xs font-extrabold animate-popup-spring">
              <Sparkles className="w-4 h-4 text-[#B45309]" />
              <span>{uiText("MasyaAllah! Target ")}{target}{uiText("x telah tercapai.")}</span>
            </div>
          )}

          {/* Alat Tasbih Digital 3D Interaktif */}
          <div className="flex flex-col items-center pt-2 pb-1 space-y-4">
            <div className="relative select-none">
              {/* Outer 3D Shield Body */}
              <div className="relative w-full max-w-[240px] sm:w-[258px] rounded-[46px] rounded-b-[72px] p-5 pb-6 bg-gradient-to-b from-[#25745F] via-[#1C5C4B] to-[#134236] border-4 border-[#D4AF37] shadow-[0_10px_0_#0E352B,0_20px_30px_rgba(14,53,43,0.28),inset_0_2px_0_rgba(255,255,255,0.22)] flex flex-col items-center gap-4">
                {/* Gloss top strip */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2.5 left-8 right-8 h-2 rounded-full bg-white/15"
                />

                {/* Layar LCD Digital */}
                <div className="w-full bg-[#2C352D] border-2 border-[#1A211B] rounded-xl px-4 py-2.5 shadow-[inset_0_3px_8px_rgba(0,0,0,0.5)]">
                  <div className="flex items-center justify-between text-[9px] font-bold tracking-wider uppercase text-[#A3B8A6] mb-1">
                    <span className="truncate max-w-[130px]">{uiText(activePreset.label)}</span>
                    <span className="tabular-nums text-[#FCD34D]/85">
                      {target > 0 ? `/ ${target}` : 'BEBAS'}
                    </span>
                  </div>
                  <div className="font-mono text-4xl font-extrabold tracking-widest text-right tabular-nums leading-none">
                    <span className="text-[#FCD34D]/22">{lcd.leading}</span>
                    <span className="text-[#FCD34D] drop-shadow-[0_0_8px_rgba(252,211,77,0.35)]">
                      {lcd.active}
                    </span>
                  </div>
                </div>

                {/* Middle Row: Reset Mini Button */}
                <div className="w-full flex items-center justify-between px-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#4ADE80]/80 shadow-[0_0_6px_rgba(74,222,128,0.6)]" />
                    <span className="text-[9px] font-bold uppercase tracking-widest text-white/55">
                      {progress.tasbihTotal.toLocaleString('id-ID')} Total
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setConfirmResetTasbihOpen(true)}
                    aria-label={uiText("Ulang hitungan tasbih")}
                    title="Ulang dari nol"
                    className="w-8 h-8 rounded-full bg-gradient-to-b from-[#F5D26A] to-[#C89615] border-2 border-[#9B7209] text-[#1F2937] shadow-[0_3px_0_#7D5A05] active:translate-y-[2px] active:shadow-[0_1px_0_#7D5A05] flex items-center justify-center transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                </div>

                {/* Tombol Utama KETUK 3D */}
                <div className="relative flex items-center justify-center pt-1 pb-2">
                  {ripples.map((rid) => (
                    <span
                      key={rid}
                      aria-hidden="true"
                      className="pointer-events-none absolute w-24 h-24 rounded-full border-4 border-[#FCD34D]/80 bg-[#FCD34D]/20 animate-tasbih-ripple"
                    />
                  ))}
                  <button
                    type="button"
                    onClick={handleTasbihTap}
                    className="relative z-10 w-24 h-24 rounded-full bg-gradient-to-b from-[#F9D976] via-[#EAB930] to-[#D4A017] border-4 border-[#B8860B] shadow-[0_6px_0_#8C6508,inset_0_3px_4px_rgba(255,255,255,0.65)] active:translate-y-[5px] active:shadow-[0_1px_0_#8C6508] text-[#1F2937] font-extrabold text-sm tracking-widest uppercase transition-all cursor-pointer flex flex-col items-center justify-center"
                  >
                    <span>KETUK</span>
                  </button>
                </div>

                {/* Bottom finger-ring notch */}
                <div
                  aria-hidden="true"
                  className="w-20 h-4 rounded-full bg-[#0E352B] border border-[#D4AF37]/45 shadow-inner"
                />
              </div>
            </div>

            <p className="text-[11px] font-medium text-gray-500 text-center">
              Ketuk alat tasbih untuk menghitung • tombol kecil untuk mengulang dari nol
            </p>
          </div>
        </div>

        {/* Modal Konfirmasi Reset Tasbih */}
        <ModalBase
          open={confirmResetTasbihOpen}
          onClose={() => setConfirmResetTasbihOpen(false)}
          title={uiText("Ulang Hitungan dari Nol?")}
          maxWidth="max-w-sm"
        >
          <p className="text-xs sm:text-sm text-[#43524B] leading-relaxed mb-5">{uiText("Angka pada layar tasbih saat ini (")}<strong>{count}</strong>) akan kembali menjadi{' '}
            <strong>0000</strong>{uiText(". Total riwayat dzikir harian Anda tetap tersimpan aman.")}</p>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmResetTasbihOpen(false)}
              className="btn-3d-cream flex-1 py-2.5 text-xs cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmResetTasbih}
              className="btn-3d-green flex-1 py-2.5 text-xs cursor-pointer"
            >
              Ya, ulangi
            </button>
          </div>
        </ModalBase>

        {/* Modal + Tambah Dzikir */}
        <ModalBase
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          title={uiText("Tambah Bacaan Dzikir")}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleAddCustomPreset} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-gray-600 mb-1">{uiText("Nama Dzikir (Wajib)")}</label>
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder={uiText("Misal: Hauqalah")}
                maxLength={28}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF8F1] border-2 border-[#E2D8C3] focus:border-[#1F6352] focus:outline-none text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-gray-600 mb-1">{uiText("Lafaz Arab (Opsional)")}</label>
              <input
                type="text"
                value={newArabic}
                onChange={(e) => setNewArabic(e.target.value)}
                placeholder="لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ"
                dir="rtl"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF8F1] border-2 border-[#E2D8C3] focus:border-[#1F6352] focus:outline-none font-arabic text-xl"
              />
            </div>
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-gray-600 mb-1">{uiText("Transliterasi Latin")}</label>
              <input
                type="text"
                value={newLatin}
                onChange={(e) => setNewLatin(e.target.value)}
                placeholder="Laa haula wa laa quwwata illaa billaah"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF8F1] border-2 border-[#E2D8C3] focus:border-[#1F6352] focus:outline-none text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-gray-600 mb-1">{uiText("Terjemahan / Arti")}</label>
              <input
                type="text"
                value={newMeaning}
                onChange={(e) => setNewMeaning(e.target.value)}
                placeholder="Tiada daya dan kekuatan kecuali dengan pertolongan Allah"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF8F1] border-2 border-[#E2D8C3] focus:border-[#1F6352] focus:outline-none text-xs font-medium"
              />
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="btn-3d-cream flex-1 py-2.5 text-xs cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="btn-3d-green flex-1 py-2.5 text-xs cursor-pointer"
              >
                Simpan &amp; Gunakan
              </button>
            </div>
          </form>
        </ModalBase>

        {/* Modal Riwayat 7 Hari Terakhir */}
        <ModalBase
          open={historyModalOpen}
          onClose={() => setHistoryModalOpen(false)}
          title={uiText("Riwayat Dzikir 7 Hari Terakhir")}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-[#E3EFEA] border border-[#B7D7C8] p-3 text-center">
                <div className="text-[10px] font-bold uppercase text-[#1F6352]">7 Hari Terakhir</div>
                <div className="text-xl font-extrabold text-[#1F6352] tabular-nums mt-0.5">
                  {total7Days.toLocaleString('id-ID')}
                </div>
              </div>
              <div className="rounded-xl bg-[#FEF3C7] border border-[#E5CA77] p-3 text-center">
                <div className="text-[10px] font-bold uppercase text-[#B45309]">Total Sepanjang Waktu</div>
                <div className="text-xl font-extrabold text-[#92400E] tabular-nums mt-0.5">
                  {progress.tasbihTotal.toLocaleString('id-ID')}
                </div>
              </div>
            </div>

            <div className="bg-[#F7F2E7] border border-[#E6DEC8] rounded-2xl p-4 space-y-2.5">
              {progress.dzikirHistory.map((day) => {
                const pct = Math.min(100, (day.count / maxDayCount) * 100);
                const isToday = day.date === todayRecord?.date;
                return (
                  <div key={day.date} className="flex items-center gap-3 text-xs">
                    <span
                      className={`w-10 font-bold shrink-0 ${
                        isToday ? 'text-[#1F6352]' : 'text-gray-500'
                      }`}
                    >
                      {isToday ? 'Hari ini' : formatDayShort(day.date)}
                    </span>
                    <div className="flex-1 h-3 rounded-full bg-[#E6DEC8] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isToday ? 'bg-[#1F6352]' : 'bg-[#2B8269]/70'
                        }`}
                        style={{ width: `${day.count > 0 ? Math.max(4, pct) : 0}%` }}
                      />
                    </div>
                    <span className="w-12 text-right font-extrabold text-[#1F2937] tabular-nums shrink-0">
                      {day.count.toLocaleString('id-ID')}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setHistoryModalOpen(false)}
              className="btn-3d-green w-full py-2.5 text-xs cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </ModalBase>
      </div>
    );
  }

  // =========================================================================
  // 3. 4 SUB-HALAMAN RANGKAIAN DZIKIR (PAGI / PETANG / SHOLAT / WIRID)
  // =========================================================================
  const catMeta =
    DZIKIR_CATEGORIES.find((c) => c.id === activeTab) ?? DZIKIR_CATEGORIES[0];
  const categoryItems = DZIKIR_LIST.filter((d) => d.time === catMeta.id);
  const completedCount = categoryItems.filter(
    (item) => (itemCounts[item.id] ?? 0) >= item.target
  ).length;
  const trimmedSearch = searchQuery.trim().toLowerCase();
  const visibleItems = categoryItems.filter((item) => {
    if (!trimmedSearch) return true;
    const hay = `${item.title} ${item.latin} ${item.translation} ${item.virtue}`.toLowerCase();
    return hay.includes(trimmedSearch);
  });

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Baris Atas */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => handleOpenTab('hub')}
          className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{uiText("Kembali ke Pilihan Dzikir")}</span>
        </button>

        <button
          type="button"
          onClick={() => setConfirmResetSessionOpen(true)}
          className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{uiText("Ulang hitungan")}</span>
        </button>
      </div>

      {/* Banner Hijau Zamrud */}
      <div className="bg-[#1F6352] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-2 border-[#164A3D] border-b-4 shadow-sm">
        <div className="space-y-1">
          <div className="text-[10px] font-extrabold tracking-widest uppercase text-[#FCD34D]">{uiText("DZIKIR & WIRID")}</div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
            {uiText(catMeta.title)}
          </h1>
          <p className="text-xs text-white/80">{uiText(catMeta.subtitle)}</p>
        </div>

        <span className="self-start sm:self-center shrink-0 px-4 py-1.5 rounded-full bg-white/15 border border-white/20 text-[#FCD34D] text-xs font-extrabold whitespace-nowrap tabular-nums">
          {completedCount}/{categoryItems.length} Selesai
        </span>
      </div>

      {/* Kolom Pencarian */}
      <div className="relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={`Cari bacaan di ${catMeta.title}...`}
          className="w-full bg-[#FCF9F2] border-2 border-[#E2D8C3] focus:border-[#1F6352] focus:outline-none rounded-2xl pl-11 pr-9 py-2.5 text-xs font-medium text-[#1F2937] placeholder:text-gray-400"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label={uiText("Hapus pencarian")}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg hover:bg-[#EFE9DA] flex items-center justify-center text-gray-500 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Daftar Kartu Bacaan Berurutan */}
      {visibleItems.length === 0 ? (
        <div className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-10 text-center space-y-1">
          <p className="text-sm font-extrabold text-[#1F2937]">{uiText("Bacaan tidak ditemukan")}</p>
          <p className="text-xs text-gray-500">{uiText("Coba kata kunci lain untuk mencari di ")}{uiText(catMeta.title)}.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleItems.map((item) => {
            const seqNumber = categoryItems.findIndex((c) => c.id === item.id) + 1;
            const curr = itemCounts[item.id] ?? 0;
            const done = curr >= item.target;
            const pct = Math.min(100, (curr / Math.max(1, item.target)) * 100);

            return (
              <article
                key={item.id}
                className={`bg-[#FCF9F2] border-2 border-b-4 rounded-2xl p-5 space-y-3.5 transition-colors ${
                  done ? 'border-[#6FAD85]' : 'border-[#E2D8C3]'
                }`}
              >
                {/* Header Kartu */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${
                        done
                          ? 'bg-[#1F6352] text-[#FCD34D]'
                          : 'bg-[#1F6352] text-white'
                      }`}
                    >
                      {done ? <Check className="w-4 h-4 stroke-[2.5]" /> : seqNumber}
                    </span>
                    <h2 className="text-sm md:text-base font-extrabold text-[#1F2937] leading-snug">
                      {uiText(item.title)}
                    </h2>
                  </div>

                  <span className="shrink-0 px-3 py-1 rounded-full bg-[#EFE9DA] border border-[#DFD5C0] text-[11px] font-bold text-[#1F2937] whitespace-nowrap tabular-nums">
                    Dibaca {item.target}x
                  </span>
                </div>

                {/* Kotak Lafaz Arab */}
                <div className="bg-[#F7F2E7] border border-[#E6DEC8] rounded-xl p-5 text-right">
                  <p className="font-arabic text-2xl md:text-3xl leading-[2.3] text-[#1F2937] whitespace-pre-line">
                    {item.arabic}
                  </p>
                </div>

                {/* Transliterasi Latin & Terjemahan */}
                <div className="space-y-1.5">
                  <p className="italic font-semibold text-xs text-[#1F6352] leading-relaxed">
                    {item.latin}
                  </p>
                  <p className="text-xs text-[#1F2937] leading-relaxed">
                    &ldquo;{item.translation}&rdquo;
                  </p>
                </div>

                {/* Kotak Keutamaan */}
                <div className="bg-[#F4EFE6] border border-[#E6DEC8] rounded-xl px-4 py-2.5 text-[11px] text-gray-700 leading-relaxed">
                  <span className="font-extrabold text-[#1F6352]">Keutamaan: </span>
                  {item.virtue}
                </div>

                {/* Footer Progres & Tombol Ketuk */}
                <div className="pt-2 border-t border-[#E6DEC8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-gray-500">
                      <span>{uiText("Progres Bacaan")}</span>
                      <span className="tabular-nums text-[#1F2937]">
                        {curr} / {item.target}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#E6DEC8] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          done ? 'bg-[#1F6352]' : 'bg-[#2B8269]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={done}
                    onClick={() => handleTapSequenceItem(item.id, item.target)}
                    className={`sm:w-44 py-2.5 px-4 text-xs whitespace-nowrap inline-flex items-center justify-center gap-1.5 tabular-nums ${
                      done
                        ? 'rounded-xl bg-[#E3EFEA] border-2 border-[#B7D7C8] text-[#1F6352] font-extrabold cursor-default'
                        : 'btn-3d-green cursor-pointer'
                    }`}
                  >
                    {done ? (
                      <>
                        <Check className="w-4 h-4 stroke-[2.5]" />
                        <span>
                          Selesai ({item.target}/{item.target})
                        </span>
                      </>
                    ) : (
                      <span>
                        Ketuk ({curr}/{item.target})
                      </span>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Konfirmasi Reset Sesi */}
      <ModalBase
        open={confirmResetSessionOpen}
        onClose={() => setConfirmResetSessionOpen(false)}
        title={uiText(`Ulang hitungan ${catMeta.title}?`)}
        maxWidth="max-w-sm"
      >
        <p className="text-xs sm:text-sm text-[#43524B] leading-relaxed mb-5">{uiText("Semua hitungan bacaan pada ")}<strong>{uiText(catMeta.title)}</strong>{uiText(" akan dimulai ulang dari 0. Riwayat dzikir harian Anda di Profil tetap aman.")}</p>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => setConfirmResetSessionOpen(false)}
            className="btn-3d-cream flex-1 py-2.5 text-xs cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => handleResetCategorySession(catMeta.id, catMeta.title)}
            className="btn-3d-green flex-1 py-2.5 text-xs cursor-pointer"
          >
            Ya, ulangi
          </button>
        </div>
      </ModalBase>
    </div>
  );
};
