export const KAABA_LAT = 21.422487;
export const KAABA_LNG = 39.826206;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function shortestAngleDelta(targetDeg: number, currentDeg: number): number {
  return ((targetDeg - currentDeg + 540) % 360) - 180;
}

export function getCardinalLabel(deg: number): string {
  const dirs = [
    'Utara',
    'Timur Laut',
    'Timur',
    'Tenggara',
    'Selatan',
    'Barat Daya',
    'Barat',
    'Barat Laut',
  ];
  const idx = Math.round(normalizeDeg(deg) / 45) % 8;
  return dirs[idx];
}

/**
 * Generates mathematically true Great-Circle geodesic points between two lat/lng coordinates.
 */
export function generateGeodesicPoints(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
  segments = 72
): [number, number][] {
  const phi1 = lat1 * DEG_TO_RAD;
  const lam1 = lng1 * DEG_TO_RAD;
  const phi2 = lat2 * DEG_TO_RAD;
  const lam2 = lng2 * DEG_TO_RAD;

  const dPhi = phi2 - phi1;
  const dLam = lam2 - lam1;
  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLam / 2) ** 2;
  const delta = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));

  if (delta < 1e-6) {
    return [
      [lat1, lng1],
      [lat2, lng2],
    ];
  }

  const points: [number, number][] = [];
  const sinDelta = Math.sin(delta);
  for (let i = 0; i <= segments; i++) {
    const f = i / segments;
    const A = Math.sin((1 - f) * delta) / sinDelta;
    const B = Math.sin(f * delta) / sinDelta;
    const x = A * Math.cos(phi1) * Math.cos(lam1) + B * Math.cos(phi2) * Math.cos(lam2);
    const y = A * Math.cos(phi1) * Math.sin(lam1) + B * Math.cos(phi2) * Math.sin(lam2);
    const z = A * Math.sin(phi1) + B * Math.sin(phi2);
    const phi = Math.atan2(z, Math.sqrt(x * x + y * y));
    const lam = Math.atan2(y, x);
    points.push([phi * RAD_TO_DEG, lam * RAD_TO_DEG]);
  }
  return points;
}

/**
 * NOAA/Meeus astronomical solar position calculation (azimuth from True North clockwise, altitude).
 */
export function calculateSolarPosition(
  date: Date,
  lat: number,
  lng: number
): { azimuthDeg: number; altitudeDeg: number; isDaytime: boolean } {
  // Julian Day from Unix timestamp
  const jd = date.getTime() / 86400000 + 2440587.5;
  const n = jd - 2451545.0; // Days since J2000.0
  const T = n / 36525;

  // Geometric mean longitude & anomaly of the Sun
  const L0 = normalizeDeg(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = normalizeDeg(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const Mrad = M * DEG_TO_RAD;

  // Equation of center
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);

  const sunTrueLon = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const lambda = (sunTrueLon - 0.00569 - 0.00478 * Math.sin(omega * DEG_TO_RAD)) * DEG_TO_RAD;

  // Mean obliquity of the ecliptic
  const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = (eps0 + 0.00256 * Math.cos(omega * DEG_TO_RAD)) * DEG_TO_RAD;

  // Solar declination
  const sinDecl = Math.sin(eps) * Math.sin(lambda);
  const decl = Math.asin(sinDecl);

  // Equation of time (minutes)
  const y = Math.tan(eps / 2) ** 2;
  const L0rad = L0 * DEG_TO_RAD;
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const eqTime =
    4 *
    RAD_TO_DEG *
    (y * Math.sin(2 * L0rad) -
      2 * e * Math.sin(Mrad) +
      4 * e * y * Math.sin(Mrad) * Math.cos(2 * L0rad) -
      0.5 * y * y * Math.sin(4 * L0rad) -
      1.25 * e * e * Math.sin(2 * Mrad));

  // True solar time & hour angle (degrees)
  const utcMinutes =
    date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
  const trueSolarTime = (utcMinutes + eqTime + 4 * lng + 1440) % 1440;
  const hourAngleDeg = trueSolarTime / 4 < 0 ? trueSolarTime / 4 + 180 : trueSolarTime / 4 - 180;
  const ha = hourAngleDeg * DEG_TO_RAD;
  const phi = lat * DEG_TO_RAD;

  // Zenith & altitude
  const cosZenith = Math.max(
    -1,
    Math.min(1, Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(ha))
  );
  const zenith = Math.acos(cosZenith);
  const altitudeDeg = 90 - zenith * RAD_TO_DEG;

  // Azimuth clockwise from North
  const sinAz = -Math.sin(ha) * Math.cos(decl);
  const cosAz = Math.sin(decl) * Math.cos(phi) - Math.cos(decl) * Math.sin(phi) * Math.cos(ha);
  const azimuthDeg = normalizeDeg(Math.atan2(sinAz, cosAz) * RAD_TO_DEG);

  return {
    azimuthDeg,
    altitudeDeg,
    isDaytime: altitudeDeg > -0.833,
  };
}

/**
 * Reverse geocode coordinates with BigDataCloud primary (CORS-friendly, district precision)
 * and Nominatim fallback.
 */
export async function reverseGeocodePrecision(
  lat: number,
  lng: number
): Promise<{ label: string; region: string }> {
  // Primary: BigDataCloud client-side reverse geocode
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
        String(lat)
      )}&longitude=${encodeURIComponent(String(lng))}&localityLanguage=id`,
      { signal: controller.signal }
    );
    window.clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as {
        locality?: string;
        city?: string;
        principalSubdivision?: string;
        countryName?: string;
      };
      const primary = json.locality || json.city;
      const secondary = json.city && json.city !== primary ? json.city : json.principalSubdivision;
      if (primary) {
        return {
          label: secondary ? `${primary}, ${secondary}` : primary,
          region: json.countryName || 'Indonesia',
        };
      }
    }
  } catch {
    // Fall through to Nominatim
  }

  // Fallback: OpenStreetMap Nominatim
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
        String(lat)
      )}&lon=${encodeURIComponent(String(lng))}`,
      { signal: controller.signal, headers: { Accept: 'application/json' } }
    );
    window.clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as { address?: Record<string, string> };
      const addr = json.address ?? {};
      const district = addr.suburb || addr.city_district || addr.village || '';
      const city = addr.city || addr.town || addr.county || addr.state || 'Lokasi GPS';
      return {
        label: district && district !== city ? `${district}, ${city}` : city,
        region: addr.country || 'Indonesia',
      };
    }
  } catch {
    // Ignore
  }

  return {
    label: `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`,
    region: 'Koordinat GPS',
  };
}
