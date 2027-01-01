import { useUiText } from '../services/UiLanguageContext';
import React, { useState } from 'react';
import { ArrowLeft, Award, Layers, Sparkles, Lock, CheckCircle2 } from 'lucide-react';
import {
  ACHIEVEMENT_BADGES,
  JUZ_30_SURAHS,
  LEVEL_TIERS,
  computeLevelFromXp,
} from '../data/constants';
import { ModalBase } from './AppModals';
import type { PageId, UserProgress } from '../types';

interface ProfileViewProps {
  progress: UserProgress;
  onNavigate: (page: PageId, context?: { surahNumber?: number }) => void;
  onBack: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ progress, onNavigate, onBack }) => {
  const uiText = useUiText();
  const [showLevels, setShowLevels] = useState(false);
  const [showBadges, setShowBadges] = useState(false);

  const tier = computeLevelFromXp(progress.xp);
  const nextTier = LEVEL_TIERS.find((t) => t.level === tier.level + 1);
  const xpSpan = nextTier ? nextTier.minXp - tier.minXp : 1;
  const xpProgress = nextTier ? Math.min(100, Math.round(((progress.xp - tier.minXp) / xpSpan) * 100)) : 100;

  // 3-ring Donut metrics
  const kalamPct = Math.min(100, Math.round((progress.completedSurahs.length / 37) * 100));
  const dzikirPct = Math.min(100, Math.round((progress.tasbihTotal / 100) * 100));
  const quizPct = Math.min(100, Math.round((Math.max(progress.haditsBestScore, progress.iqraBestScore))));

  const ringStroke = (r: number, pct: number) => {
    const c = 2 * Math.PI * r;
    return {
      dashArray: c,
      dashOffset: c * (1 - Math.max(pct, 2) / 100),
    };
  };

  const outer = ringStroke(78, kalamPct);
  const middle = ringStroke(58, dzikirPct);
  const inner = ringStroke(38, quizPct);

  // 7-day dzikir bar chart max
  const maxDzikir = Math.max(33, ...progress.dzikirHistory.map((d) => d.count));
  const unlockedCount = ACHIEVEMENT_BADGES.filter((b) => b.unlocked(progress)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />{uiText(" Kembali ke Beranda")}</button>
          <h1 className="text-2xl font-extrabold text-[#1C2B25] tracking-tight">{uiText("Profil & Progres")}</h1>
          <p className="text-sm text-[#56655D]">{uiText("Ringkasan hafalan, aktivitas dzikir 7 hari, dan peta 37 surah Juz 30.")}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowLevels(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#FDE047] text-[#92400E] text-xs font-bold cursor-pointer"
          >
            <Layers className="w-4 h-4" />{uiText(" Tingkatan Level")}</button>
          <button
            type="button"
            onClick={() => setShowBadges(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer"
          >
            <Award className="w-4 h-4" /> Lencana ({unlockedCount}/6)
          </button>
        </div>
      </div>

      {/* Hero User XP Card */}
      <section className="rounded-3xl bg-gradient-to-br from-[#1B5E4B] to-[#246D58] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#EAB308] text-[#1C2B25] font-extrabold text-2xl flex items-center justify-center shadow-md shrink-0">
            {tier.level}
          </div>
          <div>
            <div className="text-xs text-[#FDE68A] font-semibold">
              {progress.user.name} · {progress.user.name === 'Tamu' ? 'Tamu' : 'Profil perangkat ini'}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">{uiText(tier.title)}</h2>
            <p className="text-xs text-white/80 mt-0.5">{uiText(tier.description)}</p>
          </div>
        </div>

        <div className="w-full md:w-72 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold tabular-nums">
            <span className="inline-flex items-center gap-1 text-[#FDE68A]">
              <Sparkles className="w-3.5 h-3.5" /> {progress.xp} XP
            </span>
            <span className="text-white/85">
              {nextTier ? `Menuju Lv.${nextTier.level} (${nextTier.minXp} XP)` : 'Level Maksimum'}
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-black/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FDE047] to-[#EAB308] transition-all duration-300"
              style={{ width: `${xpProgress}%` }}
            />
          </div>
        </div>
      </section>

      {/* 3-Ring Donut + 7-Day Dzikir Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Ringkasan Progres Belajar (Donut 3-cincin) */}
        <section className="lg:col-span-5 rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 flex flex-col justify-between gap-4">
          <h3 className="text-base font-extrabold text-[#1C2B25]">{uiText("Ringkasan Progres Belajar")}</h3>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="relative w-48 h-48 shrink-0">
              <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
                {/* Track rings */}
                <circle cx="100" cy="100" r="78" stroke="#E6DEC8" strokeWidth="14" fill="none" />
                <circle cx="100" cy="100" r="58" stroke="#EFE8D6" strokeWidth="14" fill="none" />
                <circle cx="100" cy="100" r="38" stroke="#F4EFE6" strokeWidth="14" fill="none" />
                {/* Progress rings */}
                <circle
                  cx="100"
                  cy="100"
                  r="78"
                  stroke="#1B5E4B"
                  strokeWidth="14"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={outer.dashArray}
                  strokeDashoffset={outer.dashOffset}
                  className="transition-all duration-500"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="58"
                  stroke="#EAB308"
                  strokeWidth="14"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={middle.dashArray}
                  strokeDashoffset={middle.dashOffset}
                  className="transition-all duration-500"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="38"
                  stroke="#0D9488"
                  strokeWidth="14"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={inner.dashArray}
                  strokeDashoffset={inner.dashOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-lg font-extrabold text-[#1C2B25] tabular-nums">
                  {Math.round((kalamPct + dzikirPct + quizPct) / 3)}%
                </span>
                <span className="text-[10px] font-semibold text-[#56655D]">Rata-rata</span>
              </div>
            </div>

            <div className="space-y-3 text-xs w-full">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-semibold text-[#1C2B25]">
                  <span className="w-3 h-3 rounded-full bg-[#1B5E4B]" /> Susun Kalam
                </span>
                <span className="font-extrabold text-[#1B5E4B] tabular-nums">{progress.completedSurahs.length}/37</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-semibold text-[#1C2B25]">
                  <span className="w-3 h-3 rounded-full bg-[#EAB308]" />{uiText(" Dzikir & Wirid")}</span>
                <span className="font-extrabold text-[#B45309] tabular-nums">{progress.tasbihTotal}/100</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-semibold text-[#1C2B25]">
                  <span className="w-3 h-3 rounded-full bg-[#0D9488]" />{uiText(" Kuis Terbaik")}</span>
                <span className="font-extrabold text-[#0F766E] tabular-nums">{quizPct}%</span>
              </div>
            </div>
          </div>
        </section>

        {/* 7-Day Dzikir Bar Chart */}
        <section className="lg:col-span-7 rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-[#1C2B25]">{uiText("Aktivitas Dzikir 7 Hari Terakhir")}</h3>
            <span className="text-xs font-bold text-[#1B5E4B] tabular-nums">
              Total: {progress.tasbihTotal} bacaan
            </span>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 sm:gap-4 pt-4 border-b border-[#E6DEC8]">
            {progress.dzikirHistory.map((day, idx) => {
              const heightPct = day.count > 0 ? Math.max(10, Math.round((day.count / maxDzikir) * 100)) : 4;
              const isToday = idx === progress.dzikirHistory.length - 1;
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center h-full justify-end gap-2">
                  <span className="text-[11px] font-bold text-[#56655D] tabular-nums">{day.count}</span>
                  <div
                    className={`w-full max-w-[44px] rounded-t-xl transition-all duration-300 ${
                      day.count === 0
                        ? 'bg-[#E6DEC8]'
                        : isToday
                        ? 'bg-gradient-to-t from-[#1B5E4B] to-[#34D399]'
                        : 'bg-[#246D58]/75'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            {progress.dzikirHistory.map((day, idx) => (
              <div
                key={day.date}
                className={`flex-1 text-center text-[11px] font-bold ${
                  idx === progress.dzikirHistory.length - 1 ? 'text-[#1B5E4B]' : 'text-[#56655D]'
                }`}
              >
                {uiText(day.label)}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Peta 37 Surah Juz 30 */}
      <section className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-[#1C2B25]">Peta 37 Surah Juz 30</h3>
            <p className="text-xs text-[#56655D]">Klik surah untuk membuka latihan Susun Kalam atau membaca Al-Qur&apos;an.</p>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold text-[#56655D]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[#1B5E4B]" /> Selesai
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[#EAB308]" /> Berjalan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[#EFE9DA] border border-[#D6CCB3]" /> Belum
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 xl:grid-cols-8 gap-2.5">
          {JUZ_30_SURAHS.map((s) => {
            const isDone = progress.completedSurahs.includes(s.number);
            const isProg = !isDone && progress.inProgressSurahs.includes(s.number);
            return (
              <button
                key={s.number}
                type="button"
                onClick={() => onNavigate('susun-kalam', { surahNumber: s.number })}
                title={`${s.number}. ${s.name} (${s.ayahCount} ayat)`}
                className={`rounded-xl border p-2.5 text-center transition-all hover:-translate-y-0.5 cursor-pointer ${
                  isDone
                    ? 'bg-[#1B5E4B] border-[#1B5E4B] text-white'
                    : isProg
                    ? 'bg-[#FEF3C7] border-[#EAB308] text-[#92400E]'
                    : 'bg-[#F4EFE6] border-[#E6DEC8] text-[#1C2B25] hover:border-[#1B5E4B]/50'
                }`}
              >
                <div className={`text-[10px] font-bold tabular-nums ${isDone ? 'text-[#FDE68A]' : 'text-[#56655D]'}`}>
                  {s.number}
                </div>
                <div className="text-[11px] font-extrabold truncate mt-0.5">{s.name}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Modal Tingkatan Level Lv. 1–6 */}
      <ModalBase open={showLevels} onClose={() => setShowLevels(false)} title={uiText("Tingkatan Level (Lv. 1–6)")}>
        <div className="space-y-3">
          {LEVEL_TIERS.map((lvl) => {
            const current = lvl.level === tier.level;
            const passed = lvl.level < tier.level;
            return (
              <div
                key={lvl.level}
                className={`rounded-2xl border p-4 flex items-center gap-3.5 ${
                  current
                    ? 'bg-[#E3EFEA] border-[#1B5E4B]'
                    : 'bg-[#F4EFE6] border-[#E6DEC8]'
                }`}
              >
                <div
                  className="w-11 h-11 rounded-xl text-white font-extrabold text-base flex items-center justify-center shrink-0"
                  style={{ backgroundColor: lvl.accent }}
                >
                  {lvl.level}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#1C2B25]">{uiText(lvl.title)}</span>
                    {current && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#1B5E4B] text-white">{uiText("Saat Ini")}</span>
                    )}
                    {passed && <CheckCircle2 className="w-4 h-4 text-[#1B5E4B]" />}
                  </div>
                  <p className="text-xs text-[#56655D] mt-0.5">{uiText(lvl.description)}</p>
                </div>
                <div className="text-xs font-bold text-[#56655D] tabular-nums whitespace-nowrap shrink-0">
                  {lvl.minXp}+ XP
                </div>
              </div>
            );
          })}
        </div>
      </ModalBase>

      {/* Modal 6 Lencana Pencapaian */}
      <ModalBase open={showBadges} onClose={() => setShowBadges(false)} title="6 Lencana Pencapaian">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ACHIEVEMENT_BADGES.map((badge) => {
            const unlocked = badge.unlocked(progress);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-4 space-y-2 ${
                  unlocked ? 'bg-[#FCF9F2] border-[#EAB308]' : 'bg-[#F4EFE6] border-[#E6DEC8] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: unlocked ? badge.color : '#A89F8A' }}
                  >
                    {unlocked ? <Award className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      unlocked ? 'bg-[#FEF3C7] text-[#92400E]' : 'bg-[#E6DEC8] text-[#56655D]'
                    }`}
                  >
                    {unlocked ? 'Terbuka' : badge.requirement}
                  </span>
                </div>
                <div className="text-sm font-extrabold text-[#1C2B25]">{uiText(badge.title)}</div>
                <p className="text-xs text-[#56655D] leading-relaxed">{uiText(badge.description)}</p>
              </div>
            );
          })}
        </div>
      </ModalBase>
    </div>
  );
};
