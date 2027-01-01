import { normalizeDeg, shortestAngleDelta } from './falakMath';

type CompassEvent = Pick<DeviceOrientationEvent, 'alpha' | 'absolute' | 'type'> & {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
};

export function getCompassReading(event: CompassEvent, screenAngle = 0): { heading: number; accuracy: number | null } | null {
  const webkit = event.webkitCompassHeading;
  if (typeof webkit === 'number' && Number.isFinite(webkit) && webkit >= 0 && webkit <= 360) {
    const accuracy = event.webkitCompassAccuracy;
    if (typeof accuracy === 'number' && accuracy < 0) return null;
    return { heading: normalizeDeg(webkit + screenAngle), accuracy: typeof accuracy === 'number' && Number.isFinite(accuracy) ? accuracy : null };
  }
  if ((event.absolute || event.type === 'deviceorientationabsolute') && typeof event.alpha === 'number' && Number.isFinite(event.alpha)) {
    return { heading: normalizeDeg(360 - event.alpha + screenAngle), accuracy: null };
  }
  return null; // Relative orientation can't identify North.
}

export function smoothCompassHeading(previous: number | null, raw: number): number {
  if (previous === null) return raw;
  // Keep an unwrapped angle so the dial doesn't spin around at 0°/360°.
  return previous + shortestAngleDelta(raw, normalizeDeg(previous)) * 0.28;
}
