// Shared helpers for the build-time fetch scripts (§6.0, §12.6).
// Everything here is build-time only; the running app never imports it.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Source } from "@one-list/shared";

const here = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(here, "..", "..");
export const RAW = join(ROOT, "data", "raw");
export const GEO = join(ROOT, "data", "geo");
export const MANIFEST = join(RAW, "manifest");
export const DB_PATH = join(ROOT, "data", "onelist.db");

// Regional coverage bbox: all of Mexico, Central America, the Antilles, Bahamas (§6.0).
export const BBOX: [number, number, number, number] = [-118.5, 7.0, -59.0, 33.0];

// Countries in scope (ISO-3166 alpha-3). MAIN = pact-layer countries we drill into;
// LESSER_ANTILLES = independent states grouped in summaries (§6.0).
export const MAIN = [
  "MEX", "GTM", "BLZ", "SLV", "HND", "NIC", "CRI", "PAN",
  "CUB", "JAM", "HTI", "DOM", "BHS",
] as const;
export const LESSER_ANTILLES = [
  "ATG", "BRB", "DMA", "GRD", "KNA", "LCA", "VCT", "TTO",
] as const;
export const ALL_COUNTRIES = [...MAIN, ...LESSER_ANTILLES];

export function ensureDirs(): void {
  for (const d of [RAW, GEO, MANIFEST]) mkdirSync(d, { recursive: true });
}

export function nowIso(): string {
  // Date.now()/new Date() are unavailable in some harness contexts but fine in a
  // plain `tsx` build run; guard anyway so a failure here never aborts a fetch.
  try {
    return new Date().toISOString();
  } catch {
    return "build-time";
  }
}

export function log(msg: string): void {
  process.stdout.write(`  ${msg}\n`);
}

export function inBbox(lon: number, lat: number): boolean {
  return lon >= BBOX[0] && lon <= BBOX[2] && lat >= BBOX[1] && lat <= BBOX[3];
}

// ── timeboxed fetch ─────────────────────────────────────────────────────────
export async function fetchWithTimeout(
  url: string,
  timeoutMs: number,
  init: RequestInit = {},
): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: ctrl.signal,
      headers: {
        "User-Agent": "one-list-bgaf4041/1.0 (njk63@georgetown.edu)",
        ...(init.headers || {}),
      },
    });
  } finally {
    clearTimeout(t);
  }
}

export async function fetchText(url: string, timeoutMs = 60_000): Promise<string> {
  const r = await fetchWithTimeout(url, timeoutMs);
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  return r.text();
}

export async function fetchJson<T = unknown>(url: string, timeoutMs = 60_000, init?: RequestInit): Promise<T> {
  const r = await fetchWithTimeout(url, timeoutMs, init);
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  return r.json() as Promise<T>;
}

export async function fetchBuffer(url: string, timeoutMs = 120_000): Promise<Buffer> {
  const r = await fetchWithTimeout(url, timeoutMs);
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  return Buffer.from(await r.arrayBuffer());
}

// Wall-clock budget helper for per-item loops (§6.0 "timebox the rest").
export function budget(ms: number) {
  const start = Date.now();
  return {
    elapsed: () => Date.now() - start,
    expired: () => Date.now() - start > ms,
    left: () => Math.max(0, ms - (Date.now() - start)),
  };
}

// ── disk helpers ────────────────────────────────────────────────────────────
export function writeJson(path: string, obj: unknown): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(obj));
}
export function writeJsonPretty(path: string, obj: unknown): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(obj, null, 2));
}
export function readJson<T = unknown>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}
export function exists(path: string): boolean {
  return existsSync(path);
}

// ── manifest (how fetch scripts hand data + sources to build-baseline) ───────
export interface Manifest {
  script: string;
  runAt: string;
  sources: Source[];
  outputs: Record<string, unknown>; // file paths / inline data, script-specific
}
export function writeManifest(script: string, sources: Source[], outputs: Record<string, unknown>): void {
  ensureDirs();
  const m: Manifest = { script, runAt: nowIso(), sources, outputs };
  writeJsonPretty(join(MANIFEST, `${script}.json`), m);
  log(`manifest → data/raw/manifest/${script}.json (${sources.length} source(s))`);
}
export function readManifest(script: string): Manifest | null {
  const p = join(MANIFEST, `${script}.json`);
  return existsSync(p) ? readJson<Manifest>(p) : null;
}

// ── mapshaper: clip to bbox + simplify (§12.6) ──────────────────────────────
export async function clipSimplify(
  inputPath: string,
  outputPath: string,
  opts: { percentage?: string; fields?: string[]; bbox?: [number, number, number, number]; precision?: number; clip?: boolean } = {},
): Promise<void> {
  const mapshaper = (await import("mapshaper")).default as unknown as {
    runCommands: (cmd: string, cb: (err: Error | null) => void) => void;
  };
  const bbox = opts.bbox ?? BBOX;
  const pct = opts.percentage ?? "15%";
  const precision = opts.precision ?? 0.001; // ~100 m; keeps the bundle small (§6.0 ≤15 MB)
  const filterFields = opts.fields ? ` -filter-fields ${opts.fields.join(",")}` : "";
  const clip = opts.clip === false ? "" : ` -clip bbox=${bbox.join(",")}`;
  const cmd =
    `-i "${inputPath}"` +
    clip +
    ` -simplify ${pct} keep-shapes` +
    filterFields +
    ` -o force "${outputPath}" format=geojson precision=${precision}`;
  await new Promise<void>((resolve, reject) => {
    mapshaper.runCommands(cmd, (err) => (err ? reject(err) : resolve()));
  });
}
