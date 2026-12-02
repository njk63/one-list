// Policy bots (§8.8). The simple bot follows standing pledges (auto-fired by the
// engine), approves the needs draft, issues waivers at Yellow, and runs last-mile
// from receivers to shelters. The pact-ideal bot adds: early Yellow release at
// Green, secure warehouses at Orange, accept negotiation, and modest extra
// releases from DCs — it produces the reference numbers for the pitch.
import type { GameState, GameAction } from "./engine.js";
import { applyAction, COLOR_RANK } from "./engine.js";
import { haversineKm, zoneOf } from "./geo.js";

export type BotMode = "policy" | "pact-ideal";
const SHELTER_C = ["GEN", "WAT", "NFI", "FOD", "HYG"]; // GEN/NFI first: fewer pallets, high value

// Bots only play UNCLAIMED entities (MERGE-PLAN "bots for unclaimed entities"): a
// seat a person has taken is left entirely to them. claimedSeats is empty in the
// headless reference run, so this is a no-op there.
function botAct(st: GameState, action: GameAction) {
  if (st.claimedSeats.has(action.actor)) return { ok: false, reason: "seat claimed by a player" };
  return applyAction(st, action);
}

// R20: never send a truck into the impact zone when it can't arrive before H-6
// (it would strand at landfall); hold the goods at staging instead. Destinations
// outside the TS-force zone are always fine.
function safeToDispatch(st: GameState, fromId: string, toId: string): boolean {
  const from = st.siteById.get(fromId), to = st.siteById.get(toId);
  if (!from || !to) return true;
  if (!zoneOf(st.scn, to.lat, to.lon).inZone) return true;
  const r = st.graph.route(from.node, to.node);
  if (!r) return false; // no open route → it would strand
  return st.t + 1 + r.hours <= st.landfallGameT - 6;
}

// R13: once the engine rejects a bot dispatch, don't re-attempt the same move
// every tick. Memo is per game state (resets on reset/new game), keyed by
// actor + color + destination + commodity, so a new color retries afresh.
const botSkip = new WeakMap<GameState, Set<string>>();
function botDispatch(st: GameState, action: GameAction) {
  if (st.claimedSeats.has(action.actor)) return; // player-owned seat (bots skip)
  if (!safeToDispatch(st, action.payload.fromSiteId, action.payload.toSiteId)) return; // hold at staging (R20)
  const memo = botSkip.get(st) ?? (() => { const s = new Set<string>(); botSkip.set(st, s); return s; })();
  const key = `${action.actor}|${st.color}|${action.payload.toSiteId}|${action.payload.commodity}`;
  if (memo.has(key)) return;
  const r = applyAction(st, action);
  if (!r.ok) memo.add(key);
}

function remainingNeed(st: GameState, shelterId: string, c: string): number {
  const need = st.needs.find((n) => n.shelterId === shelterId)?.byCommodity[c] ?? 0;
  if (need <= 0) return 0;
  const have = st.deliveredTotal[shelterId]?.[c] ?? 0;
  const inbound = st.shipments.filter((s) => s.toSiteId === shelterId && s.commodity === c && s.status === "in_transit").reduce((a, s) => a + s.qty, 0);
  return Math.max(0, need - have - inbound);
}

// Distribute receiver-warehouse stock to the nearest shelters that still need it.
function lastMile(st: GameState) {
  const shelters = st.scn.sites.filter((s) => s.kind === "shelter");
  const receivers = st.scn.sites.filter((s) => s.actor === "NGO" && ["warehouse", "collection", "staging"].includes(s.kind));
  for (const w of receivers) {
    const bag = st.stock[w.id]; if (!bag) continue;
    for (const c of SHELTER_C) {
      const targets = shelters.map((s) => ({ s, d: haversineKm(w.lat, w.lon, s.lat, s.lon) })).sort((a, b) => a.d - b.d);
      for (const t of targets) {
        const avail = bag[c] ?? 0; if (avail <= 0) break;
        const need = remainingNeed(st, t.s.id, c); if (need <= 0) continue;
        const qty = Math.min(avail, need);
        botDispatch(st, { type: "DISPATCH", actor: w.role ?? "N1", payload: { fromSiteId: w.id, toSiteId: t.s.id, commodity: c, qty } });
      }
    }
  }
}

export function botTick(st: GameState, mode: BotMode) {
  if (!st.needsApproved) botAct(st, { type: "APPROVE_NEEDS", actor: "G1" });
  // waivers activate at Yellow (pre-drafted); pact-ideal issues them early at Green
  if (!st.waiversActive && (st.color === "YELLOW" || (mode === "pact-ideal" && st.color === "GREEN")))
    botAct(st, { type: "ISSUE_WAIVER", actor: "G4" });

  if (mode === "pact-ideal") {
    // release Yellow-color pledges early at Green
    if (st.color === "GREEN") for (const p of st.scn.pledges)
      if (p.releaseColor === "YELLOW" && st.pledges[p.id]?.status === "filed")
        botAct(st, { type: "RELEASE_PLEDGE", actor: p.company, payload: { pledgeId: p.id } });
    // secure in-zone warehouses at Orange (cuts landfall loss)
    if (COLOR_RANK[st.color] >= COLOR_RANK.ORANGE) for (const s of st.scn.sites)
      if (s.actor === "NGO" && s.kind === "warehouse" && !st.securedWarehouses.has(s.id))
        botAct(st, { type: "SECURE_WAREHOUSE", actor: s.role ?? "N1", payload: { siteId: s.id } });
    // accept negotiation if a routing order is live
    if (st.routingOrder && !st.routingDecision) botAct(st, { type: "ROUTING_DECISION", actor: "G1", payload: { decision: "negotiate" } });
    // modest extra: top up CRM-CHI from DCs to close the pre-landfall gap (before Orange)
    if (st.color === "GREEN" || st.color === "YELLOW") topUpFromDCs(st);
  }

  lastMile(st);
}

// Pact-ideal only: top up the inland staging warehouse from DCs to close part of
// the ~30% gap the standing pledges leave (§6.7) — targeting ~82% coverage, not a
// full fill (the war game is about the remaining gap). Self-limiting: once a
// commodity's committed total (delivered + inbound + receiver stock) reaches the
// target, no more is released, so it can't overshoot.
const TOPUP_TARGET = 0.82; // Q5: reference-run target coverage inside the 60–90% band
function committedForC(st: GameState, c: string): number {
  let total = 0;
  for (const sh of st.scn.sites) {
    if (sh.kind === "shelter") total += st.deliveredTotal[sh.id]?.[c] ?? 0;
    if (sh.actor === "NGO" && ["warehouse", "collection", "staging"].includes(sh.kind)) total += st.stock[sh.id]?.[c] ?? 0;
  }
  total += st.shipments.filter((s) => s.commodity === c && s.status === "in_transit").reduce((a, s) => a + s.qty, 0);
  return total;
}
function topUpFromDCs(st: GameState) {
  const dcs = ["KOF-MEX-DC", "WM-MEX-DC", "HD-MEX-DC"];
  const needByC: Record<string, number> = {};
  for (const n of st.needs) for (const c of SHELTER_C) needByC[c] = (needByC[c] ?? 0) + (n.byCommodity[c] ?? 0);
  for (const c of ["WAT", "FOD", "HYG", "NFI"]) {
    const target = Math.ceil((needByC[c] ?? 0) * TOPUP_TARGET);
    let gap = target - committedForC(st, c);
    for (const dc of dcs) {
      if (gap <= 0) break;
      const avail = st.stock[dc]?.[c] ?? 0; if (avail <= 0) continue;
      const qty = Math.min(avail, gap);
      botDispatch(st, { type: "DISPATCH", actor: st.siteById.get(dc)?.role ?? "P2", payload: { fromSiteId: dc, toSiteId: "CRM-CHI", commodity: c, qty } });
      gap -= qty;
    }
  }
}
