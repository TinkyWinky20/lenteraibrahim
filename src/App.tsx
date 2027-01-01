import { lazy, Suspense, useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { HomeView } from './components/HomeView';
import { PASTEL_THEMES, SettingsView, SupportView } from './components/SettingsSupportView';
import { ResultPopup3D } from './components/ResultPopup3D';
import {
  ChangelogModal,
  ComingSoonModal,
  HijriCalendarModal,
  InstallGuideModal,
  LoginModal,
} from './components/AppModals';
import { CITIES, computeLevelFromXp, getPrayerMethodMeta } from './data/constants';
import {
  addDzikirCount,
  loadProgress,
  resetAllProgress,
  saveProgress,
} from './services/storage';
import { fetchPrayerTimes, getFallbackPrayerTimes, getZonedClock, getUnconfirmedCity, getDefaultMethodForCountry, requestDevicePosition, reverseGeocodeCity } from './services/prayerApi';
import { createLocalSignedInAccount } from './services/firebaseAdapter';
import { UiLanguageContext } from './services/UiLanguageContext';
import { translateUi } from './services/uiLanguage';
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

const AboutView = lazy(() => import('./components/AboutView').then(m => ({default:m.AboutView})));
const ProfileView = lazy(() =>
  import('./components/ProfileView').then((m) => ({ default: m.ProfileView }))
);
const SusunKalamView = lazy(() =>
  import('./components/modules/SusunKalamView').then((m) => ({ default: m.SusunKalamView }))
);
const QuranView = lazy(() =>
  import('./components/modules/QuranView').then((m) => ({ default: m.QuranView }))
);
const IqraView = lazy(() =>
  import('./components/modules/IqraView').then((m) => ({ default: m.IqraView }))
);
const DoaView = lazy(() =>
  import('./components/modules/DoaDzikirView').then((m) => ({ default: m.DoaView }))
);
const DzikirView = lazy(() =>
  import('./components/modules/DoaDzikirView').then((m) => ({ default: m.DzikirView }))
);
const HaditsLibraryView = lazy(() =>
  import('./components/modules/HaditsLibraryView').then((m) => ({ default: m.HaditsLibraryView }))
);
const KiblatView = lazy(() =>
  import('./components/modules/KiblatView').then((m) => ({ default: m.KiblatView }))
);
const RamadhanView = lazy(() =>
  import('./components/modules/RamadhanView').then((m) => ({ default: m.RamadhanView }))
);
const UmrohGuideView = lazy(() =>
  import('./components/modules/UmrohView').then((m) => ({ default: m.UmrohGuideView }))
);
const SholatGuideView = lazy(() =>
  import('./components/modules/SholatGuideView').then((m) => ({ default: m.SholatGuideView }))
);
const KisahNabiView = lazy(() =>
  import('./components/modules/KisahNabiView').then((m) => ({ default: m.KisahNabiView }))
);
const KisahSahabatView = lazy(() =>
  import('./components/modules/KisahSahabatView').then((m) => ({ default: m.KisahSahabatView }))
);
const JenazahGuideView = lazy(() =>
  import('./components/modules/JenazahGuideView').then((m) => ({ default: m.JenazahGuideView }))
);

const ModuleLoadingFallback = () => (
  <div className="min-h-[320px] rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] flex flex-col items-center justify-center gap-3 p-8 text-center">
    <div className="w-8 h-8 rounded-full border-[3px] border-[#1F6352]/20 border-t-[#1F6352] animate-spin" />
    <p className="text-xs font-bold text-[#56655D]">Memuat halaman...</p>
  </div>
);

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const language = progress.settings.language === 'ms' ? 'ms' : 'id';
  const uiText = (value: string) => translateUi(value, language);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const [activePage, setActivePage] = useState<PageId>('beranda');
  const [contextSurah, setContextSurah] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = useCallback(() => setMobileOpen(false), []);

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

  const unconfirmedCity = useMemo(getUnconfirmedCity, []);
  const mode = progress.settings.locationMode ?? 'auto';
  const city = (mode === 'auto' ? progress.settings.gpsCity : CITIES.find(c => c.id === progress.settings.cityId)) ?? unconfirmedCity;
  const activeMethod = progress.settings.methodAuto === false ? progress.settings.method : getDefaultMethodForCountry(city.country);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [detectingGps, setDetectingGps] = useState(false);
  const gpsToken = useRef(0);
  const gpsBusy = useRef(false);
  const latestSettings = useRef(progress.settings);
  latestSettings.current = progress.settings;
  const lastGpsAttempt = useRef(0);

  const requestGps = useCallback(async (explicit = false): Promise<boolean> => {
    if (gpsBusy.current) return false;
    if (!explicit && latestSettings.current.locationMode === 'manual') return false;
    const token = ++gpsToken.current;
    gpsBusy.current = true;
    lastGpsAttempt.current = Date.now();
    setDetectingGps(true);
    setGpsStatus(null);
    try {
      const pos = await requestDevicePosition();
      if (token !== gpsToken.current) return false;
      const { latitude: lat, longitude: lng, accuracy } = pos.coords;
      const detected = { ...await reverseGeocodeCity(lat, lng), accuracy: Math.round(accuracy), measuredAt: pos.timestamp };
      if (token !== gpsToken.current) return false;
      setProgress(prev => {
        const methodAuto = explicit || prev.settings.methodAuto !== false || prev.settings.gpsCity?.country !== detected.country;
        return { ...prev, settings: { ...prev.settings, locationMode: 'auto', gpsCity: detected, cityId: '', methodAuto, method: methodAuto ? getDefaultMethodForCountry(detected.country) : prev.settings.method } };
      });
      if (accuracy > 150) setGpsStatus(`Perkiraan lokasi ±${Math.round(accuracy)} m. Aktifkan lokasi presisi atau coba di ruang terbuka.`);
      else if (!detected.addressResolved) setGpsStatus('Koordinat GPS tersedia, nama daerah belum ditemukan. Coba lagi saat internet tersedia.');
      if (explicit) showToast(`${detected.name} · ±${Math.round(accuracy)} m`);
      return true;
    } catch (error) {
      if (token !== gpsToken.current) return false;
      const code = (error as GeolocationPositionError | undefined)?.code;
      const message = code === 1 ? 'Izin lokasi belum diberikan. Izinkan lokasi untuk Lentera Ibrahim atau pilih kota.' :
        code === 3 ? 'Lokasi belum terdeteksi. Aktifkan GPS dan coba lagi, atau pilih kota.' :
        'Lokasi belum tersedia. Coba lagi atau pilih kota.';
      setGpsStatus(latestSettings.current.gpsCity && latestSettings.current.locationMode === 'auto' ? 'Menggunakan lokasi terakhir. ' + message : message);
      if (explicit) showToast(message);
      return false;
    } finally {
      if (token === gpsToken.current) {
        gpsBusy.current = false;
        setDetectingGps(false);
      }
    }
  }, [showToast]);

  const selectCity = useCallback((cityId: string) => {
    const picked = CITIES.find(c => c.id === cityId);
    if (!picked) return;
    gpsToken.current++;
    gpsBusy.current = false;
    setDetectingGps(false);
    setGpsStatus(null);
    const method = getDefaultMethodForCountry(picked.country);
    setProgress(prev => ({ ...prev, settings: { ...prev.settings, cityId, gpsCity: null, locationMode: 'manual', method, methodAuto: true } }));
    showToast(`Lokasi diubah ke ${picked.name} · ${getPrayerMethodMeta(method).label}`);
  }, [showToast]);

  useEffect(() => {
    if (mode !== 'auto') return;
    if (Date.now() - lastGpsAttempt.current > 30000) void requestGps();
    const refresh = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - lastGpsAttempt.current < 30000) return;
      // On resume, recheck previously granted permission without repeating the prompt.
      try {
        const p = await navigator.permissions?.query({ name: 'geolocation' });
        if (p?.state === 'granted' || (!p && latestSettings.current.gpsCity)) void requestGps();
      } catch { if (latestSettings.current.gpsCity) void requestGps(); }
    };
    document.addEventListener('visibilitychange', refresh);
    const interval = window.setInterval(refresh, 5 * 60 * 1000);
    return () => { document.removeEventListener('visibilitychange', refresh); window.clearInterval(interval); };
  }, [mode, requestGps]);

  const [prayerDateKey, setPrayerDateKey] = useState(() => getZonedClock(new Date(), city.timezone).dateKey);
  const [prayerRetryTick, setPrayerRetryTick] = useState(0);
  const scheduleKey = `${city.id}:${activeMethod}:${getZonedClock(new Date(), city.timezone).dateKey}:${prayerRetryTick}`;
  const [prayerResult, setPrayerResult] = useState<{key:string; data:PrayerTimesData} | null>(null);
  const prayerData = prayerResult?.key === scheduleKey ? prayerResult.data : getFallbackPrayerTimes(city);
  const loadingPrayer = city.id !== 'unconfirmed' && prayerResult?.key !== scheduleKey;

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

  useEffect(() => {
    const syncDateKey = () => setPrayerDateKey(getZonedClock(new Date(), city.timezone).dateKey);
    syncDateKey();
    const intervalId = window.setInterval(syncDateKey, 15000);
    document.addEventListener('visibilitychange', syncDateKey);
    return () => { window.clearInterval(intervalId); document.removeEventListener('visibilitychange', syncDateKey); };
  }, [city.timezone]);

  useEffect(() => {
    if (city.id === 'unconfirmed') return;
    let cancelled = false;
    fetchPrayerTimes(city, activeMethod, new Date()).then(data => {
      if (!cancelled) setPrayerResult({key:scheduleKey, data});
    });
    return () => { cancelled = true; };
  }, [city, activeMethod, scheduleKey, prayerDateKey]);

  const navigate = (page: PageId, ctx?: { surahNumber?: number }) => {
    setContextSurah(ctx?.surahNumber ?? null);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateSettings = (patch: Partial<UserSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch, ...(patch.method !== undefined && patch.methodAuto === undefined ? { methodAuto: false } : {}) },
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
      showToast(exists ? 'Penanda dihapus' : 'Ayat ditandai');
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
    <UiLanguageContext.Provider value={language}>
    <div
      className="app-shell min-h-screen text-[#1C2B25] transition-colors duration-300"
      style={{ backgroundColor: activeTheme.bg }}
    >
      <div className="lg:max-w-[1440px] lg:mx-auto lg:px-5 lg:py-4 lg:flex lg:items-start lg:gap-5">
        <Sidebar
          activePage={activePage}
          onNavigate={navigate}
          progress={progress}
          mobileOpen={mobileOpen}
          onOpenMobile={() => setMobileOpen(true)}
          onCloseMobile={closeMobile}
          onOpenLogin={() => setShowLogin(true)}
          onSignOut={() => {
            setProgress((prev) => ({
              ...prev,
              user: { name: 'Tamu', email: '', provider: 'guest' },
            }));
            showToast('Anda telah keluar dari profil');
          }}
          onOpenChangelog={() => setShowChangelog(true)}
          onOpenComingSoon={(title) => setComingSoonTitle(title)}
          onInstallClick={handleInstallClick}
          isInstalled={isInstalled}
        />

        {/* Main Content Area */}
        <main className="app-main flex-1 min-w-0 min-h-screen">
          <div className={`app-content px-4 sm:px-6 lg:px-0 pt-4 lg:pt-0 pb-10 ${activePage !== 'beranda' ? 'module-content' : ''}`} data-page={activePage}>
          {activePage === 'beranda' && (
            <HomeView
              prayerData={prayerData}
              city={city}
              method={activeMethod}
              loadingPrayer={loadingPrayer}
              progress={progress}
              isInstalled={isInstalled}
              onChangeCity={selectCity}
              onRequestGps={() => requestGps(true)}
              detectingGps={detectingGps}
              gpsStatus={gpsStatus}
              onChangeMethod={(method: PrayerMethod) => {
                updateSettings({ method });
                showToast(`Metode jadwal: ${getPrayerMethodMeta(method).label}`);
              }}
              onRetryPrayer={() => {
                setPrayerDateKey(getZonedClock(new Date(), city.timezone).dateKey);
                setPrayerRetryTick((t) => t + 1);
                showToast('Memuat ulang jadwal sholat...');
              }}
              onOpenCalendar={() => setShowCalendar(true)}
              onOpenLogin={() => setShowLogin(true)}
              onNavigate={navigate}
              onOpenComingSoon={(title) => setComingSoonTitle(title)}
              onInstallClick={handleInstallClick}
              onToast={showToast}
            />
          )}

          <Suspense fallback={<ModuleLoadingFallback />}>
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
              method={activeMethod}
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
            city.id !== 'unconfirmed' ? <KiblatView city={city} gpsLoading={detectingGps} gpsStatus={gpsStatus} onRequestGps={() => requestGps(true)} onToast={showToast} onBack={() => navigate('beranda')} /> :
              <section className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-5 space-y-3">
                <h1 className="text-xl font-bold">{uiText("Arah Kiblat")}</h1>
                <p className="text-sm">{uiText("Tentukan lokasi untuk menghitung arah kiblat yang sesuai.")}</p>
                <button className="btn-3d-green px-4 py-2 rounded-xl" disabled={detectingGps} onClick={() => void requestGps(true)}>{uiText(detectingGps ? 'Mendeteksi lokasi…' : 'Gunakan lokasi saya')}</button>
                <button className="block text-sm font-semibold text-[#1B5E4B]" onClick={() => navigate('pengaturan')}>{uiText("Pilih kota")}</button>
                {gpsStatus && <p role="status" className="text-sm">{uiText(gpsStatus)}</p>}
              </section>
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

          {activePage === 'profil' && <AboutView onBack={() => navigate('beranda')} onProgress={() => navigate('progres')} onAccount={() => setShowLogin(true)} />}
          {activePage === 'progres' && (
            <ProfileView
              progress={progress}
              onNavigate={navigate}
              onBack={() => navigate('beranda')}
            />
          )}
          </Suspense>

          {activePage === 'pengaturan' && (
            <SettingsView
              progress={progress}
              onUpdateSettings={updateSettings}
              activeCity={city}
              activeMethod={activeMethod}
              onSelectCity={selectCity}
              onRequestGps={() => requestGps(true)}
              detectingGps={detectingGps}
              gpsStatus={gpsStatus}
              onOpenLogin={() => setShowLogin(true)}
              onResetAll={() => {
                gpsToken.current++; gpsBusy.current = false; setDetectingGps(false); setGpsStatus(null);
                setProgress(resetAllProgress());
                showToast('Riwayat belajar telah dihapus');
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
          showToast('Anda telah keluar dari profil');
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
          {uiText(toast)}
        </div>
      )}
    </div>
    </UiLanguageContext.Provider>
  );
}
