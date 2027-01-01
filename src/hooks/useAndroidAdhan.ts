import { useCallback, useEffect, useRef, useState } from 'react';
import type { CityInfo, PrayerMethod } from '../types';
import { NativeAdhan, isAndroidAdhan, type NativeAdhanState, type AdhanMode } from '../services/androidAdhan';
import { loadAdhanEvents, type AdhanPrayer } from '../services/adhanSchedule';

export function useAndroidAdhan(city: CityInfo, method: PrayerMethod, day: string, autoLocation: boolean, detectingGps: boolean, gpsVerifiedAt: number) {
  const [state, setState] = useState<NativeAdhanState | null>(null);
  const [busy, setBusy] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  const lock = useRef(false);
  const scope = city.id === 'unconfirmed' ? '' : `${city.id}|${city.lat}|${city.lng}|${city.timezone}|${method}|${autoLocation}`;

  // Poll on resume to reflect permissions granted in Android Settings.
  useEffect(() => {
    if (!isAndroidAdhan) return;
    const refresh = () => {
      if (document.visibilityState === 'hidden') return;
      void NativeAdhan.getState().then(setState).catch(() => setError('Pengaturan azan belum dapat dibuka.'));
      setTick(t => t+1);
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => { document.removeEventListener('visibilitychange', refresh); window.removeEventListener('focus', refresh); };
  }, []);

  // Invalidate the native alarm immediately on location/method changes, even if offline.
  useEffect(() => {
    if (!isAndroidAdhan) return;
    let cancelled = false;
    const controller = new AbortController();
    const refresh = async () => {
      setSyncing(true);
      try {
        const current = await NativeAdhan.setScope({scope, autoLocation, gpsVerifiedAt});
        if (cancelled) return;
        setState(current);
        if (!scope || !current.enabled || current.timezoneChanged || (autoLocation && detectingGps)) return;
        const events = await loadAdhanEvents(city, method, controller.signal);
        if (cancelled) return;
        if (!events.length) {
          // A valid previously stored schedule remains active during network failure.
          setError(current.count ? 'Jadwal tersimpan digunakan. Sambungkan internet untuk memperbarui.' : 'Jadwal azan belum tersedia. Sambungkan internet dan coba lagi.');
          return;
        }
        // Avoid replacing a longer offline schedule with a shorter partial response.
        if (current.availableUntil > events[events.length-1].at) {
          setError('');
          return;
        }
        const updated = await NativeAdhan.setSchedule({scope, events});
        if (!cancelled) { setState(updated); setError(''); }
      } catch { if (!cancelled) setError('Jadwal azan belum berhasil diperbarui.'); }
      finally { if (!cancelled) setSyncing(false); }
    };
    void refresh();
    return () => { cancelled = true; controller.abort(); };
  }, [scope, day, tick, state?.enabled, detectingGps, autoLocation, gpsVerifiedAt, city, method]);

  const run = useCallback(async (action: () => Promise<NativeAdhanState | void>) => {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    try { const s = await action(); if (s) setState(s); }
    catch (e) { setError(e instanceof Error ? e.message : 'Tindakan tidak dapat diselesaikan.'); }
    finally { lock.current = false; setBusy(false); }
  }, []);

  const configure = (enabled: boolean, prayers: AdhanPrayer[], mode: AdhanMode) =>
    run(() => NativeAdhan.configure({enabled, prayers, mode}));

  return {
    native: isAndroidAdhan, state, busy, syncing, error, configure,
    chooseAudio: () => run(() => NativeAdhan.chooseAudio()),
    removeAudio: () => run(() => NativeAdhan.removeAudio()),
    requestNotifications: () => run(() => NativeAdhan.requestNotifications()),
    requestExactAlarm: () => run(() => NativeAdhan.requestExactAlarm()),
    preview: () => run(() => NativeAdhan.preview()),
    testAlarm: () => run(() => NativeAdhan.testAlarm()),
    stop: () => run(() => NativeAdhan.stop()),
    refresh: () => setTick(t => t+1),
  };
}
export type AndroidAdhanController = ReturnType<typeof useAndroidAdhan>;
