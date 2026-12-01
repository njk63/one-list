// optimize-geo.ts — shrink the committed geometry to meet the ≤15 MB bundle
// target (§6.0): re-simplify admin1/admin2/roads in place and quantize
// coordinates to ~100 m precision. Idempotent; safe to re-run after a fetch.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { GEO, log, clipSimplify } from "./lib/util.js";

const JOBS: { file: string; pct: string }[] = [
  { file: "admin2.geojson", pct: "5%" },
  { file: "admin1.geojson", pct: "12%" },
  { file: "roads.geojson", pct: "20%" },
];

async function main() {
  log("optimize-geo: re-simplify + quantize committed geometry");
  for (const j of JOBS) {
    const p = join(GEO, j.file);
    if (!existsSync(p)) { log(`  (skip ${j.file} — not present)`); continue; }
    // No re-clip: these files are already clipped to the region.
    await clipSimplify(p, p, { percentage: j.pct, precision: 0.001, clip: false });
    log(`  shrank ${j.file} @ ${j.pct}`);
  }
  log("optimize-geo done.");
}
main().catch((e) => { console.error(e); process.exit(1); });
