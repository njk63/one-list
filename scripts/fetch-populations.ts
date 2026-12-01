// fetch-populations.ts — admin-2 population for Mexico from DataMéxico (INEGI
// Census 2020). Timebox 30 min; on failure, leave values null so build-baseline
// renders "n/a" and falls back to Natural Earth country POP_EST / populated
// places (§6.0). Never invents a real-looking number.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { RAW, log, nowIso, writeManifest, budget, fetchJson } from "./lib/util.js";
import type { Source } from "@one-list/shared";

// DataMéxico tesseract data API. Field/cube names vary across their releases, so
// we try a couple of shapes and accept whichever returns numeric municipal pops.
const CANDIDATES = [
  "https://api.datamexico.org/tesseract/data.jsonrecords?cube=inegi_population&drilldowns=Municipality&measures=Population&Year=2020",
  "https://api.datamexico.org/tesseract/data.jsonrecords?cube=population&drilldowns=Municipality&measures=Population&Year=2020",
];

interface PopRow { code: string; name: string; population: number }

function extract(json: any): PopRow[] {
  const data = json?.data ?? json?.records ?? [];
  const rows: PopRow[] = [];
  for (const r of data) {
    const name = r["Municipality"] ?? r["municipality"];
    const code = String(r["Municipality ID"] ?? r["municipality_id"] ?? name ?? "");
    const pop = Number(r["Population"] ?? r["population"]);
    if (name && Number.isFinite(pop) && pop > 0) rows.push({ code, name, population: pop });
  }
  return rows;
}

async function main() {
  log("fetch-populations: DataMéxico / INEGI municipal population");
  mkdirSync(RAW, { recursive: true });
  const b = budget(30 * 60_000);
  let rows: PopRow[] = [];
  let usedUrl: string | null = null;
  for (const url of CANDIDATES) {
    if (b.expired()) break;
    try {
      const json = await fetchJson<any>(url, 60_000);
      const r = extract(json);
      if (r.length > 100) { rows = r; usedUrl = url; break; } // sanity: Mexico has ~2470 municipios
      log(`  ${url} → only ${r.length} usable rows, trying next`);
    } catch (e) {
      log(`  ✗ ${url}: ${(e as Error).message}`);
    }
  }
  writeFileSync(join(RAW, "mx-populations.json"), JSON.stringify(rows));
  const ok = rows.length > 100;
  const sources: Source[] = [{
    id: "datamexico-pop",
    name: "DataMéxico / INEGI municipal population (Census 2020)",
    url: usedUrl ?? CANDIDATES[0], fetchedAt: nowIso(), license: "INEGI open data",
    note: ok ? `${rows.length} Mexican municipios` : "FALLBACK — DataMéxico unavailable; admin-2 population left n/a, country totals from Natural Earth",
    status: ok ? "ok" : "fallback",
  }];
  writeManifest("fetch-populations", sources, { mexicoMunicipios: rows.length, usedUrl });
  log(`fetch-populations done. mexico municipios=${rows.length}${ok ? "" : " (fallback)"}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
