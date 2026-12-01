// Geometry + forecast helpers: haversine distance, track interpolation, and the
// impact/core zone test (§5.5: impact = union of TS-force circles swept H-6..H+6;
// core = hurricane-force swath over the same window).
import type { Scenario } from "../scenario.js";

export function haversineKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6371, toRad = Math.PI / 180;
  const dLat = (bLat - aLat) * toRad, dLon = (bLon - aLon) * toRad;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * toRad) * Math.cos(bLat * toRad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

interface TrackSample { lat: number; lon: number; rHur: number; rTS: number }
// Linear interpolation of the track at an arbitrary H (relative to landfall).
export function trackAtH(scn: Scenario, h: number): TrackSample {
  const pts = scn.forecast.track;
  if (h <= pts[0].h) return pts[0];
  if (h >= pts[pts.length - 1].h) return pts[pts.length - 1];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (h >= a.h && h <= b.h) {
      const f = (h - a.h) / (b.h - a.h);
      return {
        lat: a.lat + (b.lat - a.lat) * f, lon: a.lon + (b.lon - a.lon) * f,
        rHur: a.rHur + (b.rHur - a.rHur) * f, rTS: a.rTS + (b.rTS - a.rTS) * f,
      };
    }
  }
  return pts[pts.length - 1];
}

// Is (lat,lon) inside the TS-force (zone) / hurricane-force (core) swath, sampled
// hourly across the window around landfall?
export function zoneOf(scn: Scenario, lat: number, lon: number): { inZone: boolean; inCore: boolean } {
  let inZone = false, inCore = false;
  for (let h = -6; h <= 6; h += 1) {
    const s = trackAtH(scn, h);
    const d = haversineKm(lat, lon, s.lat, s.lon);
    if (d <= s.rTS) inZone = true;
    if (d <= s.rHur) inCore = true;
  }
  return { inZone, inCore };
}
