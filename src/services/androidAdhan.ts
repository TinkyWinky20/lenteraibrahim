import { Capacitor, registerPlugin } from '@capacitor/core';
import type { AdhanEvent, AdhanPrayer } from './adhanSchedule';

export type AdhanMode = 'full' | 'short' | 'notification';
export type NativeAdhanState = {
  enabled: boolean; prayers: AdhanPrayer[]; mode: AdhanMode;
  audioName: string; exactAllowed: boolean; notificationsAllowed: boolean;
  scope: string; nextAt: number; nextPrayer: string; availableUntil: number; count: number;
  timezoneChanged: boolean; playing: boolean; testAt: number;
};
interface AdhanPlugin {
  getState(): Promise<NativeAdhanState>;
  configure(options: { enabled: boolean; prayers: AdhanPrayer[]; mode: AdhanMode }): Promise<NativeAdhanState>;
  setScope(options: { scope: string; autoLocation: boolean; gpsVerifiedAt: number }): Promise<NativeAdhanState>;
  setSchedule(options: { scope: string; events: AdhanEvent[] }): Promise<NativeAdhanState>;
  chooseAudio(): Promise<NativeAdhanState>;
  removeAudio(): Promise<NativeAdhanState>;
  requestNotifications(): Promise<NativeAdhanState>;
  requestExactAlarm(): Promise<void>;
  preview(): Promise<NativeAdhanState>;
  stop(): Promise<NativeAdhanState>;
  testAlarm(): Promise<NativeAdhanState>;
}
export const isAndroidAdhan = Capacitor.getPlatform() === 'android' && Capacitor.isNativePlatform();
export const NativeAdhan = registerPlugin<AdhanPlugin>('NativeAdhan');
