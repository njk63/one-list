// fetch-osm.ts — OpenStreetMap via Overpass: hospitals and brand stores, one
// query per country with a per-request timeout; any country that fails is
// skipped (§6.0). Overpass is best-effort — if it's all down we still record
// the source as failed and the app proceeds without these layers. Everything
// here is labeled "OpenStreetMap, may be incomplete".
//
// INCREMENTAL: merges with the existing data/raw cache and never re-queries a
// country that already has data for a layer, so repeated runs only fill gaps.
// The cache stays RAW (name/brand/shop tags unchanged); brand normalization and
// the store-vs-dc split happen at ingest in build-baseline.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { RAW, MAIN, log, nowIso, writeManifest, budget, fetchWithTimeout, readJson, exists } from "./lib/util.js";
import type { Source } from "@one-list/shared";

const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://lz4.overpass-api.de/api/interpreter",
];
const STORE_REGEX = "Home Depot|Walmart|Bodega Aurrera|Sam's Club|Paiz|Despensa Familiar|Maxi Pal[ií]|Pal[ií]|La Despensa de Don Juan";
const PER_REQ = 60_000;

// Mexico is huge: a name-regex scan of the whole country times out. Query by the
// indexed `brand` tag (the banners present in Mexico) to stay under the timeout
// (fix 6). The ingest classifier reads brand+name, so these still normalize.
function storeQuery(iso: string): string {
  if (iso === "MEX") {
    const brands = "Home Depot|Walmart|Bodega Aurrera|Mi Bodega Aurrer|Sam.?s Club";
    return `[out:json][timeout:50];area["ISO3166-1:alpha3"="MEX"]->.a;nwr["brand"~"${brands}",i](area.a);out center;`;
  }
  return `[out:json][timeout:55];area["ISO3166-1:alpha3"="${iso}"]->.a;nwr["shop"]["name"~"${STORE_REGEX}",i](area.a);out center;`;
}

interface OsmPoint { name: string; lat: number; lon: number; country: string; brand?: string; shop?: string }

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
    if (brandFrom) { p.brand = el.tags?.brand || undefined; p.shop = el.tags?.shop || undefined; }
    out.push(p);
  }
  return out;
}

async function main() {
  log("fetch-osm: Overpass hospitals + brand stores");
  mkdirSync(RAW, { recursive: true });
  // Load the existing cache; countries already present in a layer are NOT re-queried.
  const loadCache = (file: string): OsmPoint[] => exists(join(RAW, file)) ? readJson<OsmPoint[]>(join(RAW, file)) : [];
  const hospitals: OsmPoint[] = loadCache("hospitals.json");
  const stores: OsmPoint[] = loadCache("stores.json");
  const hospHave = new Set(hospitals.map((p) => p.country));
  const storeHave = new Set(stores.map((p) => p.country));
  log(`  cache: hospitals in [${[...hospHave].join(",") || "none"}], stores in [${[...storeHave].join(",") || "none"}]`);

  const hospNew: string[] = [], storeNew: string[] = [], failed: string[] = [];
  const b = budget(14 * 60_000); // overall budget

  for (const iso of MAIN) {
    if (b.expired()) { log(`  timebox hit — stopping (${Math.round(b.elapsed() / 1000)}s)`); break; }
    // Hospitals — skip if this country already has data.
    if (!hospHave.has(iso)) {
      const hq = `[out:json][timeout:55];area["ISO3166-1:alpha3"="${iso}"]->.a;nwr["amenity"="hospital"](area.a);out center;`;
      const hj = await overpass(hq);
      if (hj) { const pts = toPoints(hj, iso); hospitals.push(...pts); hospHave.add(iso); hospNew.push(iso); log(`  + hospitals ${iso}: ${pts.length}`); }
      else { failed.push(`hospitals:${iso}`); log(`  ✗ hospitals ${iso}: all endpoints failed`); }
    }
    if (b.expired()) break;
    // Brand stores — skip if this country already has data.
    if (!storeHave.has(iso)) {
      const sj = await overpass(storeQuery(iso));
      if (sj) { const pts = toPoints(sj, iso, true); stores.push(...pts); storeHave.add(iso); storeNew.push(iso); log(`  + stores ${iso}: ${pts.length}`); }
      else { failed.push(`stores:${iso}`); log(`  ✗ stores ${iso}: all endpoints failed`); }
    }
  }

  writeFileSync(join(RAW, "hospitals.json"), JSON.stringify(hospitals));
  writeFileSync(join(RAW, "stores.json"), JSON.stringify(stores));
  const hospDone = [...hospHave].sort(), storeDone = [...storeHave].sort();
  const missH = MAIN.filter((c) => !hospHave.has(c)), missS = MAIN.filter((c) => !storeHave.has(c));
  const sources: Source[] = [
    {
      id: "osm-hospitals", name: "OpenStreetMap hospitals (Overpass)", url: "https://overpass-api.de/api/interpreter",
      fetchedAt: nowIso(), license: "ODbL (OpenStreetMap)",
      note: `amenity=hospital for ${hospDone.join(", ") || "none"} · may be incomplete${missH.length ? ` · still missing: ${missH.join(", ")}` : ""}`,
      status: hospDone.length ? "ok" : "failed",
    },
    {
      id: "osm-stores", name: "OpenStreetMap brand stores (Overpass)", url: "https://overpass-api.de/api/interpreter",
      fetchedAt: nowIso(), license: "ODbL (OpenStreetMap)",
      note: `brand/name match for ${storeDone.join(", ") || "none"} · may be incomplete${missS.length ? ` · still missing: ${missS.join(", ")}` : ""}`,
      status: storeDone.length ? "ok" : "failed",
    },
  ];
  writeManifest("fetch-osm", sources, { hospitals: hospitals.length, stores: stores.length, hospDone, storeDone, hospNew, storeNew, failed, stillMissingHospitals: missH, stillMissingStores: missS });
  log(`fetch-osm done. hospitals=${hospitals.length} (${hospDone.length} countries) stores=${stores.length} (${storeDone.length} countries)`);
  if (missH.length || missS.length) log(`  still missing — hospitals: [${missH.join(",")}] stores: [${missS.join(",")}]`);
}
main().catch((e) => { console.error(e); process.exit(1); });
