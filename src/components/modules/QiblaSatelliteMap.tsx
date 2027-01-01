import { useUiText } from '../../services/UiLanguageContext';
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, Globe, Layers, Map as MapIcon } from 'lucide-react';
import { generateGeodesicPoints, KAABA_LAT, KAABA_LNG } from '../../services/falakMath';

interface QiblaSatelliteMapProps {
  lat: number;
  lng: number;
  label: string;
  qiblaBearing: number;
  distanceKm: number;
  accuracy: number | null;
}

export const QiblaSatelliteMap: React.FC<QiblaSatelliteMapProps> = ({
  lat,
  lng,
  label,
  qiblaBearing,
  distanceKm,
  accuracy,
}) => {
  const uiText = useUiText();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const lineGlowRef = useRef<L.Polyline | null>(null);
  const lineCoreRef = useRef<L.Polyline | null>(null);
  const accuracyCircleRef = useRef<L.Circle | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  const [mapStyle, setMapStyle] = useState<'satellite' | 'street'>('satellite');

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 17,
      zoomControl: true,
    });

    const satLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Imagery © Esri',
        maxZoom: 19,
      }
    ).addTo(map);
    tileLayerRef.current = satLayer;

    // Ka'bah custom marker
    const kaabaIcon = L.divIcon({
      className: 'qibla-kaaba-icon',
      html: `<div style="width:28px;height:28px;border-radius:8px;background:#111827;border:2.5px solid #FACC15;box-shadow:0 0 14px rgba(250,204,21,0.75);display:flex;align-items:center;justify-content:center;">
        <div style="width:14px;height:3px;background:#FACC15;margin-top:-6px;border-radius:2px;"></div>
      </div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });
    L.marker([KAABA_LAT, KAABA_LNG], { icon: kaabaIcon })
      .addTo(map)
      .bindPopup('<strong>Ka&apos;bah · Masjidil Haram</strong><br/>21.4225° LU, 39.8262° BT');

    // User custom marker
    const userIcon = L.divIcon({
      className: 'qibla-user-icon',
      html: `<div style="width:20px;height:20px;border-radius:9999px;background:#10B981;border:3px solid #FFFFFF;box-shadow:0 0 0 6px rgba(16,185,129,0.28),0 2px 8px rgba(0,0,0,0.4);"></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });
    const userMarker = L.marker([lat, lng], { icon: userIcon }).addTo(map);
    const initialPopup = document.createElement("div"); initialPopup.textContent = label; userMarker.bindPopup(initialPopup);
    userMarkerRef.current = userMarker;

    // Dual-layer glowing red-gold Great-Circle line
    const points = generateGeodesicPoints(lat, lng, KAABA_LAT, KAABA_LNG, 80);
    lineGlowRef.current = L.polyline(points, {
      color: '#EF4444',
      weight: 7,
      opacity: 0.45,
      lineCap: 'round',
    }).addTo(map);
    lineCoreRef.current = L.polyline(points, {
      color: '#FACC15',
      weight: 3,
      opacity: 0.98,
      dashArray: '8 5',
      lineCap: 'round',
    }).addTo(map);

    mapRef.current = map;
    window.setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
      accuracyCircleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update tile layer on toggle
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const url =
      mapStyle === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const attribution =
      mapStyle === 'satellite' ? 'Imagery © Esri' : '© OpenStreetMap contributors';
    tileLayerRef.current = L.tileLayer(url, { attribution, maxZoom: 19 }).addTo(map);
  }, [mapStyle]);

  // Update user marker & geodesic line when coordinates change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const points = generateGeodesicPoints(lat, lng, KAABA_LAT, KAABA_LNG, 80);
    lineGlowRef.current?.setLatLngs(points);
    lineCoreRef.current?.setLatLngs(points);
    const popup = document.createElement('div');
    const strong = document.createElement('strong'); strong.textContent = label;
    popup.append(strong, document.createElement('br'), document.createTextNode(`Kiblat: ${qiblaBearing.toFixed(1)}° · ${distanceKm.toLocaleString('id-ID')} km`));
    userMarkerRef.current?.setLatLng([lat, lng]).bindPopup(popup);
    if (accuracy !== null) {
      if (!accuracyCircleRef.current) accuracyCircleRef.current = L.circle([lat, lng], { radius: accuracy, color: '#10B981', weight: 1, fillOpacity: .12 }).addTo(map);
      accuracyCircleRef.current.setLatLng([lat, lng]).setRadius(accuracy);
    } else if (accuracyCircleRef.current) {
      accuracyCircleRef.current.remove(); accuracyCircleRef.current = null;
    }
    map.setView([lat, lng], 17, { animate: true });
  }, [lat, lng, label, qiblaBearing, distanceKm, accuracy]);

  const handleZoomToUser = () => {
    mapRef.current?.setView([lat, lng], 18, { animate: true });
  };

  const handleFitFullLine = () => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = L.latLngBounds([
      [lat, lng],
      [KAABA_LAT, KAABA_LNG],
    ]);
    map.fitBounds(bounds, { padding: [48, 48], animate: true });
  };

  return (
    <div className="space-y-3">
      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleZoomToUser}
            className="btn-3d-green px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Crosshair className="w-3.5 h-3.5" />{uiText(" Zoom Lokasi Saya")}</button>
          <button
            type="button"
            onClick={handleFitFullLine}
            className="btn-3d-cream px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" /> Lihat Garis ke Makkah
          </button>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#EFE9DA] border border-[#E2D8C3]">
          <button
            type="button"
            onClick={() => setMapStyle('satellite')}
            className={`px-3 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors ${
              mapStyle === 'satellite' ? 'bg-[#1F6352] text-white' : 'text-[#56655D]'
            }`}
          >
            <Layers className="w-3 h-3" /> Satelit
          </button>
          <button
            type="button"
            onClick={() => setMapStyle('street')}
            className={`px-3 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors ${
              mapStyle === 'street' ? 'bg-[#1F6352] text-white' : 'text-[#56655D]'
            }`}
          >
            <MapIcon className="w-3 h-3" />{uiText(" Peta Jalan")}</button>
        </div>
      </div>

      {/* Interactive Map Frame */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-[#1F6352] shadow-sm">
        <div ref={containerRef} className="w-full h-[380px] sm:h-[440px] z-0" />
        <div className="absolute bottom-3 left-3 z-[400] rounded-xl bg-[#1C2B25]/85 text-white px-3 py-1.5 text-[11px] font-bold backdrop-blur-xs flex items-center gap-2 pointer-events-none">
          <span className="inline-block w-4 h-1 rounded-full bg-gradient-to-r from-[#EF4444] to-[#FACC15]" />
          <span>Garis Geodesik Kiblat ({qiblaBearing.toFixed(1)}°)</span>
        </div>
      </div>

      <p className="text-xs text-[#56655D] leading-relaxed">
        <strong>Cara meluruskan shaf:</strong> Perbesar peta hingga atap bangunan/masjid atau jalan terdekat terlihat jelas. Garis kuning-merah menunjukkan arah lurus terpendek (<em>Great-Circle</em>) menuju Ka&apos;bah tanpa terpengaruh gangguan magnet dalam ruangan.
      </p>
    </div>
  );
};
