// fetch-hurdat.ts — NHC HURDAT2 Atlantic + Northeast Pacific best-track files.
// Keeps only the named historical storms the spec layers on the map (§6.0):
// Otis 2023 (EP), Melissa 2025 (AL), Julia 2022 (AL), Eta 2020 (AL), Iota 2020 (AL).
// The exact filenames rotate, so we discover the latest from the directory listing.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { RAW, GEO, log, nowIso, fetchText, writeManifest } from "./lib/util.js";
import type { Source } from "@one-list/shared";

const DIR = "https://www.nhc.noaa.gov/data/hurdat/";
const TARGETS = [
  { name: "OTIS", year: 2023, basin: "EP" },
  { name: "MELISSA", year: 2025, basin: "AL" },
  { name: "JULIA", year: 2022, basin: "AL" },
  { name: "ETA", year: 2020, basin: "AL" },
  { name: "IOTA", year: 2020, basin: "AL" },
];

interface TrackPoint { iso: string; lat: number; lon: number; kt: number | null; status: string }
interface Track { id: string; name: string; year: number; basin: string; points: TrackPoint[] }

function parseLatLon(s: string): number {
  const v = parseFloat(s);
  const h = s.trim().slice(-1);
  return h === "S" || h === "W" ? -v : v;
}

// Parse a HURDAT2 file into tracks for the requested (name, year) targets.
function parseHurdat(text: string, basin: string): Track[] {
  const lines = text.split(/\r?\n/);
  const out: Track[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const parts = line.split(",").map((p) => p.trim());
    // Header: ALnnYYYY, NAME, nEntries
    if (/^(AL|EP|CP)\d{6}$/.test(parts[0])) {
      const id = parts[0];
      const name = parts[1];
      const year = parseInt(id.slice(-4), 10);
      const n = parseInt(parts[2], 10) || 0;
      const want = TARGETS.some((t) => t.basin === basin && t.name === name && t.year === year);
      if (want) {
        const points: TrackPoint[] = [];
        for (let k = 1; k <= n && i + k < lines.length; k++) {
          const d = lines[i + k].split(",").map((p) => p.trim());
          if (d.length < 7) continue;
          const iso = `${d[0].slice(0, 4)}-${d[0].slice(4, 6)}-${d[0].slice(6, 8)}T${d[1].slice(0, 2)}:${d[1].slice(2, 4)}:00Z`;
          const kt = parseInt(d[6], 10);
          points.push({ iso, lat: parseLatLon(d[4]), lon: parseLatLon(d[5]), kt: kt >= 0 ? kt : null, status: d[3] });
        }
        out.push({ id, name, year, basin, points });
        log(`  matched ${basin} ${name} ${year}: ${points.length} track points`);
      }
      i += n + 1;
    } else {
      i += 1;
    }
  }
  return out;
}

// Pick the newest file matching a prefix from the HTML directory listing.
function pickLatest(html: string, re: RegExp): string | null {
  const names = [...html.matchAll(re)].map((m) => m[0]);
  if (!names.length) return null;
  return names.sort().at(-1)!; // lexical sort works: end-year then date suffix ascending
}

function toGeoJson(tracks: Track[]) {
  return {
    type: "FeatureCollection",
    features: tracks.map((t) => ({
      type: "Feature",
      properties: { id: t.id, name: t.name, year: t.year, basin: t.basin, points: t.points.length },
      geometry: { type: "LineString", coordinates: t.points.map((p) => [p.lon, p.lat]) },
    })),
  };
}

async function main() {
  log("fetch-hurdat: NHC HURDAT2 historical tracks");
  mkdirSync(RAW, { recursive: true });
  const sources: Source[] = [];
  let tracks: Track[] = [];
  try {
    const html = await fetchText(DIR, 30_000);
    const atl = pickLatest(html, /hurdat2-1851-\d{4}-\d+\.txt/g);
    const nep = pickLatest(html, /hurdat2-nepac-1949-\d{4}-\d+\.txt/g);
    log(`  latest Atlantic: ${atl}; latest NE Pacific: ${nep}`);
    if (atl) {
      const text = await fetchText(DIR + atl, 60_000);
      writeFileSync(join(RAW, atl), text);
      tracks.push(...parseHurdat(text, "AL"));
    }
    if (nep) {
      const text = await fetchText(DIR + nep, 60_000);
      writeFileSync(join(RAW, nep), text);
      tracks.push(...parseHurdat(text, "EP"));
    }
    const found = tracks.map((t) => `${t.name} ${t.year}`);
    const missing = TARGETS.map((t) => `${t.name} ${t.year}`).filter((x) => !found.includes(x));
    writeFileSync(join(RAW, "tracks.json"), JSON.stringify(tracks));
    writeFileSync(join(GEO, "tracks.geojson"), JSON.stringify(toGeoJson(tracks)));
    log(`  found ${found.length}/${TARGETS.length}: ${found.join(", ") || "none"}`);
    if (missing.length) log(`  not in current HURDAT2 (fall back / n/a): ${missing.join(", ")}`);
    sources.push({
      id: "nhc-hurdat2", name: "NHC HURDAT2 best-track (Atlantic + NE Pacific)",
      url: DIR, fetchedAt: nowIso(), license: "Public domain (NOAA)",
      note: `Named tracks: ${found.join(", ")}${missing.length ? ` · missing: ${missing.join(", ")}` : ""}`,
      status: found.length ? "ok" : "failed",
    });
    writeManifest("fetch-hurdat", sources, { tracks: found, missing, count: tracks.length });
  } catch (e) {
    log(`  ✗ ${(e as Error).message}`);
    sources.push({ id: "nhc-hurdat2", name: "NHC HURDAT2 best-track", url: DIR, fetchedAt: nowIso(), license: "Public domain (NOAA)", note: `FAILED: ${(e as Error).message}`, status: "failed" });
    writeManifest("fetch-hurdat", sources, { tracks: [], error: (e as Error).message });
  }
  log("fetch-hurdat done.");
}
main().catch((e) => { console.error(e); process.exit(1); });
