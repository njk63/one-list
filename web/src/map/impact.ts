// Shared AI-impact shading (DESIGN Map Styling, R28): each affected municipality
// is drawn as a real admin-2 polygon shaded in one of four violet steps, with a
// thin light-violet outline — not a circle. The class comes from the §9.1 impact
// model's per-municipality band, joined to data/geo/admin2.geojson by name.

// Guerrero bounding box, so "San Marcos"/"Benito Juárez" match the right polygon.
const BBOX = { minLon: -102.6, maxLon: -97.6, minLat: 16.2, maxLat: 18.8 };
const norm = (s: string) => (s || "").toLowerCase().trim();
// Shading class from the §9.1 impact ratio (storm proximity), at the same
// thresholds as the people-estimate band. Uses ratio, not band, so a municipality
// whose population wasn't fetched (band "n/a", Q4) still shades by expected impact.
const impactClass = (ratio: number): number => (ratio >= 0.4 ? 4 : ratio >= 0.2 ? 3 : ratio >= 0.08 ? 2 : ratio > 0 ? 1 : 0);

// Fill ramp = gray steps (tokens --impact-1..4; "AI is labeled, not colored", DESIGN
// Map Styling / R42) with a thin gray outline. Legend tag may use violet, not the fill.
export const IMPACT_FILL: any = ["match", ["get", "cls"],
  1, "rgba(55,65,81,0.07)", 2, "rgba(55,65,81,0.14)", 3, "rgba(55,65,81,0.22)", "rgba(55,65,81,0.32)"];
export const IMPACT_EDGE = "rgba(55,65,81,0.35)";

// Fetch admin-2 once and index the Guerrero municipalities by name.
export async function loadImpactAdmin2(): Promise<Record<string, any>> {
  const map: Record<string, any> = {};
  const d = await fetch("/geo/admin2.geojson").then((r) => r.json()).catch(() => null);
  if (!d) return map;
  for (const f of d.features) {
    if (f.properties?.country !== "MEX" || !f.properties?.name) continue;
    const ring = f.geometry.type === "Polygon" ? f.geometry.coordinates[0] : f.geometry.coordinates[0]?.[0];
    if (!ring) continue;
    const cx = ring.reduce((s: number, p: number[]) => s + p[0], 0) / ring.length;
    const cy = ring.reduce((s: number, p: number[]) => s + p[1], 0) / ring.length;
    if (cx < BBOX.minLon || cx > BBOX.maxLon || cy < BBOX.minLat || cy > BBOX.maxLat) continue;
    map[norm(f.properties.name)] = f;
  }
  return map;
}

// Build the impact polygon FeatureCollection for the current frame's municipalities.
export function impactPolygons(a2: Record<string, any>, impact: any[]): any {
  const feats: any[] = [];
  for (const mi of impact ?? []) {
    const cls = impactClass(mi.ratio ?? 0); if (!cls) continue;
    const f = a2[norm(mi.name)]; if (!f) continue;
    feats.push({ type: "Feature", geometry: f.geometry,
      properties: { cls, name: mi.name, band: mi.band, affected: mi.affected, popMissing: mi.popMissing } });
  }
  return { type: "FeatureCollection", features: feats };
}
