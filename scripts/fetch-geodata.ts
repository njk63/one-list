// fetch-geodata.ts — Natural Earth (admin0/1, places, roads, airports, ports)
// + geoBoundaries ADM2. Clips to the regional bbox, simplifies, and writes
// processed GeoJSON to data/geo/ plus geometry-free sidecar tables so
// build-baseline never has to parse big geometry. Every layer records a source
// row with status ok|failed. Any failure is logged and skipped (§6.0, §12.6).
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import {
  RAW, GEO, MAIN, BBOX, log, nowIso, fetchBuffer, fetchJson, inBbox,
  clipSimplify, writeManifest, readJson, budget,
} from "./lib/util.js";
import type { Source } from "@one-list/shared";

const NE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson";
const sources: Source[] = [];
const outputs: Record<string, unknown> = {};
const neDir = join(RAW, "ne");
mkdirSync(neDir, { recursive: true });
mkdirSync(GEO, { recursive: true });

function src(partial: Omit<Source, "fetchedAt">): Source {
  const s = { ...partial, fetchedAt: nowIso() };
  sources.push(s);
  return s;
}

type FeatureCollection = { type: "FeatureCollection"; features: any[] };

// Download a Natural Earth file once, cache raw, return parsed JSON.
async function getNE(file: string): Promise<FeatureCollection> {
  const raw = join(neDir, file);
  const buf = await fetchBuffer(`${NE}/${file}`, 180_000);
  writeFileSync(raw, buf);
  return JSON.parse(buf.toString("utf8"));
}

// Filter a point FeatureCollection to the bbox, keeping chosen props, and write compact.
function writePoints(
  fc: FeatureCollection, outFile: string, keep: (p: any) => Record<string, unknown>,
): number {
  const feats = fc.features.filter((f) => {
    const g = f.geometry;
    if (!g || g.type !== "Point") return false;
    const [lon, lat] = g.coordinates;
    return inBbox(lon, lat);
  }).map((f) => ({ type: "Feature", properties: keep(f.properties), geometry: f.geometry }));
  writeFileSync(join(GEO, outFile), JSON.stringify({ type: "FeatureCollection", features: feats }));
  return feats.length;
}

// ── Natural Earth polygons/lines: admin0, admin1, roads ─────────────────────
async function doPolys() {
  const jobs: { file: string; out: string; pct: string; label: string; sid: string }[] = [
    { file: "ne_10m_admin_0_countries.geojson", out: "admin0.geojson", pct: "12%", label: "Country boundaries", sid: "ne-admin0" },
    { file: "ne_10m_admin_1_states_provinces.geojson", out: "admin1.geojson", pct: "12%", label: "Admin-1 boundaries", sid: "ne-admin1" },
    { file: "ne_10m_roads.geojson", out: "roads.geojson", pct: "20%", label: "Major roads", sid: "ne-roads" },
  ];
  for (const j of jobs) {
    try {
      log(`NE ${j.file} …`);
      await getNE(j.file);
      await clipSimplify(join(neDir, j.file), join(GEO, j.out), { percentage: j.pct });
      const fc = readJson<FeatureCollection>(join(GEO, j.out));
      outputs[j.out] = fc.features.length;
      log(`  → data/geo/${j.out} (${fc.features.length} features)`);
      src({ id: j.sid, name: `Natural Earth 10m — ${j.label}`, url: `${NE}/${j.file}`, license: "Public domain", note: "Clipped to region, simplified", status: "ok" });
    } catch (e) {
      log(`  ✗ ${j.file}: ${(e as Error).message}`);
      src({ id: j.sid, name: `Natural Earth 10m — ${j.label}`, url: `${NE}/${j.file}`, license: "Public domain", note: `FAILED: ${(e as Error).message}`, status: "failed" });
    }
  }
}

// ── Natural Earth points: populated places, airports, ports ─────────────────
async function doPoints() {
  const jobs = [
    {
      file: "ne_10m_populated_places.geojson", out: "places.geojson", sid: "ne-places",
      label: "Populated places", keep: (p: any) => ({ name: p.NAME, adm0: p.ADM0_A3, pop: p.POP_MAX ?? p.POP_MIN ?? null, cls: p.FEATURECLA }),
    },
    {
      file: "ne_10m_airports.geojson", out: "airports.geojson", sid: "ne-airports",
      label: "Airports", keep: (p: any) => ({ name: p.name, iata: p.iata_code ?? null, type: p.type ?? null }),
    },
    {
      file: "ne_10m_ports.geojson", out: "ports.geojson", sid: "ne-ports",
      label: "Ports", keep: (p: any) => ({ name: p.name ?? p.NAME ?? null }),
    },
  ];
  for (const j of jobs) {
    try {
      log(`NE ${j.file} …`);
      const fc = await getNE(j.file);
      const n = writePoints(fc, j.out, j.keep);
      outputs[j.out] = n;
      log(`  → data/geo/${j.out} (${n} points)`);
      src({ id: j.sid, name: `Natural Earth 10m — ${j.label}`, url: `${NE}/${j.file}`, license: "Public domain", note: "Filtered to region bbox", status: "ok" });
    } catch (e) {
      log(`  ✗ ${j.file}: ${(e as Error).message}`);
      src({ id: j.sid, name: `Natural Earth 10m — ${j.label}`, url: `${NE}/${j.file}`, license: "Public domain", note: `FAILED: ${(e as Error).message}`, status: "failed" });
    }
  }
}

// ── admin-1 sidecar (properties only, for admin_areas rows) ─────────────────
function admin1Sidecar() {
  try {
    const fc = readJson<FeatureCollection>(join(GEO, "admin1.geojson"));
    const rows = fc.features
      .map((f) => f.properties)
      .filter((p) => MAIN.includes(p.adm0_a3) || MAIN.includes(p.ADM0_A3))
      .map((p) => ({
        id: p.iso_3166_2 || `${p.adm0_a3}-${(p.name || p.NAME || "").slice(0, 8)}`,
        countryCode: iso2to3(p.adm0_a3 || p.ADM0_A3),
        level: 1 as const,
        name: p.name || p.NAME || "(unnamed)",
        parentId: null,
      }));
    writeFileSync(join(RAW, "admin1-areas.json"), JSON.stringify(rows));
    outputs["admin1-areas"] = rows.length;
    log(`  admin-1 sidecar: ${rows.length} areas in scope`);
  } catch (e) {
    log(`  ✗ admin-1 sidecar: ${(e as Error).message}`);
  }
}
// NE admin1 already uses ADM0_A3 (3-letter); keep as-is.
function iso2to3(c: string): string { return c; }

// ── geoBoundaries ADM2 (municipalities) — timeboxed across countries ────────
async function doAdmin2() {
  const b = budget(15 * 60_000); // 15 min total for ADM2 (§6.0 ≤15 MB bundle target)
  const merged: any[] = [];
  const areaRows: any[] = [];
  const done: string[] = [];
  for (const iso of MAIN) {
    if (b.expired()) { log(`  ADM2 timebox hit — stopping after ${done.length} countries`); break; }
    try {
      const meta = await fetchJson<any>(`https://www.geoboundaries.org/api/current/gbOpen/${iso}/ADM2/`, 30_000);
      const url = meta.gjDownloadURL || meta.simplifiedGeometryGeoJSON || meta.staticDownloadLink;
      if (!url) throw new Error("no download URL in geoBoundaries metadata");
      const rawPath = join(RAW, "gb", `${iso}-adm2.geojson`);
      mkdirSync(join(RAW, "gb"), { recursive: true });
      writeFileSync(rawPath, await fetchBuffer(url, 120_000));
      const outPath = join(RAW, "gb", `${iso}-adm2.simpl.geojson`);
      await clipSimplify(rawPath, outPath, { percentage: "8%", fields: ["shapeName", "shapeID"] });
      const fc = readJson<FeatureCollection>(outPath);
      for (const f of fc.features) {
        const id = `${iso}-${f.properties.shapeID || f.properties.shapeName}`;
        f.properties = { _id: id, country: iso, name: f.properties.shapeName, level: 2 };
        merged.push(f);
        areaRows.push({ id, countryCode: iso, level: 2, name: f.properties.name, parentId: null });
      }
      done.push(iso);
      log(`  ADM2 ${iso}: ${fc.features.length} municipalities (${Math.round(b.elapsed() / 1000)}s elapsed)`);
    } catch (e) {
      log(`  ✗ ADM2 ${iso}: ${(e as Error).message}`);
    }
  }
  if (merged.length) {
    writeFileSync(join(GEO, "admin2.geojson"), JSON.stringify({ type: "FeatureCollection", features: merged }));
    writeFileSync(join(RAW, "admin2-areas.json"), JSON.stringify(areaRows));
    outputs["admin2.geojson"] = merged.length;
    log(`  → data/geo/admin2.geojson (${merged.length} municipalities, ${done.length}/${MAIN.length} countries)`);
  }
  src({
    id: "geoboundaries-adm2",
    name: "geoBoundaries gbOpen ADM2 (municipalities)",
    url: "https://www.geoboundaries.org/api/current/gbOpen/{ISO}/ADM2/",
    license: "CC BY 4.0 (gbOpen)",
    note: done.length ? `ADM2 for ${done.join(", ")}` : "FAILED — no ADM2 fetched",
    status: done.length ? "ok" : "failed",
  });
}

async function main() {
  log("fetch-geodata: Natural Earth + geoBoundaries");
  await doPolys();
  admin1Sidecar();
  await doPoints();
  await doAdmin2();
  writeManifest("fetch-geodata", sources, outputs);
  log("fetch-geodata done.");
}
main().catch((e) => { console.error(e); process.exit(1); });
