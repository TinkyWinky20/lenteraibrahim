import { useEffect, useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { HomeView } from './components/HomeView';
import { ProfileView } from './components/ProfileView';
import { PASTEL_THEMES, SettingsView, SupportView } from './components/SettingsSupportView';
import { ResultPopup3D } from './components/ResultPopup3D';
import {
  ChangelogModal,
  ComingSoonModal,
  HijriCalendarModal,
  InstallGuideModal,
  LoginModal,
} from './components/AppModals';
import { SusunKalamView } from './components/modules/SusunKalamView';
import { QuranView } from './components/modules/QuranView';
import { IqraView } from './components/modules/IqraView';
import { DoaView, DzikirView } from './components/modules/DoaDzikirView';
import { HaditsLibraryView } from './components/modules/HaditsLibraryView';
import { KiblatView } from './components/modules/KiblatView';
import { RamadhanView } from './components/modules/RamadhanView';
import { UmrohGuideView } from './components/modules/UmrohView';
import { SholatGuideView } from './components/modules/SholatGuideView';
import { KisahNabiView } from './components/modules/KisahNabiView';
import { KisahSahabatView } from './components/modules/KisahSahabatView';
import { JenazahGuideView } from './components/modules/JenazahGuideView';
import { CITIES, computeLevelFromXp, getPrayerMethodMeta } from './data/constants';
import {
  addDzikirCount,
  loadProgress,
  resetAllProgress,
  saveProgress,
} from './services/storage';
import { fetchPrayerTimes, getFallbackPrayerTimes } from './services/prayerApi';
import { createLocalSignedInAccount } from './services/firebaseAdapter';
import { usePWAInstall } from './hooks/usePWAInstall';
import type {
  BookmarkItem,
  CityInfo,
  PageId,
  PrayerMethod,
  PrayerTimesData,
  ResultPopupState,
  UserProgress,
  UserSettings,
} from './types';

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activePage, setActivePage] = useState<PageId>('beranda');
  const [contextSurah, setContextSurah] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Modals
  const [showLogin, setShowLogin] = useState(false);
  const [showChangelog, setShowChangelog] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [comingSoonTitle, setComingSoonTitle] = useState<string | null>(null);

  // 3D Result Popup
  const [resultPopup, setResultPopup] = useState<ResultPopupState>({
    open: false,
    title: '',
    subtitle: '',
    accuracy: 100,
    xpEarned: 0,
    heartsLeft: 3,
  });

  // Toast
  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 2400);
  }, []);

  // PWA install hook
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const handleInstallClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'installed') showToast('Lentera Ibrahim berhasil dipasang!');
    } else {
      setShowInstallGuide(true);
    }
  };

  // Active city & prayer timings (supports GPS auto-detected city via Nominatim)
  const [customGpsCity, setCustomGpsCity] = useState<CityInfo | null>(null);
  const city = customGpsCity ?? CITIES.find((c) => c.id === progress.settings.cityId) ?? CITIES[0];
  const [prayerData, setPrayerData] = useState<PrayerTimesData>(() => getFallbackPrayerTimes(city));
  const [loadingPrayer, setLoadingPrayer] = useState(false);

  // Active pastel background color
  const activeTheme =
    PASTEL_THEMES.find((t) => t.id === progress.settings.pastelTheme) ?? PASTEL_THEMES[0];

  // Persist progress to localStorage whenever updated
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Apply pastel background theme to html/body
  useEffect(() => {
    document.documentElement.style.backgroundColor = activeTheme.bg;
    document.body.style.backgroundColor = activeTheme.bg;
  }, [activeTheme.bg]);

  // Apply selected Google Arabic font (Amiri / Scheherazade New) globally
  useEffect(() => {
    const font = progress.settings.quranPrefs.arabicFont ?? 'amiri';
    document.documentElement.setAttribute('data-arabic-font', font);
  }, [progress.settings.quranPrefs.arabicFont]);

  // Fetch real-time Aladhan prayer times
  useEffect(() => {
    let cancelled = false;
    setLoadingPrayer(true);
    fetchPrayerTimes(city, progress.settings.method)
      .then((data) => {
        if (!cancelled) setPrayerData(data);
      })
      .finally(() => {
        if (!cancelled) setLoadingPrayer(false);
      });
    return () => {
      cancelled = true;
    };
  }, [city, progress.settings.method]);

  const navigate = (page: PageId, ctx?: { surahNumber?: number }) => {
    setContextSurah(ctx?.surahNumber ?? null);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateSettings = (patch: Partial<UserSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleCompleteSurah = (surahNumber: number, _accuracy: number, xpEarned: number) => {
    setProgress((prev) => {
      const completedSurahs = prev.completedSurahs.includes(surahNumber)
        ? prev.completedSurahs
        : [...prev.completedSurahs, surahNumber];
      const inProgressSurahs = prev.inProgressSurahs.filter((n) => n !== surahNumber);
      const xp = prev.xp + xpEarned;
      return {
        ...prev,
        completedSurahs,
        inProgressSurahs,
        xp,
        level: computeLevelFromXp(xp).level,
      };
    });
  };

  const handleStartSurah = (surahNumber: number) => {
    setProgress((prev) => {
      if (prev.completedSurahs.includes(surahNumber) || prev.inProgressSurahs.includes(surahNumber)) {
        return prev;
      }
      return { ...prev, inProgressSurahs: [...prev.inProgressSurahs, surahNumber] };
    });
  };

  const handleSaveSurahProgress = (
    surahNumber: number,
    surahName: string,
    modeKey: 'mode1' | 'mode2',
    payload: {
      completedAyahNum?: number | null;
      lastAyat: number;
      totalAyahs: number;
      stars?: number;
      isFinished?: boolean;
      resetMode?: boolean;
    }
  ) => {
    setProgress((prev) => {
      const prevSurah = prev.susunKalamProgress?.[surahNumber] ?? {
        mode1: { completedAyat: [], lastAyat: 1, stars: 0, isFinished: false },
        mode2: { completedAyat: [], lastAyat: 1, stars: 0, isFinished: false },
      };
      const prevMode = prevSurah[modeKey];

      const nextCompleted = payload.resetMode
        ? []
        : payload.completedAyahNum && !prevMode.completedAyat.includes(payload.completedAyahNum)
        ? [...prevMode.completedAyat, payload.completedAyahNum].sort((a, b) => a - b)
        : prevMode.completedAyat;

      const nextFinished = payload.resetMode
        ? false
        : Boolean(payload.isFinished || prevMode.isFinished || (payload.totalAyahs > 0 && nextCompleted.length >= payload.totalAyahs));

      const nextStars = payload.resetMode
        ? 0
        : Math.max(
            prevMode.stars,
            payload.stars ?? (nextFinished ? 3 : nextCompleted.length > 0 ? Math.min(2, Math.ceil((nextCompleted.length / Math.max(1, payload.totalAyahs)) * 2)) : 0)
          );

      const nextModeState = {
        completedAyat: nextCompleted,
        lastAyat: Math.max(1, Math.min(payload.lastAyat, Math.max(1, payload.totalAyahs))),
        stars: nextStars,
        isFinished: nextFinished,
      };

      const nextSurah = {
        ...prevSurah,
        [modeKey]: nextModeState,
      };

      const anyFinished = nextSurah.mode1.isFinished || nextSurah.mode2.isFinished;
      const anyProgress =
        nextSurah.mode1.completedAyat.length > 0 ||
        nextSurah.mode2.completedAyat.length > 0 ||
        nextModeState.lastAyat > 1;

      const completedSurahs =
        anyFinished && !prev.completedSurahs.includes(surahNumber)
          ? [...prev.completedSurahs, surahNumber]
          : prev.completedSurahs;

      const inProgressSurahs = prev.inProgressSurahs.filter((n) => n !== surahNumber);
      if (anyProgress && !completedSurahs.includes(surahNumber)) {
        inProgressSurahs.push(surahNumber);
      }

      return {
        ...prev,
        completedSurahs,
        inProgressSurahs,
        susunKalamProgress: {
          ...(prev.susunKalamProgress ?? {}),
          [surahNumber]: nextSurah,
        },
        susunKalamLastMission: {
          surahNumber,
          surahName,
          mode: modeKey,
          currentAyah: nextModeState.lastAyat,
          totalAyahs: Math.max(1, payload.totalAyahs),
        },
      };
    });
  };

  const handleToggleBookmark = (item: BookmarkItem) => {
    setProgress((prev) => {
      const exists = prev.bookmarks.some(
        (b) => b.surahNumber === item.surahNumber && b.ayahNumber === item.ayahNumber
      );
      const bookmarks = exists
        ? prev.bookmarks.filter(
            (b) => !(b.surahNumber === item.surahNumber && b.ayahNumber === item.ayahNumber)
          )
        : [item, ...prev.bookmarks];
      showToast(exists ? 'Bookmark dihapus' : 'Ayat disimpan ke bookmark');
      return { ...prev, bookmarks };
    });
  };

  const handleToggleCheck = (field: 'umrohChecks' | 'jenazahChecks', id: string) => {
    setProgress((prev) => {
      const list = prev[field];
      const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      return { ...prev, [field]: next };
    });
  };

  return (
    <div
      className="min-h-screen paper-grid-bg text-[#1C2B25] transition-colors duration-300"
      style={{ backgroundColor: activeTheme.bg }}
    >
      <div className="lg:max-w-[1260px] lg:mx-auto lg:px-4 lg:py-3 lg:flex lg:items-start lg:gap-4">
        <Sidebar
          activePage={activePage}
          onNavigate={navigate}
          progress={progress}
          mobileOpen={mobileOpen}
          onOpenMobile={() => setMobileOpen(true)}
          onCloseMobile={() => setMobileOpen(false)}
          onOpenLogin={() => setShowLogin(true)}
          onSignOut={() => {
            setProgress((prev) => ({
              ...prev,
              user: { name: 'Tamu', email: '', provider: 'guest' },
            }));
            showToast('Beralih ke mode tamu');
          }}
          onOpenChangelog={() => setShowChangelog(true)}
          onOpenComingSoon={(title) => setComingSoonTitle(title)}
          onInstallClick={handleInstallClick}
          isInstalled={isInstalled}
        />

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 min-h-screen">
          <div className="px-3.5 sm:px-5 lg:px-0 py-3 lg:py-0 pb-10">
          {activePage === 'beranda' && (
            <HomeView
              prayerData={prayerData}
              city={city}
              method={progress.settings.method}
              loadingPrayer={loadingPrayer}
              progress={progress}
              isInstalled={isInstalled}
              onChangeCity={(cityId) => {
                setCustomGpsCity(null);
                updateSettings({ cityId });
                const picked = CITIES.find((c) => c.id === cityId);
                if (picked) showToast(`Lokasi diubah ke ${picked.name}`);
              }}
              onDetectGpsCity={(detected) => {
                setCustomGpsCity(detected);
                showToast(`Lokasi GPS terdeteksi: ${detected.name}`);
              }}
              onChangeMethod={(method: PrayerMethod) => {
                updateSettings({ method });
                showToast(`Metode jadwal: ${getPrayerMethodMeta(method).label}`);
              }}
              onOpenCalendar={() => setShowCalendar(true)}
              onOpenLogin={() => setShowLogin(true)}
              onNavigate={navigate}
              onOpenComingSoon={(title) => setComingSoonTitle(title)}
              onInstallClick={handleInstallClick}
              onToast={showToast}
            />
          )}

          {activePage === 'susun-kalam' && (
            <SusunKalamView
              progress={progress}
              initialSurahNumber={contextSurah}
              onCompleteSurah={handleCompleteSurah}
              onStartSurah={handleStartSurah}
              onSaveSurahProgress={handleSaveSurahProgress}
              onShowResult={setResultPopup}
              onBack={() => navigate('beranda')}
            />
          )}

          {activePage === 'quran' && (
            <QuranView
              progress={progress}
              initialSurahNumber={contextSurah}
              onUpdateQuranPrefs={(patch) =>
                setProgress((prev) => ({
                  ...prev,
                  settings: {
                    ...prev.settings,
                    quranPrefs: { ...prev.settings.quranPrefs, ...patch },
                  },
                }))
              }
              onToggleBookmark={handleToggleBookmark}
              onMarkLastRead={(surahNumber, surahName, ayahNumber) =>
                setProgress((prev) => ({
                  ...prev,
                  quranLastRead: { surahNumber, surahName, ayahNumber },
                }))
              }
              onOpenSusunKalam={(surahNumber) => navigate('susun-kalam', { surahNumber })}
              onToast={showToast}
              onBack={() => navigate('beranda')}
            />
          )}

          {activePage === 'iqra' && (
            <IqraView
              progress={progress}
              onToggleMastered={(jilid, lessonIndex) =>
                setProgress((prev) => {
                  const map = prev.iqraMastered ?? {};
                  const current = map[jilid] ?? [];
                  const exists = current.includes(lessonIndex);
                  const next = exists
                    ? current.filter((i) => i !== lessonIndex)
                    : [...current, lessonIndex];
                  showToast(exists ? 'Tanda lancar dibatalkan' : `Jilid ${jilid} latihan #${lessonIndex + 1} lancar!`);
                  return {
                    ...prev,
                    iqraMastered: { ...map, [jilid]: next },
                  };
                })
              }
              onSavePosition={(jilid, index) =>
                setProgress((prev) => {
                  if (prev.iqraLastPos?.jilid === jilid && prev.iqraLastPos?.index === index) return prev;
                  return { ...prev, iqraLastPos: { jilid, index } };
                })
              }
              onShowResult={setResultPopup}
              onCompleteQuiz={(accuracy, xpEarned) =>
                setProgress((prev) => {
                  const xp = prev.xp + xpEarned;
                  return {
                    ...prev,
                    xp,
                    level: computeLevelFromXp(xp).level,
                    iqraQuizzesDone: prev.iqraQuizzesDone + 1,
                    iqraBestScore: Math.max(prev.iqraBestScore, accuracy),
                  };
                })
              }
              onBack={() => navigate('beranda')}
            />
          )}

          {activePage === 'doa' && (
            <DoaView
              progress={progress}
              onToggleFavorite={(id) =>
                setProgress((prev) => {
                  const exists = prev.favoriteDoas.includes(id);
                  return {
                    ...prev,
                    favoriteDoas: exists
                      ? prev.favoriteDoas.filter((x) => x !== id)
                      : [...prev.favoriteDoas, id],
                  };
                })
              }
              onUpdateDoaState={(patch) =>
                setProgress((prev) => ({
                  ...prev,
                  doaLastState: { ...prev.doaLastState, ...patch },
                }))
              }
              onToast={showToast}
              onBack={() => navigate('beranda')}
            />
          )}

          {activePage === 'dzikir' && (
            <DzikirView
              progress={progress}
              onAddDzikir={(count, xpDelta = 0) =>
                setProgress((prev) => {
                  const updated = addDzikirCount(prev, count);
                  const xp = updated.xp + xpDelta;
                  return { ...updated, xp, level: computeLevelFromXp(xp).level };
                })
              }
              onUpdateDzikirState={(patch) =>
                setProgress((prev) => ({
                  ...prev,
                  dzikirLastState: { ...prev.dzikirLastState, ...patch },
                }))
              }
              onToast={showToast}
              onBack={() => navigate('beranda')}
            />
          )}

          {activePage === 'kuis-hadits' && (
            <HaditsLibraryView
              bestScore={progress.haditsBestScore}
              bestPoints={progress.haditsBestPoints ?? 0}
              maxCombo={progress.haditsMaxCombo ?? 0}
              quizzesDone={progress.haditsQuizzesDone}
              haditsLastRead={progress.haditsLastRead ?? {}}
              onMarkLastRead={(bookId, number) =>
                setProgress((prev) => ({
                  ...prev,
                  haditsLastRead: {
                    ...(prev.haditsLastRead ?? {}),
                    [bookId]: { number, updatedAt: new Date().toISOString() },
                  },
                }))
              }
              onComplete={(accuracy, xpEarned, points = 0, combo = 0) =>
                setProgress((prev) => {
                  const xp = prev.xp + xpEarned;
                  return {
                    ...prev,
                    xp,
                    level: computeLevelFromXp(xp).level,
                    haditsQuizzesDone: prev.haditsQuizzesDone + 1,
                    haditsBestScore: Math.max(prev.haditsBestScore, accuracy),
                    haditsBestPoints: Math.max(prev.haditsBestPoints ?? 0, points),
                    haditsMaxCombo: Math.max(prev.haditsMaxCombo ?? 0, combo),
                  };
                })
              }
              onShowResult={setResultPopup}
              onToast={showToast}
              onBack={() => navigate('beranda')}
            />
          )}

          {activePage === 'ramadhan' && (
            <RamadhanView
              prayerData={prayerData}
              city={city}
              progress={progress}
              onToggleKhatamJuz={(juz) =>
                setProgress((prev) => ({
                  ...prev,
                  khatamJuz: prev.khatamJuz.includes(juz)
                    ? prev.khatamJuz.filter((j) => j !== juz)
                    : [...prev.khatamJuz, juz],
                }))
              }
              onChangeKhatamMultiplier={(mult) =>
                setProgress((prev) => ({ ...prev, khatamMultiplier: mult }))
              }
              onUpdateKhatamPages={(pages) =>
                setProgress((prev) => ({
                  ...prev,
                  ramadhanTracker: {
                    activeDay: prev.ramadhanTracker?.activeDay ?? 1,
                    completedByDay: prev.ramadhanTracker?.completedByDay ?? {},
                    customItems: prev.ramadhanTracker?.customItems ?? [],
                    khatamPages: pages,
                  },
                }))
              }
              onUpdateRamadhanTracker={(updater) =>
                setProgress((prev) => ({
                  ...prev,
                  ramadhanTracker: updater(
                    prev.ramadhanTracker ?? {
                      activeDay: 1,
                      completedByDay: {},
                      customItems: [],
                      khatamPages: 0,
                    }
                  ),
                }))
              }
              onAddQadha={(date, note) => {
                if (progress.qadhaList.some((q) => q.date === date)) {
                  return false;
                }
                setProgress((prev) => ({
                  ...prev,
                  qadhaList: [
                    { id: `qd-${Date.now()}`, date, note, done: false },
                    ...prev.qadhaList,
                  ],
                }));
                showToast('Jadwal qadha ditambahkan');
                return true;
              }}
              onToggleQadha={(id) =>
                setProgress((prev) => ({
                  ...prev,
                  qadhaList: prev.qadhaList.map((q) =>
                    q.id === id ? { ...q, done: !q.done } : q
                  ),
                }))
              }
              onDeleteQadha={(id) =>
                setProgress((prev) => ({
                  ...prev,
                  qadhaList: prev.qadhaList.filter((q) => q.id !== id),
                }))
              }
              onOpenQuran={() => navigate('quran')}
              onOpenDoa={() => navigate('doa')}
              onToast={showToast}
              onBack={() => navigate('beranda')}
            />
          )}

          {activePage === 'kiblat' && (
            <KiblatView city={city} onToast={showToast} onBack={() => navigate('beranda')} />
          )}

          {activePage === 'umroh' && (
            <UmrohGuideView
              checkedIds={progress.umrohChecks}
              onToggleCheck={(id) => handleToggleCheck('umrohChecks', id)}
              onToast={showToast}
              onBack={() => navigate('beranda')}
            />
          )}

          {activePage === 'sholat' && (
            <SholatGuideView
              progress={progress}
              onUpdateSholatState={(patch) =>
                setProgress((prev) => ({
                  ...prev,
                  sholatLastState: { ...prev.sholatLastState, ...patch },
                }))
              }
              onToast={showToast}
              onBack={() => navigate('beranda')}
            />
          )}

          {activePage === 'jenazah' && (
            <JenazahGuideView
              activeStage={progress.jenazahActiveStage}
              onSetActiveStage={(stage) =>
                setProgress((prev) => ({ ...prev, jenazahActiveStage: stage }))
              }
              onPracticeJenazah={() => {
                setProgress((prev) => ({
                  ...prev,
                  sholatLastState: {
                    tab: 'insidental',
                    selectedId: 'jenazah',
                    jenazahGender: null,
                  },
                }));
                navigate('sholat');
              }}
              onPracticeGhaib={() => {
                setProgress((prev) => ({
                  ...prev,
                  sholatLastState: {
                    tab: 'insidental',
                    selectedId: 'ghaib',
                    jenazahGender: null,
                  },
                }));
                navigate('sholat');
              }}
              onToast={showToast}
              onBack={() => navigate('beranda')}
            />
          )}

          {activePage === 'kisah-nabi' && (
            <KisahNabiView onToast={showToast} onBack={() => navigate('beranda')} />
          )}

          {activePage === 'kisah-sahabat' && (
            <KisahSahabatView onToast={showToast} onBack={() => navigate('beranda')} />
          )}

          {activePage === 'profil' && (
            <ProfileView
              progress={progress}
              onNavigate={navigate}
              onBack={() => navigate('beranda')}
            />
          )}

          {activePage === 'pengaturan' && (
            <SettingsView
              progress={progress}
              onUpdateSettings={updateSettings}
              onOpenLogin={() => setShowLogin(true)}
              onResetAll={() => {
                setProgress(resetAllProgress());
                showToast('Seluruh progres lokal telah direset');
              }}
              onToast={showToast}
              onBack={() => navigate('beranda')}
            />
          )}

          {activePage === 'support' && (
            <SupportView onToast={showToast} onBack={() => navigate('beranda')} />
          )}
        </div>
      </main>
      </div>

      {/* Reusable Glossy 3D Result Popup */}
      <ResultPopup3D
        state={resultPopup}
        soundEnabled={progress.settings.soundEnabled}
        confettiEnabled={progress.settings.confettiEnabled}
        onClose={() => setResultPopup((prev) => ({ ...prev, open: false }))}
      />

      {/* Global Modals */}
      <ChangelogModal open={showChangelog} onClose={() => setShowChangelog(false)} />
      <HijriCalendarModal
        open={showCalendar}
        onClose={() => setShowCalendar(false)}
        prayerData={prayerData}
        onOpenRamadhan={() => navigate('ramadhan')}
      />
      <LoginModal
        open={showLogin}
        onClose={() => setShowLogin(false)}
        user={progress.user}
        onSignIn={(name, email) => {
          setProgress((prev) => ({
            ...prev,
            user: createLocalSignedInAccount(name, email),
          }));
          showToast(`Assalamu'alaikum, ${name}!`);
        }}
        onSignOut={() => {
          setProgress((prev) => ({
            ...prev,
            user: { name: 'Tamu', email: '', provider: 'guest' },
          }));
          showToast('Beralih ke mode tamu');
        }}
      />
      <InstallGuideModal
        open={showInstallGuide}
        onClose={() => setShowInstallGuide(false)}
        isIOS={isIOS}
      />
      <ComingSoonModal
        title={comingSoonTitle}
        onClose={() => setComingSoonTitle(null)}
        notified={Boolean(comingSoonTitle && progress.comingSoonNotify.includes(comingSoonTitle))}
        onNotify={(title) => {
          setProgress((prev) => ({
            ...prev,
            comingSoonNotify: prev.comingSoonNotify.includes(title)
              ? prev.comingSoonNotify
              : [...prev.comingSoonNotify, title],
          }));
          showToast(`Pengingat untuk ${title} aktif`);
          setComingSoonTitle(null);
        }}
      />

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 lg:bottom-6 left-1/2 z-50 px-4 py-2.5 rounded-full bg-[#1C2B25] text-white text-xs font-bold shadow-xl animate-toast-in whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
