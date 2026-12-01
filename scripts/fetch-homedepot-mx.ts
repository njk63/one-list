// fetch-homedepot-mx.ts (R24) — one focused Overpass query for Home Depot Mexico
// by brand tag. The combined 5-brand Mexico store query in fetch-osm times out
// (502), so the baseline carried only the three Guerrero seeds; this small,
// indexed brand query reliably returns the national store list (~117 stores).
//
// Best-effort and honest: on failure it logs and leaves data/raw/stores.json
// unchanged — it never invents store points (data rules). Results are labeled
// "OpenStreetMap, may be incomplete" at ingest and normalized to "Home Depot
// Mexico" by classifyStore in build-baseline.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { RAW, log, fetchWithTimeout, readJson, exists } from "./lib/util.js";

const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://lz4.overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];
const PER_REQ = 60_000;
// Mexico only, Home Depot only: brand:wikidata=Q864407 (The Home Depot) plus a
// brand/name fallback. Small and indexed, so it stays well under the timeout.
const QUERY = `[out:json][timeout:55];area["ISO3166-1:alpha3"="MEX"]->.a;(nwr["brand:wikidata"="Q864407"](area.a);nwr["brand"~"Home Depot",i](area.a);nwr["shop"]["name"~"Home Depot",i](area.a););out center;`;

interface OsmPoint { name: string; lat: number; lon: number; country: string; brand?: string; shop?: string }

async function overpass(): Promise<any | null> {
  for (const ep of ENDPOINTS) {
    try {
      const r = await fetchWithTimeout(ep, PER_REQ, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(QUERY),
      });
      if (!r.ok) { log(`    ${ep} → HTTP ${r.status}`); continue; }
      return await r.json();
    } catch (e) { log(`    ${ep} → ${(e as Error).message}`); }
  }
  return null;
}

async function main() {
  log("fetch-homedepot-mx: Home Depot Mexico (Overpass, brand tag)");
  const file = join(RAW, "stores.json");
  const stores: OsmPoint[] = exists(file) ? readJson<OsmPoint[]>(file) : [];
  const j = await overpass();
  if (!j) { log("  ✗ all endpoints failed — leaving stores.json unchanged (Home Depot Mexico stays seed-only)"); return; }

  // Drop any previous MEX Home Depot points so re-runs replace rather than stack,
  // then load exactly what OSM returned (dedup by rounded coordinate).
  const kept = stores.filter((p) => !(p.country === "MEX" && /home\s*depot/i.test(`${p.brand ?? ""} ${p.name}`)));
  const seen = new Set<string>();
  let added = 0;
  for (const el of j.elements ?? []) {
    const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon, name = el.tags?.name;
    if (lat == null || lon == null || !name) continue;
    const key = `${lat.toFixed(4)},${lon.toFixed(4)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push({ name, lat, lon, country: "MEX", brand: el.tags?.brand || "The Home Depot", shop: el.tags?.shop || undefined });
    added++;
  }
  writeFileSync(file, JSON.stringify(kept));
  log(`  + Home Depot Mexico: ${added} stores (OpenStreetMap, may be incomplete) · stores.json total=${kept.length}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
