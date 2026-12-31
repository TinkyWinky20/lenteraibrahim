import React, { useState } from 'react';
import { Copy, Check, ChevronRight } from 'lucide-react';
import { PrayerBanner } from './PrayerBanner';
import {
  SusunKalamIcon,
  QuranIcon,
  IqraIcon,
  DoaIcon,
  DzikirIcon,
  HaditsIcon,
  RamadhanIcon,
  KiblatIcon,
  UmrohIcon,
  SholatIcon,
  JenazahIcon,
  SupportIcon,
  KisahNabiIcon,
  KisahSahabatIcon,
} from './MenuIcons';
import { BRAND_LOGO_PATH } from '../data/constants';
import { getDailyVerse, HIJRI_MONTH_PRAYERS } from '../data/dailyContent';
import { calculateQiblaBearing } from '../services/prayerApi';
import type { CityInfo, PageId, PrayerMethod, PrayerTimesData, UserProgress } from '../types';

interface HomeViewProps {
  prayerData: PrayerTimesData;
  city: CityInfo;
  method: PrayerMethod;
  loadingPrayer: boolean;
  progress: UserProgress;
  isInstalled: boolean;
  onChangeCity: (cityId: string) => void;
  onDetectGpsCity: (detected: CityInfo) => void;
  onChangeMethod: (method: PrayerMethod) => void;
  onOpenCalendar: () => void;
  onOpenLogin: () => void;
  onNavigate: (page: PageId, context?: { surahNumber?: number }) => void;
  onOpenComingSoon: (title: string) => void;
  onInstallClick: () => void;
  onToast: (message: string) => void;
}

interface MenuCardDef {
  id: string;
  title: string;
  subtitle: string;
  icon: React.FC<{ className?: string; alt?: string }>;
  badge?: 'BARU' | 'Coming Soon';
  targetPage?: PageId;
  tint: string;
  border: string;
}

export const HomeView: React.FC<HomeViewProps> = ({
  prayerData,
  city,
  method,
  loadingPrayer,
  progress,
  onChangeCity,
  onDetectGpsCity,
  onChangeMethod,
  onOpenCalendar,
  onOpenLogin,
  onNavigate,
  onOpenComingSoon,
  onToast,
}) => {
  const [dailyTab, setDailyTab] = useState<'ayat' | 'doa-bulan'>('ayat');
  const [copied, setCopied] = useState(false);

  const dailyVerse = getDailyVerse();
  const qiblaDeg = Math.round(calculateQiblaBearing(city.lat, city.lng));
  const hijriPrayer =
    HIJRI_MONTH_PRAYERS.find((m) => m.monthNumber === prayerData.hijriMonth) ??
    HIJRI_MONTH_PRAYERS[0];

  const menuCards: MenuCardDef[] = [
    {
      id: 'susun-kalam',
      title: 'Susun Kalam',
      subtitle: `${progress.completedSurahs.length}/114 surah`,
      icon: SusunKalamIcon,
      targetPage: 'susun-kalam',
      tint: 'bg-[#FDE2E2]',
      border: 'border-[#E6A4A4]',
    },
    {
      id: 'quran',
      title: "Al-Qur'an",
      subtitle: 'Mushaf & Tajwid',
      icon: QuranIcon,
      targetPage: 'quran',
      tint: 'bg-[#DDF3E4]',
      border: 'border-[#8FC9A4]',
    },
    {
      id: 'iqra',
      title: 'Iqra & Tajwid',
      subtitle: 'Hijaiyah & Kuis',
      icon: IqraIcon,
      targetPage: 'iqra',
      tint: 'bg-[#FEF3C7]',
      border: 'border-[#E2C263]',
    },
    {
      id: 'doa',
      title: 'Doa-Doa',
      subtitle: '9 kategori doa',
      icon: DoaIcon,
      targetPage: 'doa',
      tint: 'bg-[#FCE7F3]',
      border: 'border-[#E5A7CA]',
    },
    {
      id: 'dzikir',
      title: 'Dzikir & Wirid',
      subtitle: 'Pagi, petang & tasbih',
      icon: DzikirIcon,
      targetPage: 'dzikir',
      tint: 'bg-[#CCFBF1]',
      border: 'border-[#7ACFC0]',
    },
    {
      id: 'kuis-hadits',
      title: 'Kuis Hadits',
      subtitle: 'Uji wawasan',
      icon: HaditsIcon,
      targetPage: 'kuis-hadits',
      tint: 'bg-[#E0E7FF]',
      border: 'border-[#A3B3E6]',
    },
    {
      id: 'ramadhan',
      title: 'Ramadhan',
      subtitle: 'Imsakiyah & Khatam',
      icon: RamadhanIcon,
      badge: 'BARU',
      targetPage: 'ramadhan',
      tint: 'bg-[#FFEDD5]',
      border: 'border-[#E3B079]',
    },
    {
      id: 'kiblat',
      title: 'Arah Kiblat',
      subtitle: `${qiblaDeg}° dari Utara`,
      icon: KiblatIcon,
      badge: 'BARU',
      targetPage: 'kiblat',
      tint: 'bg-[#DBEAFE]',
      border: 'border-[#96BAE8]',
    },
    {
      id: 'umroh',
      title: 'Panduan Umroh',
      subtitle: 'Manasik & Thawaf',
      icon: UmrohIcon,
      badge: 'BARU',
      targetPage: 'umroh',
      tint: 'bg-[#DBEAFE]',
      border: 'border-[#96BAE8]',
    },
    {
      id: 'sholat',
      title: 'Panduan Sholat',
      subtitle: 'Panduan lengkap',
      icon: SholatIcon,
      badge: 'BARU',
      targetPage: 'sholat',
      tint: 'bg-[#FCE7F3]',
      border: 'border-[#E5A7CA]',
    },
    {
      id: 'jenazah',
      title: 'Panduan Jenazah',
      subtitle: 'Mandikan s/d Kuburkan',
      icon: JenazahIcon,
      badge: 'BARU',
      targetPage: 'jenazah',
      tint: 'bg-[#EFECE4]',
      border: 'border-[#C6BCA8]',
    },
    {
      id: 'support',
      title: 'Support',
      subtitle: 'Dukung aplikasi',
      icon: SupportIcon,
      targetPage: 'support',
      tint: 'bg-[#FCE7F3]',
      border: 'border-[#E5A7CA]',
    },
    {
      id: 'kisah-nabi',
      title: 'Kisah Nabi',
      subtitle: 'Teladan 25 nabi',
      icon: KisahNabiIcon,
      badge: 'Coming Soon',
      tint: 'bg-[#FEF3C7]',
      border: 'border-[#D9BF70]',
    },
    {
      id: 'kisah-sahabat',
      title: 'Kisah Sahabat',
      subtitle: 'Generasi terbaik',
      icon: KisahSahabatIcon,
      badge: 'Coming Soon',
      tint: 'bg-[#FEF3C7]',
      border: 'border-[#D9BF70]',
    },
  ];

  const handleCopyDaily = async () => {
    const text =
      dailyTab === 'ayat'
        ? `${dailyVerse.arabic}\n${dailyVerse.latin}\n"${dailyVerse.translation}"\n— QS. ${dailyVerse.surahName}: ${dailyVerse.ayahNumber}`
        : `${hijriPrayer.arabic}\n${hijriPrayer.latin}\n"${hijriPrayer.translation}"\n— Doa Bulan ${hijriPrayer.monthName}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopied(true);
    onToast('Teks berhasil disalin');
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-3.5 sm:space-y-4">
      <PrayerBanner
        prayerData={prayerData}
        city={city}
        method={method}
        user={progress.user}
        loading={loadingPrayer}
        onChangeCity={onChangeCity}
        onDetectGpsCity={onDetectGpsCity}
        onChangeMethod={onChangeMethod}
        onOpenCalendar={onOpenCalendar}
        onOpenLogin={onOpenLogin}
        onOpenProfile={() => onNavigate('profil')}
      />

      {/* Double-Framed Unified Menu Ibadah & Belajar Card */}
      <div className="bg-[#F7F1E5]/70 p-2.5 rounded-2xl border border-[#E6DEC8]">
        <section
          aria-label="Menu Ibadah & Belajar"
          className="rounded-xl bg-[#FCF9F2] p-4 sm:p-5 shadow-[0_2px_12px_rgba(68,54,32,0.03)]"
        >
          <div className="mb-4">
            <h2 className="text-base font-extrabold text-[#1C2B25] leading-tight">
              Menu Ibadah &amp; Belajar
            </h2>
            <p className="text-[11.5px] text-[#6E675C] mt-0.5">
              Pilih fitur untuk mulai belajar Al-Qur&apos;an, hadits, atau berdzikir.
            </p>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-5 gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-6">
            {menuCards.map((card) => {
              const Icon = card.icon;
              const isComingSoon = card.badge === 'Coming Soon';
              const isNew = card.badge === 'BARU';
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() =>
                    card.targetPage
                      ? onNavigate(card.targetPage)
                      : onOpenComingSoon(card.title)
                  }
                  className={`group flex flex-col items-center text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B5E4B] rounded-2xl ${
                    isComingSoon ? 'opacity-80' : ''
                  }`}
                >
                  <div className="relative">
                    <div
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${card.tint} border-2 border-b-4 ${card.border} overflow-hidden shadow-[inset_0_2px_0_rgba(255,255,255,0.7),0_4px_8px_rgba(45,38,25,0.08)] transition-all duration-150 group-hover:-translate-y-1 group-active:translate-y-[2px] group-active:border-b-2`}
                    >
                      <Icon className="w-full h-full" alt={card.title} />
                    </div>

                    {isNew && (
                      <span className="absolute -top-2 -right-2 z-10 px-1.5 py-0.5 rounded-full badge-3d-new text-[8.5px] font-extrabold tracking-wide whitespace-nowrap leading-none">
                        BARU
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 text-xs font-bold text-[#1C2B25] leading-snug">
                    {card.title}
                  </h3>

                  {isComingSoon ? (
                    <span className="mt-1 px-2 py-0.5 rounded-full bg-[#FEF3C7] border border-[#E6D3A3] text-[#92400E] text-[9px] font-bold leading-none whitespace-nowrap">
                      Coming Soon
                    </span>
                  ) : (
                    <p className="mt-0.5 text-[10px] font-medium text-[#6E675C] leading-snug">
                      {card.subtitle}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Compact Soft Mint Daily Card (#DFEFE7) */}
      <section
        aria-label="Renungan Harian"
        className="rounded-2xl bg-[#DFEFE7] border border-[#C3E0D2] px-5 sm:px-6 py-4 shadow-[0_3px_14px_rgba(27,94,75,0.05)]"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDailyTab('ayat')}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                dailyTab === 'ayat'
                  ? 'bg-[#1F6352] text-white shadow-xs'
                  : 'bg-white/60 text-[#1F6352] hover:bg-white'
              }`}
            >
              Ayat Hari Ini
            </button>
            <button
              type="button"
              onClick={() => setDailyTab('doa-bulan')}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                dailyTab === 'doa-bulan'
                  ? 'bg-[#1F6352] text-white shadow-xs'
                  : 'bg-white/60 text-[#1F6352] hover:bg-white'
              }`}
            >
              Doa Bulan {hijriPrayer.monthName.split(' ')[0]}
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyDaily}
            aria-label="Salin renungan harian"
            title="Salin"
            className="w-7 h-7 rounded-lg bg-white/70 hover:bg-white border border-[#BBD9CA] flex items-center justify-center text-[#1F6352] transition-colors cursor-pointer shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        {dailyTab === 'ayat' ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-5 items-center">
              <p className="md:col-span-6 order-2 md:order-1 text-xs text-[#2D4A3E] leading-relaxed">
                &ldquo;{dailyVerse.translation}&rdquo;
              </p>
              <p className="md:col-span-6 order-1 md:order-2 font-arabic text-xl md:text-2xl text-[#134E3E] text-right leading-[2.05]">
                {dailyVerse.arabic}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#BDDCCB]">
              <span className="text-[11px] font-semibold text-[#2D4A3E]">
                QS. {dailyVerse.surahName} : Ayat {dailyVerse.ayahNumber}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('quran', { surahNumber: dailyVerse.surahNumber })}
                className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#1F6352] hover:underline cursor-pointer whitespace-nowrap"
              >
                Buka Al-Qur&apos;an <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-5 items-center">
              <p className="md:col-span-6 order-2 md:order-1 text-xs text-[#2D4A3E] leading-relaxed">
                &ldquo;{hijriPrayer.translation}&rdquo;
              </p>
              <p className="md:col-span-6 order-1 md:order-2 font-arabic text-xl md:text-2xl text-[#134E3E] text-right leading-[2.05]">
                {hijriPrayer.arabic}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#BDDCCB]">
              <span className="text-[11px] font-semibold text-[#2D4A3E]">
                Doa Bulan {hijriPrayer.monthName} · {prayerData.hijriYear} H
              </span>
              <button
                type="button"
                onClick={() => onNavigate('quran')}
                className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#1F6352] hover:underline cursor-pointer whitespace-nowrap"
              >
                Buka Al-Qur&apos;an <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Footer Support Banner Card */}
      <section
        aria-label="Komitmen Gratis Tanpa Iklan"
        className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_2px_12px_rgba(68,54,32,0.03)]"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <img
            src={BRAND_LOGO_PATH}
            alt="Lentera Ibrahim"
            className="h-10 w-auto object-contain shrink-0"
          />
          <div className="min-w-0">
            <h3 className="text-xs sm:text-[13px] font-extrabold text-[#1C2B25] leading-snug">
              Gratis Tanpa Iklan &amp; Langganan
            </h3>
            <p className="text-[11px] text-[#6E675C] leading-snug mt-0.5">
              Kami berkomitmen aplikasi ini tetap gratis tanpa iklan dan langganan. Namun jika Anda ingin berpartisipasi dan berdonasi, silakan kunjungi menu Support.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('support')}
          className="inline-flex items-center justify-center gap-1 btn-3d-green text-xs px-4 py-2 rounded-full cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          Support <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </section>
    </div>
  );
};
