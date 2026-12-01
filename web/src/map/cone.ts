// Shared NHC-style forecast cone (R36). Drawn only from the current position
// forward, widening toward the future by hours-ahead of now — not along the whole
// track. The past track stays a dotted line with no cone. Used by both the
// projector and Scenario maps so they match. Engine impact zones are unchanged.

const KM = 1 / 111; // degrees latitude per km
type Pt = { lon: number; lat: number; h: number };

// Cone half-width (km) by hours ahead of the current position: 0h→0, 12h→50,
// 24h→75, 48h→130, 72h→190, interpolated (§5.5 radii, re-read as lead times).
const CONE: [number, number][] = [[0, 0], [12, 50], [24, 75], [48, 130], [72, 190]];
export function coneRadiusKm(lead: number): number {
  if (lead <= 0) return 0;
  for (let i = 0; i < CONE.length - 1; i++) {
    const [h0, r0] = CONE[i], [h1, r1] = CONE[i + 1];
    if (lead >= h0 && lead <= h1) return r0 + (r1 - r0) * (lead - h0) / (h1 - h0);
  }
  return CONE[CONE.length - 1][1];
}

function at(track: Pt[], h: number): Pt {
  if (h <= track[0].h) return track[0];
  if (h >= track[track.length - 1].h) return track[track.length - 1];
  for (let i = 0; i < track.length - 1; i++) {
    const a = track[i], b = track[i + 1];
    if (h >= a.h && h <= b.h) { const f = (h - a.h) / (b.h - a.h); return { lon: a.lon + (b.lon - a.lon) * f, lat: a.lat + (b.lat - a.lat) * f, h }; }
  }
  return track[track.length - 1];
}

// Forecast cone polygon from the current position (apex, radius 0) along the
// future track, offsetting each point perpendicular to the track by its radius.
// Returns null if there is nothing ahead (at/after the last track point).
export function conePolygon(track: Pt[], nowH: number): number[][][] | null {
  if (!track || track.length < 2) return null;
  const now = at(track, nowH);
  const pts: { lon: number; lat: number; lead: number }[] = [{ lon: now.lon, lat: now.lat, lead: 0 }];
  for (const p of track) if (p.h > nowH + 0.01) pts.push({ lon: p.lon, lat: p.lat, lead: p.h - nowH });
  if (pts.length < 2) return null;
  const left: number[][] = [], right: number[][] = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b.lon - a.lon, dy = b.lat - a.lat; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const r = coneRadiusKm(p.lead);
    const lonK = KM / Math.max(0.2, Math.cos(p.lat * Math.PI / 180)), latK = KM;
    const px = -dy * r * lonK, py = dx * r * latK;
    left.push([p.lon + px, p.lat + py]); right.push([p.lon - px, p.lat - py]);
  }
  return [[...left, ...right.reverse(), left[0]]];
}

// FeatureCollection wrapper (empty when there is no forward cone).
export function coneFC(track: Pt[], nowH: number): any {
  const poly = conePolygon(track, nowH);
  return { type: "FeatureCollection", features: poly ? [{ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: poly } }] : [] };
}
