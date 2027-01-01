import { useUiText } from '../../services/UiLanguageContext';
import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Flame,
  HeartHandshake,
  Landmark,
  Search,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import {
  ALL_SHOLAT_LIST,
  BASIC_SHOLAT_STEPS,
  SHOLAT_CATEGORIES,
  buildPrayerPracticeSteps,
  getJenazahNiatVariant,
  type NiatPositionKey,
  type SholatCategoryId,
  type SholatDetailItem,
} from '../../data/sholatData';
import { SholatBookSvg, SholatPoseIllustration } from './SholatPoseIllustration';
import type { SholatLastState, UserProgress } from '../../types';

export interface SholatGuideViewProps {
  progress: UserProgress;
  onUpdateSholatState: (patch: Partial<SholatLastState>) => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

type SholatViewMode =
  | { kind: 'home' }
  | { kind: 'basic' }
  | { kind: 'category'; categoryId: SholatCategoryId | 'all' }
  | { kind: 'detail'; sholatId: string };

const CATEGORY_ICON_MAP: Record<SholatCategoryId, React.ComponentType<{ className?: string }>> = {
  wajib: Landmark,
  'sunnah-rutin': Sparkles,
  'sunnah-khusus': HeartHandshake,
  insidental: Flame,
};

const POSITION_LABELS: { key: NiatPositionKey; num: number; label: string }[] = [
  { key: 'munfarid', num: 1, label: 'Sendiri (Munfarid)' },
  { key: 'makmum', num: 2, label: 'Sebagai Makmum' },
  { key: 'imam', num: 3, label: 'Sebagai Imam' },
];

export const SholatGuideView: React.FC<SholatGuideViewProps> = ({
  progress,
  onUpdateSholatState,
  onToast,
  onBack,
}) => {
  const uiText = useUiText();
  const [view, setView] = useState<SholatViewMode>(() => {
    const incomingId = progress.sholatLastState?.selectedId;
    if (incomingId && ALL_SHOLAT_LIST.some((s) => s.id === incomingId)) {
      return { kind: 'detail', sholatId: incomingId };
    }
    return { kind: 'home' };
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [basicStepIdx, setBasicStepIdx] = useState(0); // 0..12
  const [basicSearch, setBasicSearch] = useState('');

  // Detail states
  const [niatPos, setNiatPos] = useState<NiatPositionKey>('munfarid');
  const [activeRakaat, setActiveRakaat] = useState(1);
  const [practiceStepIdx, setPracticeStepIdx] = useState(0);
  const [jenazahGender, setJenazahGender] = useState<'laki' | 'perempuan'>(
    progress.sholatLastState?.jenazahGender ?? 'laki'
  );

  const handleCopy = (text: string, msg = 'Teks berhasil disalin') => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => onToast(msg),
        () => onToast('Tidak dapat menyalin otomatis')
      );
    } else {
      onToast(msg);
    }
  };

  const openDetail = (sholat: SholatDetailItem) => {
    const defaultPos: NiatPositionKey = sholat.allowPositions.includes('munfarid')
      ? 'munfarid'
      : sholat.allowPositions[0];
    setNiatPos(defaultPos);
    setActiveRakaat(1);
    setPracticeStepIdx(0);
    setView({ kind: 'detail', sholatId: sholat.id });
    onUpdateSholatState({
      selectedId: sholat.id,
      tab:
        sholat.category === 'wajib'
          ? 'wajib'
          : sholat.category === 'insidental'
          ? 'insidental'
          : 'sunnah',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToHome = () => {
    setView({ kind: 'home' });
    setSearchQuery('');
    onUpdateSholatState({ selectedId: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredHomeResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_SHOLAT_LIST.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.rakaatBadge.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // ---------------- TINGKAT 2A: BACAAN & GERAKAN DASAR (13 LANGKAH) ----------------
  if (view.kind === 'basic') {
    const currentStep = BASIC_SHOLAT_STEPS[basicStepIdx] ?? BASIC_SHOLAT_STEPS[0];
    const nextStep = BASIC_SHOLAT_STEPS[basicStepIdx + 1] ?? null;

    const handleBasicSearchSelect = (q: string) => {
      setBasicSearch(q);
      const t = q.trim().toLowerCase();
      if (!t) return;
      const found = BASIC_SHOLAT_STEPS.findIndex((s) => s.title.toLowerCase().includes(t));
      if (found >= 0) setBasicStepIdx(found);
    };

    return (
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Toolbar Atas */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          <button
            type="button"
            onClick={backToHome}
            className="btn-3d-cream px-4 py-2.5 text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Semua Kategori
          </button>

          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[#56655D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={basicSearch}
              onChange={(e) => handleBasicSearchSelect(e.target.value)}
              placeholder="Cari bacaan (Iftitah, Rukuk, Sujud, Tasyahud...)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FCF9F2] border-2 border-[#E2D8C3] text-xs sm:text-sm text-[#1C2B25] placeholder:text-[#8A948E] focus:outline-none focus:border-[#1F6352]"
            />
          </div>

          <select
            value="basic"
            onChange={(e) => {
              const v = e.target.value;
              if (v === 'all') setView({ kind: 'category', categoryId: 'all' });
              else if (v !== 'basic') setView({ kind: 'category', categoryId: v as SholatCategoryId });
            }}
            className="px-3.5 py-2.5 rounded-xl bg-[#FCF9F2] border-2 border-[#E2D8C3] text-xs font-extrabold text-[#1C2B25] focus:outline-none focus:border-[#1F6352] cursor-pointer"
          >
            <option value="basic">Bacaan Gerakan Dasar (13)</option>
            <option value="all">Semua Kategori (22)</option>
            {SHOLAT_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {uiText(c.label)} ({c.count})
              </option>
            ))}
          </select>
        </div>

        {/* Kartu Utama Praktik 13 Langkah */}
        <article className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#B45309]">{uiText("PRAKTIK GERAKAN DASAR")}</div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#1C2B25] tabular-nums">
                  Langkah {currentStep.step} dari 13
                </h1>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#E3EFEA] border border-[#BDD7CA] text-[11px] font-extrabold text-[#1F6352]">
                {currentStep.rujukan}
              </span>
            </div>

            {/* 13-Segment Interactive Bar */}
            <div className="grid grid-cols-13 gap-1" role="tablist" aria-label="Urutan 13 gerakan dasar">
              {BASIC_SHOLAT_STEPS.map((s, idx) => {
                const isActive = idx === basicStepIdx;
                const isDone = idx < basicStepIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setBasicStepIdx(idx)}
                    title={`${s.step}. ${s.title}`}
                    aria-label={`Langkah ${s.step}: ${s.title}`}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#EAB308] scale-y-125'
                        : isDone
                        ? 'bg-[#1F6352]'
                        : 'bg-[#E2D8C3] hover:bg-[#C9BEA2]'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Illustration + Header */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-5">
              <SholatPoseIllustration pose={currentStep.pose} label={uiText(currentStep.title)} />
            </div>

            <div className="md:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#1C2B25]">
                  {currentStep.step}. {uiText(currentStep.title)}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `${currentStep.title}\n${currentStep.arabic}\n${currentStep.latin}\n${currentStep.translation}`,
                      `Bacaan ${currentStep.title} disalin`
                    )
                  }
                  className="btn-3d-cream px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Salin
                </button>
              </div>

              <div className="rounded-2xl bg-[#F4EFE6] border border-[#DFD5C0] p-4 space-y-2.5">
                <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.2]">
                  {currentStep.arabic}
                </p>
                <p className="text-xs sm:text-sm italic font-semibold text-[#1F6352]">
                  {currentStep.latin}
                </p>
                <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
                  {currentStep.translation}
                </p>
              </div>
            </div>
          </div>

          {/* Tata Cara Box */}
          <div className="rounded-2xl bg-[#EBF3EF] border border-[#BDD7CA] p-4 space-y-1">
            <div className="text-xs font-extrabold text-[#1F6352]">Tata Cara Gerakan:</div>
            <p className="text-xs sm:text-sm text-[#2D3B35] leading-relaxed">{currentStep.tataCara}</p>
          </div>

          {/* Navigation Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6DEC8]">
            <button
              type="button"
              disabled={basicStepIdx === 0}
              onClick={() => setBasicStepIdx((i) => Math.max(0, i - 1))}
              className="btn-3d-cream px-4 py-2.5 text-xs inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Sebelumnya
            </button>

            {nextStep ? (
              <button
                type="button"
                onClick={() => setBasicStepIdx((i) => Math.min(BASIC_SHOLAT_STEPS.length - 1, i + 1))}
                className="btn-3d-green px-4 py-2.5 text-xs inline-flex items-center gap-1 cursor-pointer"
              >{uiText("Lanjut: ")}{uiText(nextStep.title)} <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={backToHome}
                className="btn-3d-gold px-4 py-2.5 text-xs inline-flex items-center gap-1 cursor-pointer"
              >{uiText("Selesai • Pilih Jenis Sholat ")}<ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </article>
      </div>
    );
  }

  // ---------------- TINGKAT 2B: DAFTAR KARTU SHOLAT PER KATEGORI ----------------
  if (view.kind === 'category') {
    const activeCatMeta =
      view.categoryId === 'all'
        ? null
        : SHOLAT_CATEGORIES.find((c) => c.id === view.categoryId) ?? null;

    const q = searchQuery.trim().toLowerCase();
    const list = ALL_SHOLAT_LIST.filter((item) => {
      const catOk = view.categoryId === 'all' || item.category === view.categoryId;
      const searchOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.rakaatBadge.toLowerCase().includes(q);
      return catOk && searchOk;
    });

    return (
      <div className="max-w-5xl mx-auto space-y-4">
        {/* Toolbar Atas */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          <button
            type="button"
            onClick={backToHome}
            className="btn-3d-cream px-4 py-2.5 text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Semua Kategori
          </button>

          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[#56655D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={uiText("Cari sholat (Subuh, Dhuha, Tahajud, Jenazah...)...")}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FCF9F2] border-2 border-[#E2D8C3] text-xs sm:text-sm text-[#1C2B25] placeholder:text-[#8A948E] focus:outline-none focus:border-[#1F6352]"
            />
          </div>

          <select
            value={view.categoryId}
            onChange={(e) =>
              setView({
                kind: 'category',
                categoryId: e.target.value as SholatCategoryId | 'all',
              })
            }
            className="px-3.5 py-2.5 rounded-xl bg-[#FCF9F2] border-2 border-[#E2D8C3] text-xs font-extrabold text-[#1C2B25] focus:outline-none focus:border-[#1F6352] cursor-pointer"
          >
            <option value="all">Semua Kategori (22)</option>
            {SHOLAT_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {uiText(c.label)} ({c.count})
              </option>
            ))}
          </select>
        </div>

        {/* Heading Kategori */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#1C2B25]">
              {uiText(activeCatMeta ? activeCatMeta.label : 'Semua Jenis Sholat')}
            </h1>
            <p className="text-xs text-[#56655D]">
              {uiText(activeCatMeta
                ? activeCatMeta.shortDesc
                : 'Pilih salah satu dari 22 panduan sholat wajib, sunnah, dan insidental.')}
            </p>
          </div>
          <span className="text-xs font-extrabold text-[#1F6352] tabular-nums">
            {list.length}{uiText(" Sholat")}</span>
        </div>

        {/* Grid 3 Kolom */}
        {list.length === 0 ? (
          <div className="rounded-2xl bg-[#FCF9F2] border border-dashed border-[#D6CCB3] p-8 text-center text-sm text-[#56655D]">{uiText("Tidak ditemukan sholat dengan kata kunci “")}{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {list.map((item) => {
              const badgeStyle =
                item.categoryLabel === 'WAJIB'
                  ? 'bg-[#E3EFEA] text-[#1F6352] border-[#BDD7CA]'
                  : item.categoryLabel === 'INSIDENTAL'
                  ? 'bg-[#FFEDD5] text-[#9A3412] border-[#FDBA74]'
                  : 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openDetail(item)}
                  className="card-3d-tactile p-4 flex flex-col justify-between gap-3 text-left h-full"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${badgeStyle}`}
                      >
                        {item.categoryLabel}
                      </span>
                      <span className="text-[11px] font-bold text-[#56655D] tabular-nums">
                        {item.rakaatBadge}
                      </span>
                    </div>
                    <h2 className="text-base font-extrabold text-[#1C2B25] leading-snug">
                      {item.name}
                    </h2>
                    <p className="text-xs text-[#56655D] leading-relaxed line-clamp-2">
                      {item.summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#1F6352] pt-2 border-t border-[#EAE2CF]">
                    <span>{uiText("Pelajari & Praktik")}</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ---------------- TINGKAT 3: DETAIL PRAKTIK SHOLAT INTERAKTIF ----------------
  if (view.kind === 'detail') {
    const sholatIdx = ALL_SHOLAT_LIST.findIndex((s) => s.id === view.sholatId);
    const sholat = ALL_SHOLAT_LIST[sholatIdx] ?? ALL_SHOLAT_LIST[0];
    const prevSholat = sholatIdx > 0 ? ALL_SHOLAT_LIST[sholatIdx - 1] : null;
    const nextSholat = sholatIdx < ALL_SHOLAT_LIST.length - 1 ? ALL_SHOLAT_LIST[sholatIdx + 1] : null;

    const effectivePos: NiatPositionKey = sholat.allowPositions.includes(niatPos)
      ? niatPos
      : sholat.allowPositions[0];

    const niatData = sholat.isJenazahFlow
      ? getJenazahNiatVariant(jenazahGender, Boolean(sholat.isGhaib), effectivePos)
      : sholat.niat[effectivePos];

    const safeRakaat = Math.min(Math.max(1, activeRakaat), sholat.rakaatCount);
    const practiceSteps = buildPrayerPracticeSteps(sholat, safeRakaat, jenazahGender);
    const safeStepIdx = Math.min(practiceStepIdx, practiceSteps.length - 1);
    const activePracticeStep = practiceSteps[safeStepIdx] ?? practiceSteps[0];

    return (
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Baris Atas */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setView({ kind: 'category', categoryId: sholat.category })}
            className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!prevSholat}
              onClick={() => prevSholat && openDetail(prevSholat)}
              className="btn-3d-cream px-3 py-2 text-xs inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Sebelumnya
            </button>
            <button
              type="button"
              disabled={!nextSholat}
              onClick={() => nextSholat && openDetail(nextSholat)}
              className="btn-3d-cream px-3 py-2 text-xs inline-flex items-center gap-1 cursor-pointer"
            >{uiText("Berikutnya ")}<ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Header Hijau Zamrud */}
        <section className="bg-gradient-to-br from-[#1F6352] to-[#267561] text-white rounded-3xl p-5 sm:p-6 space-y-3 shadow-md">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#FACC15] text-[#1F2937] text-[10.5px] font-extrabold uppercase tracking-wider">
              {sholat.categoryLabel}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-[11px] font-bold">
              {sholat.rakaatBadge}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{sholat.name}</h1>
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed max-w-2xl">
            {sholat.summary}
          </p>
        </section>

        {/* Bar Waktu Pelaksanaan */}
        <div className="rounded-2xl bg-[#FCF9F2] border-2 border-[#E2D8C3] px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-[#1C2B25]">
          <Clock className="w-4 h-4 text-[#1F6352] shrink-0" />
          <span>
            <strong className="text-[#1F6352]">Waktu Pelaksanaan:</strong> {sholat.time}
          </span>
        </div>

        {/* Pemilih Jenis Jenazah (Khusus Jenazah & Ghaib) */}
        {sholat.isJenazahFlow && (
          <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#1F6352]">{uiText("Pilih Jenis Jenazah (Otomatis Sesuaikan Dhamir & Posisi Imam)")}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setJenazahGender('laki');
                  onUpdateSholatState({ jenazahGender: 'laki' });
                }}
                className={`rounded-xl p-3.5 border-2 flex items-center gap-3 text-left transition-all cursor-pointer ${
                  jenazahGender === 'laki'
                    ? 'bg-[#DBEAFE] border-[#2563EB] text-[#1E3A8A]'
                    : 'bg-[#F4EFE6] border-[#DFD5C0] text-[#4B5B53] hover:border-[#2563EB]/40'
                }`}
              >
                <span className="w-10 h-10 rounded-xl bg-white border border-[#93C5FD] flex items-center justify-center text-[#1D4ED8] shrink-0">
                  <User className="w-5 h-5" />
                </span>
                <div>
                  <div className="text-sm font-extrabold">Jenazah Laki-laki</div>
                  <div className="text-[11px] font-semibold opacity-80">
                    Imam sejajar kepala · Dhamir &ldquo;-hu&rdquo;
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setJenazahGender('perempuan');
                  onUpdateSholatState({ jenazahGender: 'perempuan' });
                }}
                className={`rounded-xl p-3.5 border-2 flex items-center gap-3 text-left transition-all cursor-pointer ${
                  jenazahGender === 'perempuan'
                    ? 'bg-[#FCE7F3] border-[#DB2777] text-[#831843]'
                    : 'bg-[#F4EFE6] border-[#DFD5C0] text-[#4B5B53] hover:border-[#DB2777]/40'
                }`}
              >
                <span className="w-10 h-10 rounded-xl bg-white border border-[#F9A8D4] flex items-center justify-center text-[#BE185D] shrink-0">
                  <Users className="w-5 h-5" />
                </span>
                <div>
                  <div className="text-sm font-extrabold">Jenazah Perempuan</div>
                  <div className="text-[11px] font-semibold opacity-80">
                    Imam sejajar pinggang · Dhamir &ldquo;-haa&rdquo;
                  </div>
                </div>
              </button>
            </div>
          </section>
        )}

        {/* Kartu 1: BACAAN NIAT */}
        <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1F6352]">
              1. Bacaan Niat
            </h2>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  `Niat ${sholat.name}\n${niatData.arabic}\n${niatData.latin}\n${niatData.translation}`,
                  'Bacaan niat disalin'
                )
              }
              className="btn-3d-cream px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Salin
            </button>
          </div>

          {/* Tab Pilihan Posisi Sholat */}
          {sholat.allowPositions.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              {POSITION_LABELS.filter((p) => sholat.allowPositions.includes(p.key)).map((pos) => {
                const active = effectivePos === pos.key;
                return (
                  <button
                    key={pos.key}
                    type="button"
                    onClick={() => setNiatPos(pos.key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border-2 transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#1F6352] border-[#164A3D] text-white'
                        : 'bg-[#F4EFE6] border-[#DFD5C0] text-[#4B5B53] hover:border-[#1F6352]/40'
                    }`}
                  >
                    {pos.num} {uiText(pos.label)}
                  </button>
                );
              })}
            </div>
          )}

          <div className="rounded-2xl bg-[#F4EFE6] border border-[#DFD5C0] p-4 sm:p-5 space-y-2.5">
            <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.25]">
              {niatData.arabic}
            </p>
            <p className="text-xs sm:text-sm italic font-semibold text-[#1F6352]">
              {niatData.latin}
            </p>
            <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
              {niatData.translation}
            </p>
          </div>
        </section>

        {/* Kartu 2: PRAKTIK GERAKAN & BACAAN */}
        <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1F6352]">{uiText("2. Praktik Gerakan & Bacaan")}</h2>
                <div className="text-base sm:text-lg font-extrabold text-[#1C2B25] tabular-nums mt-0.5">
                  Langkah {safeStepIdx + 1} dari {practiceSteps.length}
                  {!sholat.isJenazahFlow && ` • Rakaat ${safeRakaat}`}
                </div>
              </div>

              {/* Pilihan Rakaat */}
              {!sholat.isJenazahFlow && sholat.rakaatCount > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {Array.from({ length: sholat.rakaatCount }, (_, idx) => {
                    const rNum = idx + 1;
                    const active = rNum === safeRakaat;
                    return (
                      <button
                        key={rNum}
                        type="button"
                        onClick={() => {
                          setActiveRakaat(rNum);
                          setPracticeStepIdx(0);
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-extrabold border-2 transition-all cursor-pointer whitespace-nowrap tabular-nums ${
                          active
                            ? 'bg-[#1F6352] border-[#164A3D] text-white'
                            : 'bg-[#F4EFE6] border-[#DFD5C0] text-[#4B5B53] hover:border-[#1F6352]/40'
                        }`}
                      >
                        {rNum} Rakaat {rNum}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Segmen Progres */}
            <div className="flex items-center gap-1">
              {practiceSteps.map((st, idx) => (
                <button
                  key={`${safeRakaat}-${idx}`}
                  type="button"
                  onClick={() => setPracticeStepIdx(idx)}
                  title={uiText(st.title)}
                  className={`flex-1 h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === safeStepIdx
                      ? 'bg-[#EAB308]'
                      : idx < safeStepIdx
                      ? 'bg-[#1F6352]'
                      : 'bg-[#E2D8C3]'
                  }`}
                />
              ))}
            </div>
          </div>

          {sholat.isJenazahFlow ? (
            <div className="space-y-4">
              <SholatPoseIllustration
                pose={activePracticeStep.pose}
                label={uiText(activePracticeStep.title)}
                stepBadge={`Langkah ${safeStepIdx + 1} dari ${practiceSteps.length}`}
              />

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-[#1C2B25]">
                    {uiText(activePracticeStep.title)}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        `${activePracticeStep.title}\n${activePracticeStep.arabic}\n${activePracticeStep.latin}\n${activePracticeStep.translation}`,
                        'Bacaan langkah disalin'
                      )
                    }
                    className="btn-3d-cream px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Salin
                  </button>
                </div>

                <div className="rounded-2xl bg-[#F4EFE6] border border-[#DFD5C0] p-4 sm:p-5 space-y-2.5">
                  <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.2]">
                    {activePracticeStep.arabic}
                  </p>
                  <p className="text-xs sm:text-sm italic font-semibold text-[#1F6352]">
                    {activePracticeStep.latin}
                  </p>
                  <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
                    {activePracticeStep.translation}
                  </p>
                </div>

                <p className="text-xs text-[#4B5B53] bg-[#EBF3EF] border border-[#BDD7CA] rounded-xl px-3.5 py-2.5 leading-relaxed">
                  {activePracticeStep.note}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-5">
                <SholatPoseIllustration
                  pose={activePracticeStep.pose}
                  label={uiText(activePracticeStep.title)}
                />
              </div>

              <div className="md:col-span-7 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-[#1C2B25]">
                    {uiText(activePracticeStep.title)}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        `${activePracticeStep.title}\n${activePracticeStep.arabic}\n${activePracticeStep.latin}\n${activePracticeStep.translation}`,
                        'Bacaan langkah disalin'
                      )
                    }
                    className="btn-3d-cream px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Salin
                  </button>
                </div>

                <div className="rounded-2xl bg-[#F4EFE6] border border-[#DFD5C0] p-4 space-y-2.5">
                  <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.2]">
                    {activePracticeStep.arabic}
                  </p>
                  <p className="text-xs sm:text-sm italic font-semibold text-[#1F6352]">
                    {activePracticeStep.latin}
                  </p>
                  <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
                    {activePracticeStep.translation}
                  </p>
                </div>

                <p className="text-xs text-[#4B5B53] bg-[#EBF3EF] border border-[#BDD7CA] rounded-xl px-3.5 py-2.5 leading-relaxed">
                  {activePracticeStep.note}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E6DEC8]">
            <button
              type="button"
              disabled={safeStepIdx === 0}
              onClick={() => setPracticeStepIdx((i) => Math.max(0, i - 1))}
              className="btn-3d-cream px-4 py-2.5 text-xs inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Sebelumnya
            </button>

            {safeStepIdx < practiceSteps.length - 1 ? (
              <button
                type="button"
                onClick={() => setPracticeStepIdx((i) => Math.min(practiceSteps.length - 1, i + 1))}
                className="btn-3d-green px-4 py-2.5 text-xs inline-flex items-center gap-1 cursor-pointer"
              >{uiText("Langkah Berikutnya ")}<ChevronRight className="w-4 h-4" />
              </button>
            ) : !sholat.isJenazahFlow && safeRakaat < sholat.rakaatCount ? (
              <button
                type="button"
                onClick={() => {
                  setActiveRakaat((r) => r + 1);
                  setPracticeStepIdx(0);
                }}
                className="btn-3d-gold px-4 py-2.5 text-xs inline-flex items-center gap-1 cursor-pointer"
              >{uiText("Lanjut Rakaat ")}{safeRakaat + 1} <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setView({ kind: 'category', categoryId: sholat.category })}
                className="btn-3d-gold px-4 py-2.5 text-xs inline-flex items-center gap-1 cursor-pointer"
              >{uiText("Selesai • Kembali ke Daftar")}</button>
            )}
          </div>
        </section>

        {/* Catatan Khusus bila ada */}
        {sholat.specialNotes && sholat.specialNotes.length > 0 && (
          <section className="rounded-2xl bg-[#FEF9C3]/60 border border-[#E5CA6A] p-4 space-y-1.5">
            <div className="text-xs font-extrabold text-[#92400E]">Catatan Penting:</div>
            <ul className="list-disc pl-5 text-xs text-[#451A03] space-y-1 leading-relaxed">
              {sholat.specialNotes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  }

  // ---------------- TINGKAT 1: HALAMAN UTAMA PANDUAN SHOLAT ----------------
  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1F6352] hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Beranda")}</button>

      {/* Banner Hijau Zamrud */}
      <section className="bg-[#1F6352] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{uiText("Panduan Sholat")}</h1>
          <p className="text-xs sm:text-sm text-white/85">{uiText("Pilih kategori sholat di bawah ini atau cari langsung sholat yang ingin dipelajari.")}</p>
        </div>
        <span className="px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-extrabold text-[#FDE68A] whitespace-nowrap shrink-0 self-start sm:self-center">{uiText("4 Kategori • 22 Sholat")}</span>
      </section>

      {/* Baris Pencarian & Filter */}
      <div className="my-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#56655D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={uiText("Cari sholat (Subuh, Dhuha, Tahajud, Jenazah...)...")}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FCF9F2] border-2 border-[#E2D8C3] text-sm text-[#1C2B25] placeholder:text-[#8A948E] focus:outline-none focus:border-[#1F6352]"
          />
        </div>

        <select
          value="home"
          onChange={(e) => {
            const v = e.target.value;
            if (v === 'all') setView({ kind: 'category', categoryId: 'all' });
            else if (v !== 'home') setView({ kind: 'category', categoryId: v as SholatCategoryId });
          }}
          className="px-4 py-3 rounded-xl bg-[#FCF9F2] border-2 border-[#E2D8C3] text-xs sm:text-sm font-extrabold text-[#1C2B25] focus:outline-none focus:border-[#1F6352] cursor-pointer"
        >
          <option value="home">Semua Kategori (22)</option>
          <option value="all">{uiText("Lihat Semua Daftar (22)")}</option>
          {SHOLAT_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {uiText(c.label)} ({c.count})
            </option>
          ))}
        </select>
      </div>

      {/* Live Search Results */}
      {searchQuery.trim() ? (
        <div className="space-y-3">
          <div className="text-xs font-extrabold text-[#56655D]">{uiText("Hasil pencarian (")}{filteredHomeResults.length}{uiText(" sholat):")}</div>
          {filteredHomeResults.length === 0 ? (
            <div className="rounded-2xl bg-[#FCF9F2] border border-dashed border-[#D6CCB3] p-8 text-center text-sm text-[#56655D]">{uiText("Tidak ditemukan sholat dengan kata kunci “")}{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {filteredHomeResults.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openDetail(item)}
                  className="card-3d-tactile p-4 text-left space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold text-[#1F6352] uppercase">
                      {item.categoryLabel}
                    </span>
                    <span className="text-[11px] font-bold text-[#56655D]">{item.rakaatBadge}</span>
                  </div>
                  <div className="text-base font-extrabold text-[#1C2B25]">{item.name}</div>
                  <div className="text-xs text-[#56655D] line-clamp-2">{item.summary}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* DASAR SHOLAT */}
          <div className="space-y-2">
            <div className="text-[10.5px] font-extrabold tracking-[0.09em] text-[#6E675C] uppercase px-1">{uiText("DASAR SHOLAT")}</div>
            <button
              type="button"
              onClick={() => {
                setBasicStepIdx(0);
                setView({ kind: 'basic' });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full card-3d-tactile p-4 flex items-center justify-between gap-4 text-left"
            >
              <div className="flex items-center gap-4 min-w-0">
                <SholatBookSvg className="w-14 h-14 shrink-0" />
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-extrabold text-[#1C2B25]">{uiText("Bacaan & Gerakan Dasar Sholat")}</h2>
                  <p className="text-xs sm:text-sm text-[#56655D] mt-0.5">{uiText("13 Bacaan Standar (Takbiratul Ihram hingga Salam)")}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#1F6352] shrink-0" />
            </button>
          </div>

          {/* Grid 2x2 PANDUAN JENIS SHOLAT */}
          <div className="space-y-2 pt-2">
            <div className="text-[10.5px] font-extrabold tracking-[0.09em] text-[#6E675C] uppercase px-1">{uiText("PANDUAN JENIS SHOLAT")}</div>
            <div className="category-grid sholat-category-grid grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {SHOLAT_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICON_MAP[cat.id];
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setView({ kind: 'category', categoryId: cat.id });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="card-3d-tactile p-5 flex items-center justify-between gap-3 text-left"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className="w-13 h-13 rounded-2xl border-2 border-b-4 flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: cat.iconBg,
                          borderColor: cat.iconBorder,
                          color: cat.accent,
                        }}
                      >
                        <Icon className="w-6 h-6" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-base font-extrabold text-[#1C2B25]">{uiText(cat.label)}</div>
                        <div className="text-xs font-bold text-[#1F6352] mt-0.5 tabular-nums">
                          {cat.count}{uiText(" Sholat")}</div>
                        <div className="text-[11px] text-[#56655D] mt-0.5 truncate">
                          {cat.shortDesc}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#1F6352] shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
