// reference-run.ts (§12.6) — runs the pact-ideal bots + today baseline and writes
// data/reference-run.json for /pitch. Deterministic, no network.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, log, nowIso } from "./lib/util.js";
import { loadScenario, runHeadlessGame, todayBaseline } from "@one-list/shared";

function main() {
  const scn = loadScenario(JSON.parse(readFileSync(join(ROOT, "data", "scenario-delta26.json"), "utf8")));
  const pact = runHeadlessGame(scn, "pact-ideal");
  const policy = runHeadlessGame(scn, "policy");
  const today = todayBaseline(scn);
  const out = {
    generatedAt: nowIso(),
    scenario: scn.meta.name,
    note: "Deterministic reference run (pact-ideal bots) vs. Today (no pact) baseline. Illustrative.",
    headline: {
      shelterNeedsMetBeforeLandfall: { pact: pact.scores.shelterNeedsMetBeforeLandfall, today: today.shelterNeedsMetBeforeLandfall },
      trucksStranded: { pact: pact.scores.trucksStranded, today: today.trucksStranded },
      duplicateDeliveries: { pact: pact.scores.duplicateDeliveries, today: today.duplicateDeliveries },
      pledgesKept: { pact: pact.scores.pledgesKept, today: today.pledgesKept },
      firstShelterDeliveryH: { pact: pact.scores.firstShelterDeliveryH, today: today.firstShelterDeliveryH },
    },
    pact: pact.scores, policy: policy.scores, today,
  };
  writeFileSync(join(ROOT, "data", "reference-run.json"), JSON.stringify(out, null, 2));
  log(`reference-run → data/reference-run.json`);
  log(`  pact before-landfall ${(pact.scores.shelterNeedsMetBeforeLandfall * 100).toFixed(0)}% · today ${(today.shelterNeedsMetBeforeLandfall * 100).toFixed(0)}% · stranded ${pact.scores.trucksStranded} · pledges ${(pact.scores.pledgesKept * 100).toFixed(0)}%`);
}
main();
