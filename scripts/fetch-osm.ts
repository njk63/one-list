// fetch-osm.ts — OpenStreetMap via Overpass: hospitals and brand stores, one
// query per country with a per-request timeout; any country that fails is
// skipped (§6.0). Overpass is best-effort — if it's all down we still record
// the source as failed and the app proceeds without these layers. Everything
// here is labeled "OpenStreetMap, may be incomplete".
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { RAW, MAIN, log, nowIso, writeManifest, budget, fetchWithTimeout } from "./lib/util.js";
import type { Source } from "@one-list/shared";

const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://lz4.overpass-api.de/api/interpreter",
];
const STORE_REGEX = "Home Depot|Walmart|Bodega Aurrera|Sam's Club|Paiz|Despensa Familiar|Maxi Pal[ií]|Pal[ií]|La Despensa de Don Juan";
const PER_REQ = 60_000;

interface OsmPoint { name: string; lat: number; lon: number; country: string; brand?: string }

async function overpass(query: string): Promise<any | null> {
  for (const ep of ENDPOINTS) {
    try {
      const r = await fetchWithTimeout(ep, PER_REQ, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query),
      });
      if (!r.ok) { log(`    ${ep} → HTTP ${r.status}`); continue; }
      return await r.json();
    } catch (e) {
      log(`    ${ep} → ${(e as Error).message}`);
    }
  }
  return null;
}

function toPoints(json: any, iso: string, brandFrom?: boolean): OsmPoint[] {
  const out: OsmPoint[] = [];
  for (const el of json?.elements ?? []) {
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    const name = el.tags?.name;
    if (lat == null || lon == null || !name) continue;
    const p: OsmPoint = { name, lat, lon, country: iso };
    if (brandFrom) p.brand = el.tags?.brand || el.tags?.name;
    out.push(p);
  }
  return out;
}

async function main() {
  log("fetch-osm: Overpass hospitals + brand stores");
  mkdirSync(RAW, { recursive: true });
  const hospitals: OsmPoint[] = [];
  const stores: OsmPoint[] = [];
  const hospDone: string[] = [];
  const storeDone: string[] = [];
  const b = budget(14 * 60_000); // overall budget

  for (const iso of MAIN) {
    if (b.expired()) { log(`  timebox hit — stopping after ${hospDone.length} countries`); break; }
    // Hospitals
    const hq = `[out:json][timeout:55];area["ISO3166-1:alpha3"="${iso}"]->.a;nwr["amenity"="hospital"](area.a);out center;`;
    const hj = await overpass(hq);
    if (hj) { const pts = toPoints(hj, iso); hospitals.push(...pts); hospDone.push(iso); log(`  hospitals ${iso}: ${pts.length}`); }
    else log(`  ✗ hospitals ${iso}: all endpoints failed`);

    if (b.expired()) break;
    // Brand stores
    const sq = `[out:json][timeout:55];area["ISO3166-1:alpha3"="${iso}"]->.a;nwr["shop"]["name"~"${STORE_REGEX}",i](area.a);out center;`;
    const sj = await overpass(sq);
    if (sj) { const pts = toPoints(sj, iso, true); stores.push(...pts); storeDone.push(iso); log(`  stores ${iso}: ${pts.length}`); }
    else log(`  ✗ stores ${iso}: all endpoints failed`);
  }

  writeFileSync(join(RAW, "hospitals.json"), JSON.stringify(hospitals));
  writeFileSync(join(RAW, "stores.json"), JSON.stringify(stores));
  const sources: Source[] = [
    {
      id: "osm-hospitals", name: "OpenStreetMap hospitals (Overpass)", url: "https://overpass-api.de/api/interpreter",
      fetchedAt: nowIso(), license: "ODbL (OpenStreetMap)",
      note: hospDone.length ? `amenity=hospital for ${hospDone.join(", ")} · may be incomplete` : "FAILED — Overpass unreachable",
      status: hospDone.length ? "ok" : "failed",
    },
    {
      id: "osm-stores", name: "OpenStreetMap brand stores (Overpass)", url: "https://overpass-api.de/api/interpreter",
      fetchedAt: nowIso(), license: "ODbL (OpenStreetMap)",
      note: storeDone.length ? `brand/name match for ${storeDone.join(", ")} · may be incomplete` : "FAILED — Overpass unreachable",
      status: storeDone.length ? "ok" : "failed",
    },
  ];
  writeManifest("fetch-osm", sources, { hospitals: hospitals.length, stores: stores.length, hospDone, storeDone });
  log(`fetch-osm done. hospitals=${hospitals.length} stores=${stores.length}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
