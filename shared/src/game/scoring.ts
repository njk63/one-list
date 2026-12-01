// The four workshop metrics (§8.6) and the Today-(no pact) baseline (§8.7).
import type { GameState } from "./engine.js";
import type { Scenario } from "../scenario.js";

export interface Scores {
  shelterNeedsMetBeforeLandfall: number; // 0..1
  perCommodity: Record<string, { need: number; met: number; pct: number }>;
  duplicateDeliveries: number;
  trucksStranded: number;
  pledgesKept: number; // 0..1
  pledgesRecalledUnits: number; // §8.6(4): units pulled under the capacity clause (labeled separately)
  firstShelterDeliveryH: number | null; // hours after landfall
}

export function score(st: GameState): Scores {
  const commodities = ["WAT", "FOD", "HYG", "NFI", "GEN"];
  const per: Record<string, { need: number; met: number; pct: number }> = {};
  let totalNeed = 0, totalMet = 0;
  for (const c of commodities) per[c] = { need: 0, met: 0, pct: 0 };
  for (const n of st.needs) {
    for (const c of commodities) {
      const need = n.byCommodity[c] ?? 0;
      if (need <= 0) continue;
      const met = Math.min(need, st.deliveredByH0[n.shelterId]?.[c] ?? 0);
      per[c].need += need; per[c].met += met;
      totalNeed += need; totalMet += met;
    }
  }
  for (const c of commodities) per[c].pct = per[c].need ? per[c].met / per[c].need : 1;

  // pledges kept = released units / total pledged units (TRUCK standby excluded).
  // Units recalled under the capacity clause count as not kept (§8.6 item 4) and
  // are reported separately.
  let keptUnits = 0, totalUnits = 0, recalledUnits = 0;
  for (const p of st.scn.pledges) {
    if (p.commodity === "TRUCK") continue;
    totalUnits += p.qty;
    const cut = st.recalledPledgeQty[p.id] ?? 0;
    recalledUnits += cut;
    if (st.pledges[p.id]?.status === "released") keptUnits += Math.max(0, p.qty - cut);
  }

  // first shelter delivery, hours after landfall
  let firstH: number | null = null;
  for (const sh of st.shipments) {
    if (sh.toKind === "shelter" && sh.status === "arrived") {
      const h = sh.etaT - st.landfallGameT;
      if (firstH == null || h < firstH) firstH = h;
    }
  }

  return {
    shelterNeedsMetBeforeLandfall: totalNeed ? totalMet / totalNeed : 0,
    perCommodity: per,
    duplicateDeliveries: st.duplicateCount,
    trucksStranded: st.strandedTrucks,
    pledgesKept: totalUnits ? keptUnits / totalUnits : 0,
    pledgesRecalledUnits: recalledUnits,
    firstShelterDeliveryH: firstH,
  };
}

// §8.7 Today (no pact): deterministic current-practice replay. No pledges, no
// named receivers; no goods move before landfall; a single military collection
// center opens at H+24; deliveries flow from H+36. Result: 0% before landfall.
export function todayBaseline(_scn: Scenario): Scores {
  return {
    shelterNeedsMetBeforeLandfall: 0,
    perCommodity: { WAT: z(), FOD: z(), HYG: z(), NFI: z(), GEN: z() },
    duplicateDeliveries: 0,
    trucksStranded: 0,
    pledgesKept: 0,
    pledgesRecalledUnits: 0,
    firstShelterDeliveryH: 36, // first shelter delivery ≥ H+36
  };
}
const z = () => ({ need: 0, met: 0, pct: 0 });
