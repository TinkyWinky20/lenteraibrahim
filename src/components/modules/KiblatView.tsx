import React, { useEffect, useState } from 'react';
import { CustomModuleIcon } from '../MenuIcons';
import { ArrowLeft, Compass, LocateFixed, CheckCircle2 } from 'lucide-react';
import {
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  reverseGeocodeCity,
} from '../../services/prayerApi';
import type { CityInfo } from '../../types';

interface KiblatViewProps {
  city: CityInfo;
  onToast: (msg: string) => void;
  onBack: () => void;
}

export const KiblatView: React.FC<KiblatViewProps> = ({ city, onToast, onBack }) => {
  const [coords, setCoords] = useState({ lat: city.lat, lng: city.lng, label: city.name });
  const [heading, setHeading] = useState(0); // simulated / device heading
  const [sensorActive, setSensorActive] = useState(false);

  useEffect(() => {
    setCoords({ lat: city.lat, lng: city.lng, label: city.name });
  }, [city]);

  useEffect(() => {
    if (!sensorActive) return;
    const handler = (e: DeviceOrientationEvent) => {
      const webkitHeading = (e as unknown as { webkitCompassHeading?: number }).webkitCompassHeading;
      if (typeof webkitHeading === 'number') {
        setHeading(Math.round(webkitHeading));
      } else if (typeof e.alpha === 'number') {
        setHeading(Math.round((360 - e.alpha) % 360));
      }
    };
    window.addEventListener('deviceorientation', handler, true);
    return () => window.removeEventListener('deviceorientation', handler, true);
  }, [sensorActive]);

  const qiblaBearing = calculateQiblaBearing(coords.lat, coords.lng);
  const distanceKm = calculateDistanceToKaabaKm(coords.lat, coords.lng);
  const delta = ((qiblaBearing - heading + 540) % 360) - 180;
  const aligned = Math.abs(delta) < 3;

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      onToast('Perangkat tidak mendukung GPS');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords({
          lat,
          lng,
          label: 'Mendeteksi kota...',
        });
        const geo = await reverseGeocodeCity(lat, lng);
        setCoords({
          lat,
          lng,
          label: geo.cityName,
        });
        onToast(`Lokasi terdeteksi: ${geo.cityName}`);
      },
      () => onToast('Izin lokasi ditolak, menggunakan kota terpilih')
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
          </button>
          <div className="flex items-center gap-3 mt-1">
            <CustomModuleIcon iconKey="kiblat" alt="Arah Kiblat" className="w-11 h-11 rounded-2xl shadow-xs" />
            <div>
              <h1 className="text-2xl font-extrabold text-[#1C2B25] tracking-tight leading-tight">Arah Kiblat &amp; Ka&apos;bah 3D</h1>
              <p className="text-sm text-[#56655D]">
                Menggunakan perhitungan arah bola bumi menuju Masjidil Haram, Makkah.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleUseGps}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer"
        >
          <LocateFixed className="w-4 h-4" /> Gunakan GPS
        </button>
      </div>

      <div className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 sm:p-8 flex flex-col items-center gap-6">
        {/* Metrics */}
        <div className="w-full grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-[#F4EFE6] border border-[#E6DEC8] p-3">
            <div className="text-[11px] font-medium text-[#56655D]">Lokasi</div>
            <div className="text-sm font-extrabold text-[#1C2B25] truncate">{coords.label}</div>
          </div>
          <div className="rounded-2xl bg-[#E3EFEA] border border-[#B7D7C8] p-3">
            <div className="text-[11px] font-medium text-[#1B5E4B]">Sudut Kiblat</div>
            <div className="text-lg font-extrabold text-[#1B5E4B] tabular-nums">{qiblaBearing.toFixed(1)}°</div>
          </div>
          <div className="rounded-2xl bg-[#FEF9C3] border border-[#FDE047] p-3">
            <div className="text-[11px] font-medium text-[#854D0E]">Jarak ke Ka&apos;bah</div>
            <div className="text-lg font-extrabold text-[#B45309] tabular-nums">{distanceKm.toLocaleString('id-ID')} km</div>
          </div>
        </div>

        {/* Interactive Compass + 3D Ka'bah Stage */}
        <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
          {/* Outer Rotating Compass Dial */}
          <div
            className={`absolute inset-0 rounded-full border-4 transition-all duration-200 ${
              aligned
                ? 'border-emerald-500 bg-gradient-to-b from-emerald-100 to-emerald-50 shadow-[0_0_28px_rgba(16,185,129,0.45)]'
                : 'border-[#1B5E4B] bg-gradient-to-b from-[#ECFDF5] to-[#F4EFE6] shadow-inner'
            }`}
            style={{ transform: `rotate(${-heading}deg)` }}
          >
            <span className="absolute top-2.5 left-1/2 -translate-x-1/2 text-xs font-extrabold text-rose-600">U</span>
            <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 text-xs font-bold text-[#56655D]">S</span>
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#56655D]">T</span>
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#56655D]">B</span>

            {/* Qibla Pointer Marker pinned on bearing */}
            <div
              className="absolute inset-0"
              style={{ transform: `rotate(${qiblaBearing}deg)` }}
            >
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex flex-col items-center">
                <div className="w-7 h-7 rounded-full bg-[#EAB308] border-2 border-[#1C2B25] flex items-center justify-center shadow">
                  <div className="w-3 h-3 bg-[#111827] border border-[#FDE047]" />
                </div>
                <div className="w-1 h-16 bg-gradient-to-b from-[#EAB308] to-transparent" />
              </div>
            </div>
          </div>

          {/* Center 3D Isometric Ka'bah */}
          <div
            className={`relative z-10 w-36 h-36 rounded-full flex items-center justify-center border-2 transition-all kaaba-stage ${
              aligned
                ? 'bg-emerald-500/15 border-emerald-500 shadow-[0_0_24px_rgba(16,185,129,0.45)]'
                : 'bg-[#FCF9F2]/90 border-[#E6DEC8]'
            }`}
          >
            <div
              className="kaaba-cube"
              style={{
                transform: `rotateX(-22deg) rotateY(${delta * 0.8 + 32}deg)`,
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

        {/* Status Feedback */}
        <div
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold transition-all ${
            aligned
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-4 ring-emerald-500/20'
              : 'bg-[#EFE9DA] text-[#43524B]'
          }`}
        >
          {aligned ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-[#FDE047]" />
              Menghadap Kiblat Tepat ({heading}° · selisih {Math.abs(delta).toFixed(1)}°)
            </>
          ) : (
            <>
              <Compass className="w-4 h-4 text-[#1B5E4B]" />
              Putar {delta > 0 ? 'kanan' : 'kiri'} {Math.abs(Math.round(delta))}° menuju Ka&apos;bah
            </>
          )}
        </div>

        {/* Desktop Heading Simulator & Mobile Sensor Toggle */}
        <div className="w-full max-w-md space-y-2.5 pt-2 border-t border-[#E6DEC8]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#56655D]">
            <span>Simulasi Arah Hadap (Kompas Manual)</span>
            <span className="tabular-nums font-bold text-[#1C2B25]">{heading}°</span>
          </div>
          <input
            type="range"
            min={0}
            max={359}
            value={heading}
            onChange={(e) => setHeading(Number(e.target.value))}
            className="w-full accent-[#1B5E4B] cursor-pointer"
          />
          <button
            type="button"
            onClick={() => setSensorActive((s) => !s)}
            className="w-full py-2 rounded-xl bg-[#E3EFEA] hover:bg-[#D2E6DD] text-[#1B5E4B] text-xs font-bold transition-colors cursor-pointer"
          >
            {sensorActive ? 'Matikan Sensor Kompas HP' : 'Aktifkan Sensor Kompas HP'}
          </button>
        </div>
      </div>
    </div>
  );
};
