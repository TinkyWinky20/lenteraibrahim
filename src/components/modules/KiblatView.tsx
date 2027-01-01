import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Info,
  Loader2,
  LocateFixed,
  MapPin,
  Satellite,
  ShieldAlert,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import {
  calculateSolarPosition,
  getCardinalLabel,
  normalizeDeg,
  reverseGeocodePrecision,
  shortestAngleDelta,
} from '../../services/falakMath';
import {
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
} from '../../services/prayerApi';
import type { CityInfo } from '../../types';
import { QiblaSatelliteMap } from './QiblaSatelliteMap';

type QiblaTab = 'kompas' | 'satelit' | 'matahari';

interface KiblatViewProps {
  city: CityInfo;
  onToast: (msg: string) => void;
  onBack: () => void;
}

const COMPASS_LABELS: { deg: number; label: string; major?: boolean }[] = [
  { deg: 0, label: 'U', major: true },
  { deg: 45, label: 'TL' },
  { deg: 90, label: 'T', major: true },
  { deg: 135, label: 'TG' },
  { deg: 180, label: 'S', major: true },
  { deg: 225, label: 'BD' },
  { deg: 270, label: 'B', major: true },
  { deg: 315, label: 'BL' },
];

export const KiblatView: React.FC<KiblatViewProps> = ({ city, onToast, onBack }) => {
  const [tab, setTab] = useState<QiblaTab>('kompas');
  const [coords, setCoords] = useState<{
    lat: number;
    lng: number;
    label: string;
    source: 'city' | 'gps';
    accuracy: number | null;
  }>({
    lat: city.lat,
    lng: city.lng,
    label: city.name,
    source: 'city',
    accuracy: null,
  });
  const [gpsLoading, setGpsLoading] = useState(false);

  const [heading, setHeading] = useState(0);
  const smoothedHeadingRef = useRef<number | null>(null);
  const wasAlignedRef = useRef(false);
  const [sensorActive, setSensorActive] = useState(false);
  const [calibrationOpen, setCalibrationOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  // Sync with selected city unless GPS already detected
  useEffect(() => {
    setCoords((prev) =>
      prev.source === 'gps'
        ? prev
        : { lat: city.lat, lng: city.lng, label: city.name, source: 'city', accuracy: null }
    );
  }, [city]);

  // Update real-time clock for Solar Azimuth every 30s
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  // Device compass sensor with circular low-pass smoothing filter
  useEffect(() => {
    if (!sensorActive) {
      smoothedHeadingRef.current = null;
      return;
    }

    const alphaFactor = 0.18; // low-pass smoothing factor (0.15-0.25 feels steady & snappy)
    const handleOrientation = (e: DeviceOrientationEvent) => {
      const webkitHeading = (e as unknown as { webkitCompassHeading?: number })
        .webkitCompassHeading;
      let raw: number | null = null;
      if (typeof webkitHeading === 'number' && Number.isFinite(webkitHeading)) {
        raw = normalizeDeg(webkitHeading);
      } else if (typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
        raw = normalizeDeg(360 - e.alpha);
      }
      if (raw === null) return;

      if (smoothedHeadingRef.current === null) {
        smoothedHeadingRef.current = raw;
      } else {
        const diff = shortestAngleDelta(raw, smoothedHeadingRef.current);
        smoothedHeadingRef.current = normalizeDeg(smoothedHeadingRef.current + diff * alphaFactor);
      }
      setHeading(Math.round(smoothedHeadingRef.current * 10) / 10);
    };

    const win = window as Window & { ondeviceorientationabsolute?: unknown };
    const eventName =
      'ondeviceorientationabsolute' in win ? 'deviceorientationabsolute' : 'deviceorientation';

    window.addEventListener(eventName, handleOrientation as EventListener, true);
    if (eventName !== 'deviceorientation') {
      window.addEventListener('deviceorientation', handleOrientation as EventListener, true);
    }
    return () => {
      window.removeEventListener(eventName, handleOrientation as EventListener, true);
      if (eventName !== 'deviceorientation') {
        window.removeEventListener('deviceorientation', handleOrientation as EventListener, true);
      }
    };
  }, [sensorActive]);

  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(coords.lat, coords.lng),
    [coords.lat, coords.lng]
  );
  const distanceKm = useMemo(
    () => calculateDistanceToKaabaKm(coords.lat, coords.lng),
    [coords.lat, coords.lng]
  );
  const qiblaCardinal = useMemo(() => getCardinalLabel(qiblaBearing), [qiblaBearing]);
  const delta = shortestAngleDelta(qiblaBearing, heading);
  const aligned = Math.abs(delta) <= 2;

  // Trigger gentle vibration once when locking onto Qibla (±2°)
  useEffect(() => {
    if (aligned && !wasAlignedRef.current) {
      try {
        navigator.vibrate?.(40);
      } catch {
        // Ignore on unsupported browsers
      }
    }
    wasAlignedRef.current = aligned;
  }, [aligned]);

  // Real-time Solar Position
  const solar = useMemo(
    () => calculateSolarPosition(now, coords.lat, coords.lng),
    [now, coords.lat, coords.lng]
  );
  const sunToQiblaDelta = shortestAngleDelta(qiblaBearing, solar.azimuthDeg);

  // High-precision SVG compass tick marks generated once
  const ticks = useMemo(() => {
    const arr: { deg: number; isMajor: boolean; isMid: boolean }[] = [];
    for (let d = 0; d < 360; d += 5) {
      arr.push({ deg: d, isMajor: d % 30 === 0, isMid: d % 15 === 0 && d % 30 !== 0 });
    }
    return arr;
  }, []);

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      onToast('Lokasi tidak tersedia di perangkat ini');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const acc = Math.round(pos.coords.accuracy);
        setCoords({
          lat,
          lng,
          label: 'Mendeteksi alamat...',
          source: 'gps',
          accuracy: acc,
        });
        const geo = await reverseGeocodePrecision(lat, lng);
        setCoords({
          lat,
          lng,
          label: geo.label,
          source: 'gps',
          accuracy: acc,
        });
        setGpsLoading(false);
        onToast(`Lokasi ditemukan: ${geo.label} (±${acc}m)`);
      },
      () => {
        setGpsLoading(false);
        onToast('Lokasi tidak diizinkan. Menggunakan kota pilihan.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleToggleSensor = async () => {
    if (sensorActive) {
      setSensorActive(false);
      onToast('Kompas beralih ke penggunaan manual');
      return;
    }
    // iOS 13+ permission flow
    const doe = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof doe?.requestPermission === 'function') {
      try {
        const state = await doe.requestPermission();
        if (state !== 'granted') {
          onToast('Kompas tidak diizinkan. Gunakan peta satelit.');
          return;
        }
      } catch {
        onToast('Sensor kompas tidak tersedia di perangkat ini.');
        return;
      }
    }
    setSensorActive(true);
    onToast('Sensor kompas diaktifkan. Gerakkan HP membentuk pola ∞ untuk kalibrasi.');
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* Back Link */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F6352] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
        </button>
      </div>

      {/* 1. HEADER BANNER HIJAU ZAMRUD & KONTROL LOKASI PRESISI */}
      <section className="bg-gradient-to-r from-[#1F6352] to-[#267561] text-white rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-2 border-[#164A3D] border-b-4 shadow-sm">
        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight">
            Arah Kiblat &amp; Peta Ka&apos;bah Presisi
          </h1>
          <p className="text-xs sm:text-sm text-white/85 leading-relaxed max-w-2xl">
            Perhitungan geodesik Great-Circle menuju titik pusat Ka&apos;bah (21.4225° LU, 39.8262° BT).
          </p>
          <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold text-[#FDE68A] tabular-nums">
            <MapPin className="w-3.5 h-3.5" />
            <span>
              Lat: {coords.lat.toFixed(4)}°, Lng: {coords.lng.toFixed(4)}°
            </span>
            <span className="text-white/60">•</span>
            <span className="text-white">
              Sumber: {coords.source === 'gps' ? 'Lokasi saat ini' : 'Kota pilihan'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDetectGps}
          disabled={gpsLoading}
          className="btn-3d-gold px-4 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
        >
          {gpsLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Mencari lokasi…
            </>
          ) : (
            <>
              <LocateFixed className="w-4 h-4" /> Gunakan lokasi saat ini
            </>
          )}
        </button>
      </section>

      {/* 2. 4 KARTU METRIK UTAMA SEJAJAR */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 my-4">
        <div className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] font-semibold text-[#56655D]">Lokasi Aktif</div>
          <div className="text-sm font-extrabold text-[#1C2B25] truncate">{coords.label}</div>
          <div className="text-[11px] font-bold text-[#1F6352] tabular-nums">
            {coords.accuracy !== null ? `Akurasi ±${coords.accuracy}m` : 'Koordinat kota'}
          </div>
        </div>

        <div className="bg-[#DDF3E4] border-2 border-[#A7DFC0] border-b-4 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] font-semibold text-[#166534]">Sudut Kiblat</div>
          <div className="text-xl font-extrabold text-[#14532D] tabular-nums leading-tight">
            {qiblaBearing.toFixed(1)}°
          </div>
          <div className="text-[11px] font-bold text-[#166534]">{qiblaCardinal}</div>
        </div>

        <div className="bg-[#FEF3C7] border-2 border-[#F3D999] border-b-4 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] font-semibold text-[#92400E]">Jarak ke Ka&apos;bah</div>
          <div className="text-xl font-extrabold text-[#B45309] tabular-nums leading-tight">
            {distanceKm.toLocaleString('id-ID')} km
          </div>
          <div className="text-[11px] font-bold text-[#92400E]">Garis lurus bola bumi</div>
        </div>

        <div
          className={`border-2 border-b-4 rounded-2xl p-3.5 flex flex-col justify-between gap-1 ${
            sensorActive
              ? 'bg-[#E6F4EC] border-[#52A877]'
              : 'bg-[#FCF9F2] border-[#E2D8C3]'
          }`}
        >
          <div>
            <div className="text-[11px] font-semibold text-[#56655D]">Status Kalibrasi</div>
            <div
              className={`text-xs sm:text-sm font-extrabold ${
                sensorActive ? 'text-[#14532D]' : 'text-[#1C2B25]'
              }`}
            >
              {sensorActive ? 'Siap / Terkalibrasi' : 'Mode Peta & Manual'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCalibrationOpen(true)}
            className="text-[11px] font-extrabold text-[#1F6352] hover:underline text-left cursor-pointer w-fit"
          >
            Panduan Kalibrasi →
          </button>
        </div>
      </section>

      {/* 3. BAR 3 TAB PILL 3D */}
      <div className="kiblat-tab-grid grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {[
          {
            id: 'kompas' as QiblaTab,
            label: "Kompas kiblat",
            icon: Compass,
          },
          {
            id: 'satelit' as QiblaTab,
            label: 'Peta Satelit Garis Kiblat',
            icon: Satellite,
          },
          {
            id: 'matahari' as QiblaTab,
            label: 'Kompas Matahari & Falak',
            icon: Sun,
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2.5 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-all ${
                active ? 'btn-3d-green' : 'btn-3d-cream'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. MAIN PANEL CONTENT PER TAB */}
      <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-3xl p-5 sm:p-7">
        {/* -------- TAB 1: KOMPAS & KA'BAH 3D -------- */}
        {tab === 'kompas' && (
          <div className="flex flex-col items-center gap-6">
            {/* High-Precision Compass Stage */}
            <div className="kiblat-compass-stage relative w-full max-w-72 aspect-square sm:max-w-[340px] flex items-center justify-center">
              {/* Fixed Top Lubber Marker (direction phone is facing) */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center">
                <div
                  className={`w-0 h-0 border-l-[8px] border-r-[8px] border-b-[12px] border-l-transparent border-r-transparent transition-colors ${
                    aligned ? 'border-b-emerald-500' : 'border-b-[#D97706]'
                  }`}
                />
              </div>

              {/* Rotating Precision Dial */}
              <div
                className={`absolute inset-0 rounded-full border-4 transition-all duration-200 ${
                  aligned
                    ? 'border-emerald-500 bg-[#ECFDF5] shadow-[0_0_34px_rgba(16,185,129,0.55)]'
                    : 'border-[#1F6352] bg-[#F7F2E7] shadow-inner'
                }`}
                style={{ transform: `rotate(${-heading}deg)` }}
              >
                {/* SVG Scale 0°–360° ticks every 5° and 15° */}
                <svg viewBox="0 0 320 320" className="w-full h-full">
                  <circle
                    cx="160"
                    cy="160"
                    r="150"
                    fill="none"
                    stroke={aligned ? '#10B981' : '#1F6352'}
                    strokeOpacity="0.18"
                    strokeWidth="2"
                  />
                  {ticks.map((t) => {
                    const rad = ((t.deg - 90) * Math.PI) / 180;
                    const rOuter = 148;
                    const rInner = t.isMajor ? 132 : t.isMid ? 137 : 142;
                    const x1 = 160 + rOuter * Math.cos(rad);
                    const y1 = 160 + rOuter * Math.sin(rad);
                    const x2 = 160 + rInner * Math.cos(rad);
                    const y2 = 160 + rInner * Math.sin(rad);
                    return (
                      <line
                        key={t.deg}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={t.deg === 0 ? '#DC2626' : t.isMajor ? '#1C2B25' : '#6B7280'}
                        strokeWidth={t.isMajor ? 2.4 : t.isMid ? 1.5 : 1}
                        strokeLinecap="round"
                      />
                    );
                  })}

                  {/* Cardinal & Intercardinal Labels */}
                  {COMPASS_LABELS.map((item) => {
                    const rad = ((item.deg - 90) * Math.PI) / 180;
                    const r = 114;
                    const x = 160 + r * Math.cos(rad);
                    const y = 160 + r * Math.sin(rad);
                    return (
                      <text
                        key={item.label}
                        x={x}
                        y={y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={item.deg === 0 ? '#DC2626' : item.major ? '#1C2B25' : '#56655D'}
                        fontSize={item.major ? '14' : '10.5'}
                        fontWeight={item.major ? '800' : '700'}
                      >
                        {item.label}
                      </text>
                    );
                  })}
                </svg>

                {/* Gold Ka'bah Qibla Needle pinned to qiblaBearing */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ transform: `rotate(${qiblaBearing}deg)` }}
                >
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-[#FACC15] border-2 border-[#1C2B25] flex items-center justify-center shadow-md">
                      <div className="w-3.5 h-3.5 bg-[#111827] border border-[#FDE047] rounded-[2px]" />
                    </div>
                    <div className="w-1.5 h-20 bg-gradient-to-b from-[#EAB308] via-[#1F6352] to-transparent rounded-full" />
                  </div>
                </div>
              </div>

              {/* Center 3D Isometric Ka'bah */}
              <div
                className={`relative z-10 w-36 h-36 rounded-full flex items-center justify-center border-2 transition-all kaaba-stage ${
                  aligned
                    ? 'bg-emerald-500/15 border-emerald-500 shadow-[0_0_28px_rgba(16,185,129,0.5)]'
                    : 'bg-[#FCF9F2]/95 border-[#E2D8C3]'
                }`}
              >
                <div
                  className="kaaba-cube"
                  style={{
                    transform: `rotateX(-22deg) rotateY(${delta * 0.75 + 32}deg)`,
                  }}
                >
                  <div className="kaaba-top" />
                  <div className="kaaba-face kaaba-front">
                    <div className="mt-3 h-2.5 bg-gradient-to-r from-[#D4A017] via-[#FDE047] to-[#D4A017]" />
                    <div className="mx-auto mt-4 w-5 h-9 rounded-t-sm border border-[#FDE047] bg-[#CA8A04]/80" />
                  </div>
                  <div className="kaaba-face kaaba-back">
                    <div className="mt-3 h-2.5 bg-gradient-to-r from-[#B45309] via-[#EAB308] to-[#B45309]" />
                  </div>
                  <div className="kaaba-face kaaba-right">
                    <div className="mt-3 h-2.5 bg-gradient-to-r from-[#D4A017] via-[#FACC15] to-[#B45309]" />
                  </div>
                  <div className="kaaba-face kaaba-left">
                    <div className="mt-3 h-2.5 bg-gradient-to-r from-[#B45309] via-[#FACC15] to-[#D4A017]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Alignment Status Card */}
            <div
              className={`w-full max-w-md rounded-2xl px-5 py-3 text-center text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 border-2 transition-all ${
                aligned
                  ? 'bg-[#10B981] border-[#047857] text-white shadow-[0_0_24px_rgba(16,185,129,0.45)]'
                  : 'bg-[#F4EFE6] border-[#E2D8C3] text-[#1C2B25]'
              }`}
            >
              {aligned ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#FEF08A] shrink-0" />
                  <span>Menghadap Tepat ke Arah Ka&apos;bah! ({Math.round(heading)}°)</span>
                </>
              ) : delta < 0 ? (
                <>
                  <ArrowLeft className="w-4 h-4 text-[#1F6352] shrink-0" />
                  <span className="tabular-nums">Putar Kiri {Math.abs(Math.round(delta))}°</span>
                </>
              ) : (
                <>
                  <span className="tabular-nums">Putar Kanan {Math.abs(Math.round(delta))}°</span>
                  <ArrowRight className="w-4 h-4 text-[#1F6352] shrink-0" />
                </>
              )}
            </div>

            {/* Sensor Controls & Manual Simulator Slider */}
            <div className="w-full max-w-md space-y-3 pt-3 border-t border-[#E6DEC8]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#43524B]">
                  <span>Simulasi Arah Hadap (Kompas Manual)</span>
                  <span className="tabular-nums font-extrabold text-[#1F6352]">
                    {Math.round(heading)}° ({getCardinalLabel(heading)})
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={359}
                  value={Math.round(heading)}
                  onChange={(e) => {
                    if (sensorActive) setSensorActive(false);
                    setHeading(Number(e.target.value));
                  }}
                  className="w-full accent-[#1F6352] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleSensor}
                  className={`py-2.5 px-3 text-xs cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    sensorActive ? 'btn-3d-gold' : 'btn-3d-green'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  {sensorActive ? 'Matikan Sensor HP' : 'Aktifkan Sensor HP'}
                </button>
                <button
                  type="button"
                  onClick={() => setCalibrationOpen(true)}
                  className="btn-3d-cream py-2.5 px-3 text-xs cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Info className="w-3.5 h-3.5" /> Kalibrasi Sensor (Pola ∞)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* -------- TAB 2: PETA SATELIT GARIS KIBLAT -------- */}
        {tab === 'satelit' && (
          <QiblaSatelliteMap
            lat={coords.lat}
            lng={coords.lng}
            label={coords.label}
            qiblaBearing={qiblaBearing}
            distanceKm={distanceKm}
          />
        )}

        {/* -------- TAB 3: KOMPAS MATAHARI & FALAK -------- */}
        {tab === 'matahari' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Solar Azimuth Dial SVG */}
              <div className="md:col-span-5 flex justify-center">
                <div className="relative w-64 h-64 rounded-full bg-[#F7F2E7] border-4 border-[#1F6352] flex items-center justify-center">
                  <svg viewBox="0 0 240 240" className="w-full h-full">
                    <circle cx="120" cy="120" r="102" fill="none" stroke="#1F6352" strokeOpacity="0.2" strokeWidth="2" />
                    <text x="120" y="22" textAnchor="middle" fill="#DC2626" fontSize="12" fontWeight="800">U</text>
                    <text x="218" y="124" textAnchor="middle" fill="#56655D" fontSize="11" fontWeight="700">T</text>
                    <text x="120" y="224" textAnchor="middle" fill="#56655D" fontSize="11" fontWeight="700">S</text>
                    <text x="22" y="124" textAnchor="middle" fill="#56655D" fontSize="11" fontWeight="700">B</text>

                    {/* Qibla Line */}
                    <g transform={`rotate(${qiblaBearing} 120 120)`}>
                      <line x1="120" y1="120" x2="120" y2="34" stroke="#1F6352" strokeWidth="4" strokeLinecap="round" />
                      <circle cx="120" cy="34" r="9" fill="#1F6352" stroke="#FDE68A" strokeWidth="2" />
                    </g>

                    {/* Sun Line */}
                    <g transform={`rotate(${solar.azimuthDeg} 120 120)`}>
                      <line
                        x1="120"
                        y1="120"
                        x2="120"
                        y2="46"
                        stroke={solar.isDaytime ? '#F59E0B' : '#94A3B8'}
                        strokeWidth="3"
                        strokeDasharray={solar.isDaytime ? undefined : '4 4'}
                        strokeLinecap="round"
                      />
                      <circle
                        cx="120"
                        cy="46"
                        r="10"
                        fill={solar.isDaytime ? '#FACC15' : '#CBD5E1'}
                        stroke={solar.isDaytime ? '#B45309' : '#64748B'}
                        strokeWidth="2"
                      />
                    </g>
                    <circle cx="120" cy="120" r="6" fill="#1C2B25" />
                  </svg>
                </div>
              </div>

              {/* Practical Falak Guidance */}
              <div className="md:col-span-7 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#EAB308] text-[#92400E] text-xs font-extrabold tabular-nums">
                    Azimuth Matahari: {solar.azimuthDeg.toFixed(1)}°
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#E6F4EC] border border-[#B7D7C8] text-[#1F6352] text-xs font-extrabold tabular-nums">
                    Ketinggian: {solar.altitudeDeg.toFixed(1)}° ({solar.isDaytime ? 'Siang' : 'Malam'})
                  </span>
                </div>

                <div className="rounded-2xl bg-[#F4EFE6] border border-[#E2D8C3] p-4 space-y-1.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#1F6352]">
                    Panduan arah matahari
                  </div>
                  <p className="text-sm text-[#1C2B25] leading-relaxed">
                    Matahari saat ini berada di sudut{' '}
                    <strong className="tabular-nums">{solar.azimuthDeg.toFixed(1)}°</strong> (
                    {getCardinalLabel(solar.azimuthDeg)}). Arah Kiblat berada{' '}
                    <strong className="tabular-nums text-[#1F6352]">
                      {Math.abs(sunToQiblaDelta).toFixed(1)}°
                    </strong>{' '}
                    di sebelah{' '}
                    <strong>{sunToQiblaDelta < 0 ? 'Kiri' : 'Kanan'}</strong> posisi Matahari.
                  </p>
                  {!solar.isDaytime && (
                    <p className="text-xs text-[#92400E] font-medium">
                      Saat ini matahari berada di bawah ufuk (malam hari). Kamu dapat memakai panduan ini saat siang hari atau beralih ke Tab Peta Satelit.
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs font-bold text-[#43524B]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#1F6352] border border-[#FDE68A]" /> Garis Kiblat
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#FACC15] border border-[#B45309]" /> Posisi Matahari
                  </span>
                </div>
              </div>
            </div>

            {/* Rashdul Qiblah Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-[#E6DEC8]">
              <div className="rounded-2xl bg-[#E6F4EC] border border-[#B7D7C8] p-4 space-y-1">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1F6352]">
                  Rashdul Qiblah Tahunan (Istiwa&apos;ul A&apos;dzam)
                </h3>
                <p className="text-sm font-extrabold text-[#1C2B25]">
                  27–28 Mei (16:18 WIB) &amp; 15–16 Juli (16:27 WIB)
                </p>
                <p className="text-xs text-[#43524B] leading-relaxed">
                  Pada waktu ini matahari melintas tepat di atas Ka&apos;bah. Setiap bayangan benda tegak lurus di tanah akan mengarah langsung menuju (kebalikan dari arah matahari ke) Kiblat.
                </p>
              </div>
              <div className="rounded-2xl bg-[#FEF9E7] border border-[#F3D999] p-4 space-y-1">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
                  Verifikasi Bayangan Harian
                </h3>
                <p className="text-xs text-[#43524B] leading-relaxed">
                  Tancapkan tongkat lurus di tempat datar yang terkena sinar matahari. Bandingkan sudut arah bayangan (kebalikan azimuth matahari) dengan sudut Kiblat <strong>{qiblaBearing.toFixed(1)}°</strong> untuk pengecekan manual bebas interferensi magnet.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 5. KARTU TIPS AKURASI & DOA MENGHADAP KIBLAT */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#B45309]" />
            <h2 className="text-sm font-extrabold text-[#1C2B25]">
              3 Tips Menghindari Kesalahan Arah Kiblat
            </h2>
          </div>
          <ol className="space-y-2 text-xs text-[#43524B] leading-relaxed">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-lg bg-[#E6F4EC] text-[#1F6352] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <span>Jauhkan HP dari benda logam, magnet casing, speaker, atau perangkat elektronik lain agar sensor kompas tidak melenceng.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-lg bg-[#FEF3C7] text-[#92400E] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <span>Gunakan <strong>Tab Peta Satelit</strong> jika berada di dalam gedung bertulang besi atau apartemen yang mengganggu medan magnet.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-lg bg-[#DBEAFE] text-[#1D4ED8] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <span>Letakkan HP mendatar di permukaan rata dan sejajarkan sisi atas perangkat langsung dengan garis sajadahmu.</span>
            </li>
          </ol>
        </div>

        <div className="lg:col-span-5 bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 flex flex-col justify-between gap-2.5">
          <h2 className="text-sm font-extrabold text-[#1C2B25]">Doa Menghadap Kiblat</h2>
          <p className="font-arabic text-right text-xl leading-[2.1] text-[#1F6352]">
            إِنِّي وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَاوَاتِ وَالأَرْضَ حَنِيفًا وَمَا أَنَا مِنَ الْمُشْرِكِينَ
          </p>
          <p className="text-[11px] italic font-semibold text-[#1F6352]">
            Innii wajjahtu wajhiya lilladzii fatharas-samaawaati wal-ardha haniifan wa maa anaa minal musyrikiin.
          </p>
          <p className="text-[11px] text-[#56655D] leading-relaxed">
            &ldquo;Sesungguhnya aku menghadapkan wajahku kepada Dzat yang menciptakan langit dan bumi dengan tulus, dan aku bukanlah termasuk orang musyrik.&rdquo;
          </p>
        </div>
      </section>

      {/* Modal Panduan Kalibrasi Sensor */}
      {calibrationOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D211B]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setCalibrationOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#FCF9F2] border-2 border-[#E2D8C3] p-6 space-y-4 shadow-2xl animate-popup-spring"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-[#1C2B25]">
                Panduan Kalibrasi Kompas (Pola ∞)
              </h3>
              <button
                type="button"
                onClick={() => setCalibrationOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#56655D] hover:bg-[#EFE9DC] cursor-pointer"
                aria-label="Tutup panduan kalibrasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#E6F4EC] border border-[#B7D7C8] py-6 flex flex-col items-center gap-2">
              <svg viewBox="0 0 180 80" className="w-44 h-20">
                <path
                  d="M45 40 C45 14, 15 14, 15 40 C15 66, 45 66, 90 40 C135 14, 165 14, 165 40 C165 66, 135 66, 90 40 Z"
                  fill="none"
                  stroke="#1F6352"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray="10 6"
                />
                <circle cx="90" cy="40" r="6" fill="#EAB308" stroke="#1C2B25" strokeWidth="2" />
              </svg>
              <span className="text-xs font-extrabold text-[#1F6352]">
                Gerakkan HP membentuk angka 8 (∞) sebanyak 3 kali
              </span>
            </div>

            <ul className="space-y-1.5 text-xs text-[#43524B] leading-relaxed">
              <li>• Pastikan tidak ada magnet, casing besi, atau laptop terlalu dekat.</li>
              <li>• Pegang HP mendatar sejajar lantai saat mengarahkan ke Kiblat.</li>
              <li>• Jika masih ragu di dalam ruangan, beralih ke <strong>Tab Peta Satelit</strong>.</li>
            </ul>

            <button
              type="button"
              onClick={() => setCalibrationOpen(false)}
              className="w-full btn-3d-green py-2.5 text-xs cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
