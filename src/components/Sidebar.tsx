import React from 'react';
import {
  Home,
  Heart,
  User,
  Settings,
  Download,
  LogIn,
  LogOut,
  X,
  Menu,
  Lightbulb,
} from 'lucide-react';
import { BRAND_LOGO_PATH, computeLevelFromXp } from '../data/constants';
import { MODULE_ICON_PATHS, type CustomIconKey } from './MenuIcons';
import type { PageId, UserProgress } from '../types';

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  progress: UserProgress;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenMobile: () => void;
  onOpenLogin: () => void;
  onSignOut: () => void;
  onOpenChangelog: () => void;
  onOpenComingSoon: (title: string) => void;
  onInstallClick: () => void;
  isInstalled: boolean;
}

interface NavEntry {
  id: string;
  targetPage?: PageId;
  label: string;
  desc: string;
  iconKey?: CustomIconKey;
  badge?: 'BARU' | 'Coming Soon';
}

const NAV_GROUPS: { heading: string; items: NavEntry[] }[] = [
  {
    heading: 'UTAMA',
    items: [
      {
        id: 'beranda',
        targetPage: 'beranda',
        label: 'Beranda',
        desc: 'Jadwal sholat & menu',
      },
    ],
  },
  {
    heading: "AL-QUR'AN & HAFALAN",
    items: [
      {
        id: 'susun-kalam',
        targetPage: 'susun-kalam',
        label: 'Susun Kalam',
        desc: 'Game hafalan ayat',
        iconKey: 'susun-kalam',
      },
      {
        id: 'quran',
        targetPage: 'quran',
        label: "Al-Qur'an",
        desc: 'Baca & terjemahan',
        iconKey: 'quran',
      },
      {
        id: 'iqra',
        targetPage: 'iqra',
        label: 'Iqra & Tajwid',
        desc: 'Hijaiyah, jilid & kuis',
        iconKey: 'iqra',
      },
    ],
  },
  {
    heading: 'IBADAH & WAWASAN',
    items: [
      {
        id: 'doa',
        targetPage: 'doa',
        label: 'Doa-Doa',
        desc: 'Kumpulan doa harian',
        iconKey: 'doa',
      },
      {
        id: 'dzikir',
        targetPage: 'dzikir',
        label: 'Dzikir & Wirid',
        desc: 'Pagi, petang & tasbih',
        iconKey: 'dzikir',
      },
      {
        id: 'kuis-hadits',
        targetPage: 'kuis-hadits',
        label: 'Kuis Hadits',
        desc: 'Tebak hadits acak',
        iconKey: 'kuis-hadits',
      },
      {
        id: 'ramadhan',
        targetPage: 'ramadhan',
        label: 'Ramadhan',
        desc: 'Imsakiyah & Khatam',
        iconKey: 'ramadhan',
        badge: 'BARU',
      },
      {
        id: 'kiblat',
        targetPage: 'kiblat',
        label: 'Arah Kiblat',
        desc: "Kompas & Ka'bah 3D",
        iconKey: 'kiblat',
        badge: 'BARU',
      },
      {
        id: 'umroh',
        targetPage: 'umroh',
        label: 'Panduan Umroh',
        desc: 'Manasik & Thawaf',
        iconKey: 'umroh',
        badge: 'BARU',
      },
      {
        id: 'sholat',
        targetPage: 'sholat',
        label: 'Panduan Sholat',
        desc: 'Wajib, Sunnah & Insidental',
        iconKey: 'sholat',
        badge: 'BARU',
      },
      {
        id: 'jenazah',
        targetPage: 'jenazah',
        label: 'Panduan Jenazah',
        desc: 'Mandikan s/d Kuburkan',
        iconKey: 'jenazah',
        badge: 'BARU',
      },
    ],
  },
  {
    heading: 'SEGERA HADIR',
    items: [
      {
        id: 'kisah-nabi',
        label: 'Kisah Nabi',
        desc: 'Teladan 25 nabi',
        iconKey: 'kisah-nabi',
        badge: 'Coming Soon',
      },
      {
        id: 'kisah-sahabat',
        label: 'Kisah Sahabat',
        desc: 'Generasi terbaik',
        iconKey: 'kisah-sahabat',
        badge: 'Coming Soon',
      },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  progress,
  mobileOpen,
  onCloseMobile,
  onOpenMobile,
  onOpenLogin,
  onSignOut,
  onOpenChangelog,
  onOpenComingSoon,
  onInstallClick,
  isInstalled,
}) => {
  const tier = computeLevelFromXp(progress.xp);
  const isSignedIn = progress.user.name !== 'Tamu';

  const handleNav = (id: PageId) => {
    onNavigate(id);
    onCloseMobile();
  };

  const handleEntryClick = (entry: NavEntry) => {
    if (entry.targetPage) {
      handleNav(entry.targetPage);
    } else {
      onCloseMobile();
      onOpenComingSoon(entry.label);
    }
  };

  const handleMiddleQuickBtn = () => {
    onCloseMobile();
    if (isSignedIn) {
      onNavigate('profil');
    } else {
      onOpenLogin();
    }
  };

  const renderSidebarBody = (isDrawer = false) => (
    <div className="flex flex-col h-full overflow-hidden bg-[#FCF9F2] p-3.5">
      {/* Bagian Atas (Fixed): Logo asli */}
      <div className="relative shrink-0 pb-2.5 flex items-center justify-center">
        {isDrawer && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="absolute right-0 top-0 w-7 h-7 rounded-lg flex items-center justify-center text-[#56655D] hover:bg-[#EFE9DA] cursor-pointer"
            aria-label="Tutup menu"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          type="button"
          onClick={() => handleNav('beranda')}
          className="w-full flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B5E4B] rounded-xl"
          aria-label="Beranda Lentera Ibrahim"
        >
          <img
            src={BRAND_LOGO_PATH}
            alt="Lentera Ibrahim"
            className="w-[148px] max-w-full h-auto object-contain"
          />
        </button>
      </div>

      {/* Bagian Tengah (Scrollable): Seluruh 14 menu + Beranda */}
      <nav
        aria-label="Navigasi utama"
        className="flex-1 min-h-0 overflow-y-auto custom-scroll pr-1 space-y-3"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.heading}>
            <div className="px-2 mb-1 text-[9.5px] font-bold tracking-[0.08em] text-[#8B8273] uppercase">
              {group.heading}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = Boolean(item.targetPage && activePage === item.targetPage);
                const isComingSoon = item.badge === 'Coming Soon';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleEntryClick(item)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#F3E6CC] border border-b-[3px] border-[#DFCCA6] text-[#1C2B25] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]'
                        : 'border border-transparent text-[#1C2B25] hover:bg-[#F4EFE6]'
                    } ${isComingSoon ? 'opacity-80' : ''}`}
                  >
                    {item.iconKey ? (
                      <span className="w-7 h-7 rounded-lg overflow-hidden shrink-0 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
                        <img
                          src={MODULE_ICON_PATHS[item.iconKey]}
                          alt={item.label}
                          loading="eager"
                          draggable={false}
                          className="w-full h-full object-cover scale-[1.06]"
                        />
                      </span>
                    ) : (
                      <span className="w-7 h-7 rounded-lg bg-[#FCE7C8] border border-[#ECCFA3] flex items-center justify-center shrink-0 text-[#B45309]">
                        <Home className="w-4 h-4" />
                      </span>
                    )}

                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className={`text-[12.5px] truncate ${active ? 'font-extrabold' : 'font-bold'}`}>
                          {item.label}
                        </span>
                        {item.badge === 'BARU' && (
                          <span className="px-1.5 py-0.5 rounded-full badge-3d-new text-[8px] font-extrabold leading-none shrink-0">
                            BARU
                          </span>
                        )}
                        {item.badge === 'Coming Soon' && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#FEF3C7] border border-[#E6D3A3] text-[#92400E] text-[7.5px] font-bold leading-none shrink-0 whitespace-nowrap">
                            Soon
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-[#6E675C] truncate mt-0.5">{item.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bagian Bawah (Fixed / Docked): 3 Quick Nav Buttons + Install + Apa yang Baru + Login/Profil */}
      <div className="shrink-0 pt-2.5 mt-2 border-t border-[#E6DEC8] space-y-2.5">
        {/* 3 Tombol Navigasi Cepat Pastel 3D */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleNav('support')}
            title="Support Us"
            aria-label="Support Us"
            className={`h-9 rounded-xl border-2 border-b-4 flex items-center justify-center transition-all duration-100 active:translate-y-[2px] active:border-b-2 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] ${
              activePage === 'support'
                ? 'ring-2 ring-[#E11D48] ring-offset-1 ring-offset-[#FCF9F2]'
                : 'hover:brightness-[0.98]'
            }`}
            style={{ backgroundColor: '#FADBD8', borderColor: '#E8A5A7', borderBottomColor: '#D67F84' }}
          >
            <Heart className="w-4 h-4 text-[#E11D48]" />
          </button>

          <button
            type="button"
            onClick={handleMiddleQuickBtn}
            title="Login / Profil"
            aria-label="Login atau Profil"
            className={`h-9 rounded-xl border-2 border-b-4 flex items-center justify-center transition-all duration-100 active:translate-y-[2px] active:border-b-2 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] ${
              activePage === 'profil'
                ? 'ring-2 ring-[#2563EB] ring-offset-1 ring-offset-[#FCF9F2]'
                : 'hover:brightness-[0.98]'
            }`}
            style={{ backgroundColor: '#D6EAF8', borderColor: '#98C4E5', borderBottomColor: '#6EA8D4' }}
          >
            <User className="w-4 h-4 text-[#2563EB]" />
          </button>

          <button
            type="button"
            onClick={() => handleNav('pengaturan')}
            title="Pengaturan"
            aria-label="Pengaturan"
            className={`h-9 rounded-xl border-2 border-b-4 flex items-center justify-center transition-all duration-100 active:translate-y-[2px] active:border-b-2 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] ${
              activePage === 'pengaturan'
                ? 'ring-2 ring-[#7C3AED] ring-offset-1 ring-offset-[#FCF9F2]'
                : 'hover:brightness-[0.98]'
            }`}
            style={{ backgroundColor: '#E8DAEF', borderColor: '#C5A2D6', borderBottomColor: '#A67BBF' }}
          >
            <Settings className="w-4 h-4 text-[#7C3AED]" />
          </button>
        </div>

        {/* Dashed Install CTA */}
        {!isInstalled && (
          <div className="rounded-xl border border-dashed border-[#D6CBB5] bg-[#FAF4E8] p-2.5 space-y-2 text-center">
            <p className="text-[10.5px] leading-snug text-[#5A5246]">
              Pasang ke layar utama HP, langsung pakai tanpa Play Store.
            </p>
            <button
              type="button"
              onClick={onInstallClick}
              className="w-full inline-flex items-center justify-center gap-1.5 btn-3d-gold text-xs py-1.5 px-3 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Install Aplikasi
            </button>
          </div>
        )}

        {/* Apa yang Baru */}
        <div className="rounded-xl bg-[#F4EFE6] border border-[#E6DEC8] px-2.5 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#FEF3C7] border border-[#FDE68A] flex items-center justify-center shrink-0">
              <Lightbulb className="w-3.5 h-3.5 text-[#B45309]" />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="text-[11px] font-bold text-[#1C2B25] truncate">Apa yang Baru</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] text-[#6E675C]">Versi 1.0.0</span>
                <span className="px-1.5 py-[1px] rounded-full bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#B45309] text-[8px] font-extrabold leading-none">
                  BARU
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenChangelog}
            className="text-[11px] font-bold text-[#1B5E4B] hover:underline px-1.5 py-0.5 rounded-md cursor-pointer shrink-0"
          >
            Log
          </button>
        </div>

        {/* Bottom Login button OR signed-in compact user bar */}
        {isSignedIn ? (
          <div className="rounded-xl bg-[#F4EFE6] border border-[#E6DEC8] px-2.5 py-1.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleNav('profil')}
              title={`Profil · Lv.${tier.level}`}
              className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-[#1B5E4B] text-[#FDE68A] text-xs font-extrabold flex items-center justify-center shrink-0">
                {progress.user.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block text-xs font-bold text-[#1C2B25] truncate">
                  {progress.user.name}
                </span>
                <span className="block text-[9.5px] font-semibold text-[#56655D] tabular-nums">
                  Lv.{tier.level} · {progress.xp} XP
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              title="Keluar ke mode tamu"
              aria-label="Keluar"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[#56655D] hover:bg-[#E6DEC8] hover:text-rose-600 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenLogin}
            className="w-full inline-flex items-center justify-center gap-1.5 btn-3d-green text-xs py-2 px-3 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            Login
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Floating Fixed-Height Sticky Sidebar */}
      <aside className="hidden lg:block sticky top-3 w-[264px] h-[calc(100vh-1.5rem)] shrink-0 z-30 rounded-2xl border border-[#E6DEC8] shadow-[0_6px_24px_rgba(68,54,32,0.06)] overflow-hidden bg-[#FCF9F2]">
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Top App Bar (NO bottom navigation bar!) */}
      <header className="lg:hidden sticky top-0 z-40 h-14 bg-[#FCF9F2]/95 backdrop-blur-md border-b border-[#E6DEC8] px-3.5 flex items-center justify-between">
        <button
          type="button"
          onClick={onOpenMobile}
          className="w-9 h-9 rounded-xl border border-[#E6DEC8] bg-white/80 hover:bg-[#EFE9DA] flex items-center justify-center text-[#1C2B25] cursor-pointer shrink-0"
          aria-label="Buka menu"
        >
          <Menu className="w-4.5 h-4.5" />
        </button>

        <span className="font-bold tracking-wide text-sm text-[#1F2937] uppercase select-none">
          LENTERA IBRAHIM
        </span>

        <button
          type="button"
          onClick={() => handleNav('beranda')}
          className="h-9 flex items-center justify-center cursor-pointer shrink-0"
          aria-label="Beranda Lentera Ibrahim"
        >
          <img
            src={BRAND_LOGO_PATH}
            alt="Lentera Ibrahim"
            className="h-9 w-auto object-contain"
          />
        </button>
      </header>

      {/* Mobile Slide-Over Drawer (same 3-part fixed/scrollable structure) */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0D211B]/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[276px] max-w-[85vw] h-[100dvh] shadow-2xl border-r border-[#E6DEC8] overflow-hidden bg-[#FCF9F2]">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
};
