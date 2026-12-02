// Delta-26 action engine (§8). Deterministic: a fixed event queue + seeded RNG,
// no Date.now / Math.random, so the same actions → identical state and scores
// (acceptance test 3). Drives colors, standing-pledge firing, shipments, injects,
// landfall losses, and the §8.1 hard-rule checks (test 6).
import type { Scenario, ScColor, ScCommodity } from "../scenario.js";
import { RoadGraph, type RoadStatus } from "./routing.js";
import { zoneOf } from "./geo.js";
import { computeNeeds, type ShelterNeed } from "./needs.js";
import { mulberry32, hashStr } from "./rng.js";

export const COLOR_RANK: Record<ScColor, number> = { BLUE: 0, GREEN: 1, YELLOW: 2, ORANGE: 3, RED: 4, AFTER: 5 };

export type ShipmentStatus = "loading" | "in_transit" | "arrived" | "stranded" | "held" | "cancelled";
export interface Shipment {
  id: string; ownerRole: string; actor: string; commodity: ScCommodity; qty: number;
  fromSiteId: string; toSiteId: string; departT: number; etaT: number; status: ShipmentStatus;
  pledgeId?: string; offerId?: string; toKind: string; duplicate?: boolean;
  arriveT?: number; receivedQty?: number; receiverVerdict?: "accepted" | "rejected";
  blockedRoad?: boolean;    // §8.2: created with no open route (stopped by a blocked road)
  countedAtH0?: boolean;    // §8.6(3): already tallied into the stranded count at landfall
  heldAt?: { lat: number; lon: number }; // §8.3/R23: where a Red-rule truck stopped in place
}

// ── §8.5a coordination records ───────────────────────────────────────────────
export type IssueType = "shortfall" | "blocked_road" | "uncovered_need" | "duplicate" | "discrepancy" | "capacity_recall" | "overdue";
export interface Issue {
  id: string; type: IssueType; severity: "low" | "med" | "high"; owners: string[];
  text: string; t: number; status: "open" | "resolved"; site?: string; shipmentId?: string; pledgeId?: string;
}
export interface Offer { id: string; company: string; commodity: ScCommodity; qty: number; fromSiteId: string; t: number; status: "open" | "allocated"; toSiteId?: string }
export interface Bulletin { id: string; t: number; kind: string; text: string }
export interface CommitResponse { response: "meet" | "exceed" | "partial" | "cannot"; qty?: number; reason?: string; t: number }
// §8.1/R17 capacity clause: the recall reaches only Home Depot's undispatched
// pledged generators and tarps. Home Depot picks which units to cancel before the
// deadline; otherwise the engine applies the cut proportionally ("auto-adopted").
export interface RecallDecision {
  role: string; fraction: number; commodities: ScCommodity[]; eligiblePledges: string[];
  targetUnits: number; deadlineT: number; resolved: boolean; autoAdopted: boolean;
}
export const RECALL_COMMODITIES: ScCommodity[] = ["GEN", "NFI"]; // generators, tarps (§8.1)
export const CAPACITY_RECALL_WINDOW_H = 6; // deadline to choose before auto-adopt

// ── Requests (MERGE-PLAN engine addition 1) ──────────────────────────────────
// A typed ask from one entity to another, each with a deadline and a default that
// applies if nobody answers (labeled "auto-adopted"). Shown in "Needs your action",
// Requests & Bulletins, and the EOC board's "Requests pending".
export type RequestType =
  | "waiver" | "crew_pass" | "early_color" | "funds" | "space" | "escort" | "reallocation" | "price_notice";
export interface Request {
  id: string; type: RequestType; from: string; to: string;
  text: string; defaultIfUnanswered: string;
  t: number; deadlineT: number;
  status: "open" | "granted" | "denied" | "auto_adopted";
  note?: string; answeredBy?: string; answeredT?: number;
}
export const REQUEST_DEFAULT_WINDOW_H = 8; // deadline ahead of posting if none given

// Per-owner draft review (addition 2; cut-order item 7 = one approve-all/flag).
export type NeedsReviewState = { decision: "approved" | "flagged"; note?: string; t: number };

export interface GameEvent { seq: number; t: number; actor: string; type: string; payload: any }
interface Scheduled { t: number; seq: number; type: string; data: any }

export interface GameAction {
  type: "DISPATCH" | "RELEASE_PLEDGE" | "APPROVE_NEEDS" | "OVERRIDE_COLOR" | "ISSUE_WAIVER" |
        "SECURE_WAREHOUSE" | "FIRE_INJECT" | "FREEZE" | "UNFREEZE" | "ROUTING_DECISION" |
        "COMMIT_RESPONSE" | "POST_OFFER" | "ALLOCATE_OFFER" | "LOG_RECEIPT" | "RECORD" | "RECALL_CHOICE" |
        "HOLD_COLOR" | "RELEASE_HOLD" | "POST_REQUEST" | "ANSWER_REQUEST" | "REVIEW_NEEDS";
  actor: string; // role id or CONTROL/BOT
  payload?: any;
}

export interface GameState {
  scn: Scenario;
  t: number; color: ScColor;
  forecastCategory: number; forecastLandfallH: number; landfallGameT: number; landfallDone: boolean;
  frozen: boolean; frozenUntilT: number | null;
  waiversActive: boolean; routingOrder: boolean; routingDecision: string | null;
  needsApproved: boolean;
  securedWarehouses: Set<string>;
  occupancyMult: Record<string, number>;
  roadStatus: Map<string, RoadStatus>;
  stock: Record<string, Record<string, number>>;
  deliveredTotal: Record<string, Record<string, number>>;
  deliveredByH0: Record<string, Record<string, number>>;
  pledges: Record<string, { status: string; releasedAtT?: number }>;
  shipments: Shipment[];
  needs: ShelterNeed[];
  injectsFired: string[];
  priceFlags: { commodity: string; municipality: string }[];
  recalls: { role: string; fraction: number }[];
  recalledPledgeQty: Record<string, number>; // R16: units a capacity recall pulled per pledge
  recallDecision: RecallDecision | null; // R17: pending capacity-clause choice
  duplicateCount: number;
  strandedTrucks: number;
  issues: Issue[];
  offers: Offer[];
  bulletins: Bulletin[];
  requests: Request[];                      // MERGE-PLAN addition 1
  needsReview: Record<string, NeedsReviewState>; // per-owner draft review (addition 2)
  heldColor: ScColor | null;                // G1 hold (addition 3); null = not held
  heldPendingColor: ScColor | null;         // highest auto color suppressed while held
  claimedSeats: Set<string>;                // entities played by a person, not a bot
  lastLooked: Record<string, number>;       // per-entity log length at last visit (addition 4)
  commitmentResponses: Record<string, CommitResponse>;
  uncoveredRaised: Set<string>;
  overdueRaised: Set<string>;
  rejectedKeys: Set<string>; // R13: one REJECTED log per (actor, reason, color)
  scheduled: Scheduled[];
  log: GameEvent[];
  seq: number;
  graph: RoadGraph;
  approvedDest: Set<string>;
  siteById: Map<string, Scenario["sites"][number]>;
  queuedDuringFreeze: GameAction[];
}

const gameTof = (scn: Scenario, h: number) => h - scn.clock.startH;

function emptyC(): Record<string, number> { return {}; }

export function initGame(scn: Scenario): GameState {
  const roadStatus = new Map<string, RoadStatus>(scn.roads.map((r) => [r.id, r.status]));
  const siteById = new Map(scn.sites.map((s) => [s.id, s]));
  // approved humanitarian destinations (§8.1)
  const approvedKinds = new Set(["shelter", "warehouse", "collection", "staging", "hospital", "cell"]);
  const approvedDest = new Set(scn.sites.filter((s) => approvedKinds.has(s.kind)).map((s) => s.id));
  const stock: Record<string, Record<string, number>> = {};
  for (const h of scn.holdings) { (stock[h.siteId] ??= emptyC())[h.commodity] = h.confirmed; }

  const st: GameState = {
    scn, t: gameTof(scn, scn.clock.startH), color: "BLUE",
    forecastCategory: scn.forecast.preInject.category, forecastLandfallH: scn.forecast.preInject.landfallH,
    landfallGameT: gameTof(scn, scn.clock.landfallH), landfallDone: false,
    frozen: false, frozenUntilT: null, waiversActive: false, routingOrder: false, routingDecision: null,
    needsApproved: false, securedWarehouses: new Set(), occupancyMult: {},
    roadStatus, stock, deliveredTotal: {}, deliveredByH0: {},
    pledges: Object.fromEntries(scn.pledges.map((p) => [p.id, { status: "filed" }])),
    shipments: [], needs: [], injectsFired: [], priceFlags: [], recalls: [], recalledPledgeQty: {}, recallDecision: null,
    duplicateCount: 0, strandedTrucks: 0,
    issues: [], offers: [], bulletins: [], requests: [], needsReview: {},
    heldColor: null, heldPendingColor: null, claimedSeats: new Set(), lastLooked: {},
    commitmentResponses: {}, uncoveredRaised: new Set(), overdueRaised: new Set(), rejectedKeys: new Set(),
    scheduled: [], log: [], seq: 0,
    graph: new RoadGraph(scn, roadStatus), approvedDest, siteById, queuedDuringFreeze: [],
  };
  st.needs = computeNeeds(scn, st.forecastCategory, st.occupancyMult);

  // schedule color changes, injects, landfall
  for (const r of scn.clock.rounds) {
    schedule(st, gameTof(scn, r.opensAtH), "COLOR", { color: r.color });
    if (r.inject && r.injectAtH != null) schedule(st, gameTof(scn, r.injectAtH), "INJECT", { id: r.inject });
  }
  schedule(st, st.landfallGameT, "LANDFALL", {});
  st.scheduled.sort(cmp);
  return st;
}

// R62: a compact checkpoint of the mutable game state, so a restart can rebuild the
// exact run (snapshotting — the append-only log stays the event-sourced record). The
// scenario and everything derived from it (routing graph, siteById, approved list)
// are rebuilt from the scenario, not stored. Sets/Maps are tagged for round-tripping.
const DERIVED_FIELDS = new Set(["scn", "graph", "siteById", "approvedDest"]);
export function serializeState(st: GameState): any {
  const out: any = {};
  for (const [k, v] of Object.entries(st)) {
    if (DERIVED_FIELDS.has(k)) continue;
    out[k] = v instanceof Set ? { __set: [...v] } : v instanceof Map ? { __map: [...v] } : v;
  }
  return out;
}
export function deserializeState(scn: Scenario, data: any): GameState {
  const st = initGame(scn); // rebuilds scn/graph/siteById/approvedDest from the scenario
  for (const [k, v] of Object.entries<any>(data)) {
    if (DERIVED_FIELDS.has(k)) continue;
    (st as any)[k] = v && v.__set ? new Set(v.__set) : v && v.__map ? new Map(v.__map) : v;
  }
  // The graph was rebuilt with the scenario's default road statuses; re-apply the
  // live closures (road injects) so routing matches the restored state.
  for (const [roadId, status] of st.roadStatus) st.graph.setStatus(roadId, status);
  return st;
}

const cmp = (a: Scheduled, b: Scheduled) => a.t - b.t || a.seq - b.seq;
function schedule(st: GameState, t: number, type: string, data: any) { st.scheduled.push({ t, seq: st.seq++, type, data }); }
function emit(st: GameState, actor: string, type: string, payload: any) { st.log.push({ seq: st.seq++, t: st.t, actor, type, payload }); }

// ── coordination-record helpers (§8.5a) ──────────────────────────────────────
function raiseIssue(st: GameState, i: Omit<Issue, "id" | "t" | "status">): Issue {
  const issue: Issue = { id: `I${st.seq}`, t: st.t, status: "open", ...i };
  st.issues.push(issue);
  emit(st, "ENGINE", "ISSUE", { id: issue.id, type: issue.type, severity: issue.severity, owners: issue.owners, text: issue.text, site: issue.site });
  return issue;
}
function addBulletin(st: GameState, kind: string, text: string) {
  st.bulletins.push({ id: `B${st.seq}`, t: st.t, kind, text });
}
function addOffer(st: GameState, company: string, commodity: ScCommodity, qty: number, fromSiteId: string): Offer {
  const offer: Offer = { id: `O${st.seq}`, company, commodity, qty, fromSiteId, t: st.t, status: "open" };
  st.offers.push(offer);
  emit(st, company, "OFFER", { id: offer.id, company, commodity, qty, from: fromSiteId });
  return offer;
}
// §8.2/§8.3 strand a truck and raise the engine issue (blocked road / in-zone).
function strand(st: GameState, sh: Shipment, reason: string) {
  sh.status = "stranded"; st.strandedTrucks++;
  emit(st, "ENGINE", "STRANDED", { shipmentId: sh.id, reason });
  raiseIssue(st, { type: "blocked_road", severity: "high", owners: ["G3", "G1"], shipmentId: sh.id, site: sh.toSiteId,
    text: `${sh.id} stranded (${reason}): ${sh.commodity}×${sh.qty} → ${sh.toSiteId}` });
}

// coverage of a shelter now, across the scored commodities (0..1)
function shelterCoverageNow(st: GameState, shelterId: string): number {
  const nd = st.needs.find((n) => n.shelterId === shelterId); if (!nd) return 1;
  let need = 0, del = 0;
  for (const c of ["WAT", "FOD", "HYG", "NFI", "GEN"]) {
    const n = nd.byCommodity[c] ?? 0; need += n; del += Math.min(n, st.deliveredTotal[shelterId]?.[c] ?? 0);
  }
  return need ? del / need : 1;
}
// §8.5a engine-raised: a shelter still uncovered when the signal reaches Orange.
function raiseUncoveredAtOrange(st: GameState) {
  for (const s of st.scn.sites) {
    if (s.kind !== "shelter") continue;
    if (st.uncoveredRaised.has(s.id)) continue;
    if (shelterCoverageNow(st, s.id) < 0.999) {
      st.uncoveredRaised.add(s.id);
      raiseIssue(st, { type: "uncovered_need", severity: "high", owners: ["G1", "P4"], site: s.id,
        text: `${s.name.replace("Shelter · ", "")} still short at Orange (${Math.round(shelterCoverageNow(st, s.id) * 100)}% covered)` });
    }
  }
}

function addStock(st: GameState, site: string, c: string, qty: number) { (st.stock[site] ??= emptyC())[c] = (st.stock[site]?.[c] ?? 0) + qty; }
function deliver(st: GameState, shelter: string, c: string, qty: number, byH0: boolean) {
  (st.deliveredTotal[shelter] ??= emptyC())[c] = (st.deliveredTotal[shelter]?.[c] ?? 0) + qty;
  if (byH0) (st.deliveredByH0[shelter] ??= emptyC())[c] = (st.deliveredByH0[shelter]?.[c] ?? 0) + qty;
}

// ── advance the clock, processing scheduled engine events in order ───────────
export function advanceTo(st: GameState, targetT: number) {
  st.scheduled.sort(cmp);
  while (st.scheduled.length && st.scheduled[0].t <= targetT) {
    const ev = st.scheduled.shift()!;
    st.t = ev.t;
    processScheduled(st, ev);
    st.scheduled.sort(cmp);
  }
  st.t = Math.max(st.t, targetT);
  // auto-unfreeze
  if (st.frozen && st.frozenUntilT != null && st.t >= st.frozenUntilT) unfreeze(st);
}

function processScheduled(st: GameState, ev: Scheduled) {
  if (ev.type === "COLOR") {
    // A G1 hold pauses automatic advances above the held color (addition 3): the
    // scheduled color is remembered as pending and applied when the hold releases.
    if (st.heldColor != null && COLOR_RANK[ev.data.color as ScColor] > COLOR_RANK[st.heldColor]) {
      if (st.heldPendingColor == null || COLOR_RANK[ev.data.color as ScColor] > COLOR_RANK[st.heldPendingColor]) st.heldPendingColor = ev.data.color;
    } else setColor(st, ev.data.color);
  }
  else if (ev.type === "INJECT") fireInject(st, ev.data.id);
  else if (ev.type === "LANDFALL") doLandfall(st);
  else if (ev.type === "ARRIVE") arrive(st, ev.data.shipmentId);
  else if (ev.type === "UNFREEZE") unfreeze(st);
  else if (ev.type === "RECALL_AUTOADOPT") autoAdoptRecall(st);
  else if (ev.type === "REQ_AUTOADOPT") autoAdoptRequest(st, ev.data.id);
}

// R17: at the deadline, if Home Depot didn't choose, apply the capacity cut
// proportionally across the pledges still undispatched and label it auto-adopted.
function autoAdoptRecall(st: GameState) {
  const d = st.recallDecision;
  if (!d || d.resolved) return;
  const still = d.eligiblePledges
    .map((id) => st.scn.pledges.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => !!p && st.pledges[p.id]?.status === "filed");
  const pool = still.reduce((a, p) => a + p.qty, 0);
  let remaining = Math.min(d.targetUnits, pool);
  const applied = remaining;
  for (let i = 0; i < still.length && remaining > 0; i++) {
    const p = still[i];
    const share = i === still.length - 1 ? remaining : Math.round(d.targetUnits * p.qty / pool);
    const cut = Math.max(0, Math.min(p.qty, share, remaining));
    if (cut > 0) { st.recalledPledgeQty[p.id] = (st.recalledPledgeQty[p.id] ?? 0) + cut; remaining -= cut; }
  }
  d.resolved = true; d.autoAdopted = true;
  emit(st, "ENGINE", "RECALL_AUTOADOPTED", { role: d.role, units: applied });
}

function setColor(st: GameState, color: ScColor, opts: { force?: boolean } = {}) {
  // The scheduled signal never steps backwards on its own; a forced EOC override may
  // step down (R57). Either way, a no-op change emits nothing.
  if (!opts.force && COLOR_RANK[color] < COLOR_RANK[st.color]) return;
  if (color === st.color) return;
  st.color = color;
  emit(st, "ENGINE", "COLOR", { color });
  addBulletin(st, "color", `Signal is now ${color}. Commitments for ${color} are due.`);
  if (color === "YELLOW") st.waiversActive = st.waiversActive || false; // activated by G4/bot, not automatic
  releasePledges(st);
  // §8.5a overdue: a commitment refused ("cannot") is now past its color deadline.
  for (const p of st.scn.pledges) {
    if (st.pledges[p.id]?.status === "cannot" && COLOR_RANK[color] > COLOR_RANK[p.releaseColor] && !st.overdueRaised.has(p.id)) {
      st.overdueRaised.add(p.id);
      raiseIssue(st, { type: "overdue", severity: "high", owners: ["G1", "P4"], pledgeId: p.id,
        text: `Commitment ${p.id} (${p.company} ${p.commodity}×${p.qty}) overdue — refused and now past ${p.releaseColor}` });
    }
  }
  if (color === "ORANGE") raiseUncoveredAtOrange(st);
}

// Fire every standing pledge whose release color has been reached (§6.7). With no
// company response by the color's deadline, the pledge fires as signed (§8.5e).
function releasePledges(st: GameState) {
  for (const p of st.scn.pledges) {
    const ps = st.pledges[p.id];
    if (ps.status !== "filed") continue;
    if (COLOR_RANK[st.color] >= COLOR_RANK[p.releaseColor]) firePledge(st, p.id, { noResponse: true });
  }
}

export function firePledge(st: GameState, pledgeId: string, opts: { qty?: number; noResponse?: boolean } = {}) {
  const p = st.scn.pledges.find((x) => x.id === pledgeId);
  const ps = st.pledges[pledgeId];
  if (!p || !ps || ps.status !== "filed") return;
  // A capacity recall reduces what actually ships when the pledge fires (R16).
  const qty = Math.max(0, (opts.qty ?? p.qty) - (st.recalledPledgeQty[pledgeId] ?? 0));
  ps.status = "released"; ps.releasedAtT = st.t;
  emit(st, p.company, "PLEDGE_RELEASED", { pledgeId, qty, noResponse: !!opts.noResponse });
  if (p.commodity === "TRUCK") return; // standby trucks, not a goods shipment
  createShipment(st, { ownerRole: p.company, commodity: p.commodity, qty, fromSiteId: p.fromSiteId, toSiteId: p.toSiteId, pledgeId });
}

function createShipment(st: GameState, a: { ownerRole: string; commodity: ScCommodity; qty: number; fromSiteId: string; toSiteId: string; pledgeId?: string }): Shipment | null {
  const from = st.siteById.get(a.fromSiteId), to = st.siteById.get(a.toSiteId);
  if (!from || !to) return null;
  const r = st.graph.route(from.node, to.node);
  const hours = r ? r.hours : null;
  const id = `S${st.seq}`;
  const sh: Shipment = {
    id, ownerRole: a.ownerRole, actor: from.actor, commodity: a.commodity, qty: a.qty,
    fromSiteId: a.fromSiteId, toSiteId: a.toSiteId, departT: st.t, etaT: hours == null ? Infinity : st.t + 1 + hours,
    status: hours == null ? "stranded" : "in_transit", pledgeId: a.pledgeId, toKind: to.kind,
    blockedRoad: hours == null,
  };
  st.shipments.push(sh);
  emit(st, a.ownerRole, "DISPATCH", { shipmentId: id, from: a.fromSiteId, to: a.toSiteId, commodity: a.commodity, qty: a.qty });
  if (hours != null) schedule(st, sh.etaT, "ARRIVE", { shipmentId: id });
  else raiseIssue(st, { type: "blocked_road", severity: "high", owners: ["G3", "G1"], shipmentId: id, site: a.toSiteId,
    text: `No open route for ${id}: ${a.commodity}×${a.qty} → ${a.toSiteId}` });
  return sh;
}

function arrive(st: GameState, shipmentId: string) {
  const sh = st.shipments.find((x) => x.id === shipmentId);
  if (!sh || sh.status !== "in_transit") return;
  // Red rule (§8.3): into the impact zone it must arrive before H-6, else it stops
  // in place. R23: the truck is held (NOT stranded here) at its H-6 position; the H0
  // sweep then strands it only if that stopped position is in the core zone.
  const to = st.siteById.get(sh.toSiteId)!;
  const zone = zoneOf(st.scn, to.lat, to.lon);
  if (st.landfallDone === false && st.color === "RED" && zone.inZone && sh.etaT > st.landfallGameT - 6) {
    sh.status = "held";
    sh.heldAt = shipmentPos(st, sh, st.landfallGameT - 6);
    emit(st, "ENGINE", "HELD", { shipmentId: sh.id, reason: "stopped at H-6: no safe entry to the impact zone" });
    return;
  }
  sh.status = "arrived"; sh.arriveT = st.t;
  const byH0 = sh.etaT <= st.landfallGameT;
  if (sh.toKind === "shelter") deliver(st, sh.toSiteId, sh.commodity, sh.qty, byH0);
  else addStock(st, sh.toSiteId, sh.commodity, sh.qty);
  emit(st, "ENGINE", "ARRIVED", { shipmentId, byH0 });
}

// ── injects (§5.4) ───────────────────────────────────────────────────────────
export function fireInject(st: GameState, id: string) {
  if (st.injectsFired.includes(id)) return;
  const inj = st.scn.injects.find((x) => x.id === id);
  if (!inj) return;
  st.injectsFired.push(id);
  emit(st, "CONTROL", "INJECT", { id });
  for (const e of inj.effects) applyInjectEffect(st, e);
  st.needs = computeNeeds(st.scn, st.forecastCategory, st.occupancyMult); // recompute after any forecast/occupancy change
}

function applyInjectEffect(st: GameState, e: any) {
  switch (e.type) {
    case "forecast":
      if (e.category != null) st.forecastCategory = e.category;
      if (e.landfallShiftH != null) st.forecastLandfallH += e.landfallShiftH;
      break;
    case "road":
      st.roadStatus.set(e.roadId, e.status); st.graph.setStatus(e.roadId, e.status);
      break;
    case "occupancy":
      for (const sid of e.sites) st.occupancyMult[sid] = (st.occupancyMult[sid] ?? 1) * e.factor;
      break;
    case "recall": {
      st.recalls.push({ role: e.role, fraction: e.fraction });
      // §8.1/R17: the clause reaches only undispatched pledged generators and tarps
      // (GEN, NFI). Goods released before the inject are safe. Home Depot chooses
      // which units to cancel before the deadline; if it doesn't, the engine applies
      // the cut proportionally and labels it "auto-adopted" (§8.6 item 4, degrade-
      // don't-block). Cancelled units count as not kept (see scoring).
      const eligible = st.scn.pledges.filter((p) => p.company === e.role
        && RECALL_COMMODITIES.includes(p.commodity) && st.pledges[p.id]?.status === "filed");
      const pool = eligible.reduce((a, p) => a + p.qty, 0);
      const targetUnits = Math.round(pool * e.fraction);
      if (targetUnits > 0) {
        const deadlineT = st.t + CAPACITY_RECALL_WINDOW_H;
        st.recallDecision = { role: e.role, fraction: e.fraction, commodities: [...RECALL_COMMODITIES],
          eligiblePledges: eligible.map((p) => p.id), targetUnits, deadlineT, resolved: false, autoAdopted: false };
        schedule(st, deadlineT, "RECALL_AUTOADOPT", {});
        raiseIssue(st, { type: "capacity_recall", severity: "high", owners: [e.role, "G1"],
          text: `Capacity clause: ${e.role} must cancel ${targetUnits} units of undispatched generators/tarps (choose which)` });
      }
      // 40% cut to uncommitted (unpledged) store/DC stock stays — the physical
      // pull-back of Home Depot inventory, separate from the pledge decision.
      for (const s of st.scn.sites) if (s.role === e.role) {
        const bag = st.stock[s.id]; if (!bag) continue;
        for (const c of Object.keys(bag)) bag[c] = Math.round(bag[c] * (1 - e.fraction));
      }
      break;
    }
    case "price_flag": st.priceFlags.push({ commodity: e.commodity, municipality: e.municipality }); break;
    case "freeze": freeze(st, e.hours); break;
    case "routing_order": st.routingOrder = true; break;
  }
}

function freeze(st: GameState, hours: number) {
  st.frozen = true; st.frozenUntilT = st.t + hours;
  schedule(st, st.frozenUntilT, "UNFREEZE", {});
  emit(st, "CONTROL", "FREEZE", { hours });
}
function unfreeze(st: GameState) {
  if (!st.frozen) return;
  st.frozen = false; st.frozenUntilT = null;
  emit(st, "ENGINE", "UNFREEZE", {});
  const q = st.queuedDuringFreeze; st.queuedDuringFreeze = [];
  for (const a of q) applyAction(st, a); // queued actions post on unfreeze
}

function doLandfall(st: GameState) {
  st.landfallDone = true;
  emit(st, "ENGINE", "LANDFALL", {});
  const rng = mulberry32(hashStr("delta26-landfall"));
  const conv = st.scn.conversions.losses;
  for (const s of st.scn.sites) {
    const bag = st.stock[s.id]; if (!bag) continue;
    const zone = zoneOf(st.scn, s.lat, s.lon);
    if (!zone.inZone) continue;
    let frac = 0;
    if (s.actor === "COMPANY") frac = conv.inZoneCompany;
    else if (s.actor === "NGO" && s.kind === "warehouse") frac = st.securedWarehouses.has(s.id) ? conv.inZoneNgoSecured : conv.inZoneNgo;
    if (frac <= 0) continue;
    // seeded per site so runs reproduce
    const r = mulberry32(hashStr(s.id + "|loss"))();
    void rng;
    const applied = frac * (0.8 + 0.4 * r); // vary around the nominal loss, deterministic
    for (const c of Object.keys(bag)) bag[c] = Math.round(bag[c] * (1 - Math.min(1, applied)));
    emit(st, "ENGINE", "ZONE_LOSS", { site: s.id, fraction: +applied.toFixed(2) });
  }
  // Stranded count at H0 (§8.3, §8.6(3), R21):
  //  (A) a truck still in transit whose current position OR destination is inside
  //      the CORE (hurricane-force) zone and has not arrived. A convoy that
  //      departed at/after landfall is a post-eye recovery run, not caught by the
  //      storm, so it is not stranded (R20).
  //  (B) plus any truck stopped by a blocked road that sits inside the TS-force
  //      zone at H0.
  for (const sh of st.shipments) {
    if (sh.status === "in_transit") {
      if (sh.departT >= st.landfallGameT) continue;
      const to = st.siteById.get(sh.toSiteId)!;
      const pos = shipmentPos(st, sh);
      if (zoneOf(st.scn, to.lat, to.lon).inCore || zoneOf(st.scn, pos.lat, pos.lon).inCore) {
        strand(st, sh, "in the core zone at landfall");
        sh.countedAtH0 = true;
      }
    } else if (sh.status === "stranded" && sh.blockedRoad && !sh.countedAtH0) {
      const from = st.siteById.get(sh.fromSiteId)!;
      if (zoneOf(st.scn, from.lat, from.lon).inZone) { st.strandedTrucks++; sh.countedAtH0 = true; }
    } else if (sh.status === "held" && !sh.countedAtH0) {
      // R23: a Red-rule "held" truck is stranded only if where it stopped is in the
      // core zone; otherwise it stays held (stopped, but not counted as stranded).
      const at = sh.heldAt ?? st.siteById.get(sh.toSiteId)!;
      if (zoneOf(st.scn, at.lat, at.lon).inCore) { strand(st, sh, "held truck stopped in the core zone at landfall"); sh.countedAtH0 = true; }
    }
  }
}

// Interpolated position of a shipment along its from→to leg at time `atT` (default now).
function shipmentPos(st: GameState, sh: Shipment, atT: number = st.t): { lat: number; lon: number } {
  const from = st.siteById.get(sh.fromSiteId)!, to = st.siteById.get(sh.toSiteId)!;
  const span = sh.etaT - sh.departT;
  const pr = span > 0 && isFinite(span) ? Math.max(0, Math.min(1, (atT - sh.departT) / span)) : 0;
  return { lat: from.lat + (to.lat - from.lat) * pr, lon: from.lon + (to.lon - from.lon) * pr };
}

// ── actions (players / Control / bots) with §8.1 rule enforcement (test 6) ───
export interface ActionResult { ok: boolean; reason?: string; shipmentId?: string }
export function applyAction(st: GameState, a: GameAction): ActionResult {
  // During freeze, guest/player actions queue and post on unfreeze; standing
  // orders (engine-fired pledges, in-transit trucks) keep running (§8.4).
  if (st.frozen && a.actor !== "CONTROL" && a.type !== "UNFREEZE") {
    st.queuedDuringFreeze.push(a); return { ok: true, reason: "queued (frozen)" };
  }
  switch (a.type) {
    case "DISPATCH": return doDispatch(st, a);
    case "RELEASE_PLEDGE": firePledge(st, a.payload.pledgeId); return { ok: true };
    case "APPROVE_NEEDS": st.needsApproved = true; emit(st, a.actor, "APPROVE_NEEDS", {}); return { ok: true };
    // §8.5d reserved power: only the EOC (G1) can override the signal. Control
    // acts as G1 for this; any other role is rejected and logged (R11).
    // §8.5d reserved power: only the EOC (G1) can override the signal — advance early,
    // hold, or step down (R57). A no-op override (already at that color) is an error
    // and logs nothing, so the ledger never records a change that didn't happen.
    case "OVERRIDE_COLOR": {
      if (a.actor !== "G1") return reject(st, a, "only the EOC (G1) can override the color");
      const target = a.payload?.color as ScColor;
      if (!(target in COLOR_RANK)) return reject(st, a, "unknown color");
      if (target === st.color) return { ok: false, reason: `signal is already ${target}` };
      st.heldColor = null; st.heldPendingColor = null; // an override clears any hold
      setColor(st, target, { force: true });           // may advance early OR step down
      emit(st, a.actor, "OVERRIDE_COLOR", { color: target });
      return { ok: true };
    }
    case "ISSUE_WAIVER": st.waiversActive = true; emit(st, a.actor, "ISSUE_WAIVER", {}); return { ok: true };
    case "SECURE_WAREHOUSE": st.securedWarehouses.add(a.payload.siteId); emit(st, a.actor, "SECURE_WAREHOUSE", a.payload); return { ok: true };
    case "FIRE_INJECT": fireInject(st, a.payload.id); return { ok: true };
    case "FREEZE": freeze(st, a.payload.hours ?? 6); return { ok: true };
    case "UNFREEZE": unfreeze(st); return { ok: true };
    case "ROUTING_DECISION": st.routingDecision = a.payload.decision; if (a.payload.decision !== "accept") st.routingOrder = a.payload.decision === "negotiate"; emit(st, a.actor, "ROUTING_DECISION", a.payload); return { ok: true };
    // §8.5d / addition 3: only the EOC (G1) may hold or release the signal.
    case "HOLD_COLOR":
      if (a.actor !== "G1") return reject(st, a, "only the EOC (G1) can hold the color");
      st.heldColor = st.color; st.heldPendingColor = null;
      emit(st, a.actor, "HOLD_COLOR", { color: st.color });
      addBulletin(st, "color", `Signal held at ${st.color} by the EOC.`);
      return { ok: true };
    case "RELEASE_HOLD": {
      if (a.actor !== "G1") return reject(st, a, "only the EOC (G1) can release a hold");
      const target = st.heldPendingColor; st.heldColor = null; st.heldPendingColor = null;
      emit(st, a.actor, "RELEASE_HOLD", {});
      if (target) setColor(st, target); // catch up to where the schedule now stands
      return { ok: true };
    }
    case "POST_REQUEST": return doPostRequest(st, a);
    case "ANSWER_REQUEST": return doAnswerRequest(st, a);
    case "REVIEW_NEEDS": {
      const decision = a.payload?.decision === "flag" ? "flagged" : "approved";
      st.needsReview[a.actor] = { decision, note: a.payload?.note, t: st.t };
      emit(st, a.actor, "REVIEW_NEEDS", { decision, note: a.payload?.note });
      return { ok: true };
    }
    case "COMMIT_RESPONSE": return doCommitResponse(st, a);
    case "POST_OFFER": { const { commodity, qty, fromSiteId } = a.payload ?? {}; if (!(qty > 0)) return reject(st, a, "offer needs a quantity"); addOffer(st, a.actor, commodity, qty, fromSiteId); return { ok: true }; }
    case "ALLOCATE_OFFER": return doAllocateOffer(st, a);
    case "LOG_RECEIPT": return doLogReceipt(st, a);
    case "RECALL_CHOICE": return doRecallChoice(st, a);
    // Generic typed record (§8.5c Update/Report/Log menu actions that have no
    // dedicated engine effect): logged with provenance so every action is on the
    // ledger even when its operational effect is narrative in the demo.
    case "RECORD": emit(st, a.actor, "RECORD", { record: a.payload?.record, detail: a.payload?.detail }); return { ok: true };
  }
  return { ok: false, reason: "unknown action" };
}

// ── Requests (addition 1): a typed ask with a deadline + a default that applies
// if nobody answers. Reallocation proposals from the Retail Association (P4 → G1)
// are a Request of type "reallocation" (addition 6).
function doPostRequest(st: GameState, a: GameAction): ActionResult {
  const p = a.payload ?? {};
  if (!p.to || !p.type) return reject(st, a, "a request needs a recipient and a type");
  const deadlineT = p.deadlineT ?? st.t + (p.windowH ?? REQUEST_DEFAULT_WINDOW_H);
  const req: Request = {
    id: `R${st.seq}`, type: p.type, from: a.actor, to: p.to,
    text: p.text ?? "", defaultIfUnanswered: p.defaultIfUnanswered ?? "auto-adopted (granted)",
    t: st.t, deadlineT, status: "open",
  };
  st.requests.push(req);
  emit(st, a.actor, "REQUEST", { id: req.id, type: req.type, to: req.to, text: req.text });
  schedule(st, deadlineT, "REQ_AUTOADOPT", { id: req.id });
  st.scheduled.sort(cmp);
  return { ok: true };
}
function doAnswerRequest(st: GameState, a: GameAction): ActionResult {
  const req = st.requests.find((r) => r.id === a.payload?.id);
  if (!req) return reject(st, a, "request not found");
  if (req.status !== "open") return reject(st, a, "request already settled");
  // Only the recipient (or Control acting for it) may answer.
  if (a.actor !== req.to && a.actor !== "CONTROL") return reject(st, a, `only ${req.to} can answer this request`);
  req.status = a.payload?.decision === "deny" ? "denied" : "granted";
  req.answeredBy = a.actor; req.answeredT = st.t; req.note = a.payload?.note;
  emit(st, a.actor, "REQUEST_ANSWER", { id: req.id, status: req.status, note: req.note });
  return { ok: true };
}
function autoAdoptRequest(st: GameState, id: string) {
  const req = st.requests.find((r) => r.id === id);
  if (!req || req.status !== "open") return;
  req.status = "auto_adopted"; req.answeredT = st.t;
  emit(st, "ENGINE", "REQUEST_AUTOADOPT", { id: req.id, applied: req.defaultIfUnanswered });
  addBulletin(st, "request", `Request ${req.id} auto-adopted at its deadline: ${req.defaultIfUnanswered}.`);
}

// §8.5c company response to a standing commitment at its color: meet · exceed(+qty)
// · partial(qty+reason) · cannot(reason). Partial/cannot opens a shortfall Issue
// routed to P4 (CENACED convener) and G1 (EOC). Exceed posts an Offer. With no
// response by the color's deadline the pledge still fires as signed (§8.5e).
function doCommitResponse(st: GameState, a: GameAction): ActionResult {
  const { pledgeId, response, qty, reason } = a.payload ?? {};
  const p = st.scn.pledges.find((x) => x.id === pledgeId);
  if (!p) return reject(st, a, "unknown commitment");
  if (st.pledges[pledgeId]?.status !== "filed") return reject(st, a, "commitment already resolved");
  st.commitmentResponses[pledgeId] = { response, qty, reason, t: st.t };
  emit(st, a.actor, "COMMIT_RESPONSE", { pledgeId, response, qty, reason });
  if (response === "meet") firePledge(st, pledgeId);
  else if (response === "exceed") {
    firePledge(st, pledgeId);
    addOffer(st, p.company, p.commodity, qty && qty > 0 ? qty : Math.max(1, Math.round(p.qty * 0.5)), p.fromSiteId);
  } else if (response === "partial") {
    const kept = Math.max(0, Math.min(p.qty, qty ?? p.qty));
    firePledge(st, pledgeId, { qty: kept });
    raiseIssue(st, { type: "shortfall", severity: "med", owners: ["P4", "G1"], pledgeId,
      text: `${p.company} partial on ${pledgeId}: ${kept}/${p.qty} ${p.commodity}${reason ? ` — ${reason}` : ""}` });
  } else if (response === "cannot") {
    st.pledges[pledgeId].status = "cannot";
    raiseIssue(st, { type: "shortfall", severity: "high", owners: ["P4", "G1"], pledgeId,
      text: `${p.company} cannot fulfil ${pledgeId}: ${p.qty} ${p.commodity}${reason ? ` — ${reason}` : ""}` });
  } else return reject(st, a, "unknown response");
  return { ok: true };
}

// §8.5b R7: two-party handoff. The receiver logs the received quantity and
// accepts or rejects. A match marks the delivery Corroborated; a mismatch opens
// a Discrepancy Issue to P4 (company side) and N1 (lead receiver). No receiver
// log within the grace window leaves the delivery "Delivered, unverified" (§8.5e,
// derived in shipmentVerification — no action needed).
export const RECEIPT_GRACE_H = 3;
function doLogReceipt(st: GameState, a: GameAction): ActionResult {
  const { shipmentId, receivedQty, accept, reason } = a.payload ?? {};
  const sh = st.shipments.find((x) => x.id === shipmentId);
  if (!sh) return reject(st, a, "unknown shipment");
  if (sh.status !== "arrived") return reject(st, a, "shipment has not arrived");
  const verdictOf = accept === false ? "rejected" : "accepted";
  // Idempotent: an identical re-log (double-click / double-submit) changes nothing.
  if (sh.receivedQty === receivedQty && sh.receiverVerdict === verdictOf) return { ok: true };
  // R56/§8.5b: a second receipt is a CORRECTION, not an edit (non-negotiable 6). The
  // first record stays in the log; the new one supersedes it (by seq), the prior open
  // Discrepancy is superseded, and the sender/receiver comparison re-runs once — so a
  // correction never edits the first record or stacks a second Discrepancy.
  const correction = sh.receivedQty != null;
  let supersedes: number | undefined;
  if (correction) {
    for (let i = st.log.length - 1; i >= 0; i--) {
      const e = st.log[i];
      if (e.type === "RECEIPT" && e.payload?.shipmentId === shipmentId) { supersedes = e.seq; break; }
    }
    for (const iss of st.issues)
      if (iss.type === "discrepancy" && iss.shipmentId === shipmentId && iss.status === "open") iss.status = "resolved";
  }
  sh.receivedQty = receivedQty; sh.receiverVerdict = verdictOf;
  const match = accept !== false && receivedQty === sh.qty;
  const verdict = accept === false ? "rejected" : match ? "corroborated" : "discrepancy";
  emit(st, a.actor, "RECEIPT", { shipmentId, receivedQty, sentQty: sh.qty, verdict, ...(supersedes != null ? { supersedes } : {}) });
  if (!match) {
    raiseIssue(st, { type: "discrepancy", severity: "high", owners: ["P4", "N1"], shipmentId, site: sh.toSiteId,
      text: `Discrepancy on ${shipmentId}: sender ${sh.qty}, receiver ${receivedQty}${reason ? ` — ${reason}` : ""}` });
  }
  return { ok: true };
}

// Derived verification level for a shipment (one vocabulary, §8.5b/R10).
export function shipmentVerification(st: GameState, sh: Shipment, graceH = RECEIPT_GRACE_H): string {
  if (sh.status === "in_transit") return "Confirmed";
  if (sh.status === "stranded") return "Disputed";
  // A held truck keeps its existing (Confirmed) badge — the dispatch is real; it
  // stopped in place. Its situation is shown in words via shipmentStatusWords (R26).
  if (sh.status === "held") return "Confirmed";
  if (sh.receivedQty != null) {
    if (sh.receiverVerdict === "rejected") return "Disputed";
    return sh.receivedQty === sh.qty ? "Corroborated" : "Disputed";
  }
  if (sh.status === "arrived") return (sh.arriveT != null && st.t >= sh.arriveT + graceH) ? "Unverified" : "Confirmed";
  return "Estimated";
}

// Plain-language shipment status (R26). For a held truck this reads e.g. "Held
// outside the zone, H-6" rather than leaning on the badge (which stays its real
// verification level). Separate from the badge vocabulary on purpose.
export function shipmentStatusWords(st: GameState, sh: Shipment): string {
  switch (sh.status) {
    case "held": {
      const at = sh.heldAt;
      const inZone = at ? zoneOf(st.scn, at.lat, at.lon).inZone : false;
      return `Held ${inZone ? "in" : "outside"} the zone, H-6`;
    }
    case "in_transit": return "In transit";
    case "arrived": return sh.receivedQty != null ? "Received" : "Delivered, unverified";
    case "stranded": return sh.blockedRoad ? "Stranded (blocked road)" : "Stranded in the zone";
    case "loading": return "Loading";
    case "cancelled": return "Cancelled";
    default: return sh.status;
  }
}

// R7 extra-bank demo: "company logs 40, Cruz Roja logs 28" — one Control button.
// Seeds an arrived company→receiver delivery of 40, then the receiver logs 28,
// opening the Discrepancy issue so the two-party check is visible on demand.
export function seedDiscrepancyDemo(st: GameState) {
  const fromId = "WM-MEX-DC", toId = "CRM-CHI";
  const from = st.siteById.get(fromId), to = st.siteById.get(toId);
  if (!from || !to) return;
  const sh: Shipment = {
    id: `S${st.seq}`, ownerRole: "P2", actor: from.actor, commodity: "FOD", qty: 40,
    fromSiteId: fromId, toSiteId: toId, departT: st.t, etaT: st.t, status: "arrived", arriveT: st.t, toKind: to.kind,
  };
  st.shipments.push(sh);
  emit(st, "P2", "DISPATCH", { shipmentId: sh.id, from: fromId, to: toId, commodity: "FOD", qty: 40 });
  emit(st, "ENGINE", "ARRIVED", { shipmentId: sh.id, byH0: sh.etaT <= st.landfallGameT });
  addStock(st, toId, "FOD", 40);
  applyAction(st, { type: "LOG_RECEIPT", actor: "N1", payload: { shipmentId: sh.id, receivedQty: 28, accept: true, reason: "short count at handoff" } });
}

// §8.5c R6: the EOC (G1) allocates a posted Offer to an uncovered destination.
// The allocation creates the shipment; the company still owns the move (the engine
// routes from the company's site). Reserved to G1 (balance of control, §8.5d).
function doAllocateOffer(st: GameState, a: GameAction): ActionResult {
  if (a.actor !== "G1") return reject(st, a, "only the EOC (G1) allocates offers");
  const { offerId, toSiteId } = a.payload ?? {};
  const o = st.offers.find((x) => x.id === offerId);
  if (!o || o.status !== "open") return reject(st, a, "offer not available");
  if (!st.approvedDest.has(toSiteId)) return reject(st, a, "destination not on the approved list");
  o.status = "allocated"; o.toSiteId = toSiteId;
  const sh = createShipment(st, { ownerRole: o.company, commodity: o.commodity, qty: o.qty, fromSiteId: o.fromSiteId, toSiteId });
  if (sh) sh.offerId = o.id;
  emit(st, "G1", "OFFER_ALLOCATED", { offerId, toSiteId, shipmentId: sh?.id });
  return { ok: true, shipmentId: sh?.id };
}

// R17: Home Depot (the recall's role) cancels its own undispatched generator/tarp
// pledges up to the recalled total. The chosen units count as not kept (scoring);
// resolving the decision stops the auto-adopt from firing.
function doRecallChoice(st: GameState, a: GameAction): ActionResult {
  const d = st.recallDecision;
  if (!d || d.resolved) return reject(st, a, "no capacity-clause decision pending");
  if (a.actor !== d.role) return reject(st, a, `only ${d.role} makes the capacity-clause choice`);
  const picks: { pledgeId: string; qty?: number }[] = a.payload?.picks ?? [];
  let total = 0;
  for (const pick of picks) {
    if (!d.eligiblePledges.includes(pick.pledgeId)) return reject(st, a, "pledge not eligible for recall");
    if (total >= d.targetUnits) break; // R19: the clause only allows N units — ignore extra picks
    const p = st.scn.pledges.find((x) => x.id === pick.pledgeId);
    if (!p || st.pledges[p.id]?.status !== "filed") continue; // already dispatched → safe
    const want = Math.max(0, Math.min(p.qty, pick.qty ?? p.qty));
    const cut = Math.min(want, d.targetUnits - total); // trim the last pledge so the total equals N exactly
    if (cut > 0) { st.recalledPledgeQty[p.id] = (st.recalledPledgeQty[p.id] ?? 0) + cut; total += cut; }
  }
  d.resolved = true;
  emit(st, a.actor, "RECALL_CHOICE", { units: total, picks });
  return { ok: true };
}

function doDispatch(st: GameState, a: GameAction): ActionResult {
  const { fromSiteId, toSiteId, commodity, qty } = a.payload;
  const from = st.siteById.get(fromSiteId), to = st.siteById.get(toSiteId);
  if (!from || !to) return reject(st, a, "unknown site");
  // Rule: destinations must be on the approved list (§8.1).
  if (!st.approvedDest.has(toSiteId)) return reject(st, a, "destination not on the approved list");
  // Rule: government never takes custody of private goods (§8.5d).
  if (a.actor.startsWith("G") && from.actor === "COMPANY") return reject(st, a, "government cannot take custody of private goods");
  // Rule: SEDENA routing order forces destinations to SED-CC until G1 rules (§8.5).
  let dest = to, destId = toSiteId;
  if (st.routingOrder && st.routingDecision !== "negotiate" && st.routingDecision !== "reject") {
    dest = st.siteById.get("SED-CC") ?? to; destId = dest.id;
  }
  const zone = zoneOf(st.scn, dest.lat, dest.lon);
  // Rule: no dispatch into the zone at Red (§8.3).
  if (st.color === "RED" && zone.inZone) return reject(st, a, "no dispatch into the impact zone at Red");
  // Rule: zone entry from Yellow needs an active waiver (§7 G4, §8.1).
  if (COLOR_RANK[st.color] >= COLOR_RANK.YELLOW && zone.inZone && !st.waiversActive) return reject(st, a, "zone entry requires a waiver (Yellow+)");
  // duplicate warning (§8.2): already ≥100% covered by delivered + inbound
  if (dest.kind === "shelter") {
    const need = st.needs.find((n) => n.shelterId === destId)?.byCommodity[commodity] ?? 0;
    const have = (st.deliveredTotal[destId]?.[commodity] ?? 0) + inbound(st, destId, commodity);
    if (need > 0 && have >= need) {
      st.duplicateCount++;
      raiseIssue(st, { type: "duplicate", severity: "low", owners: ["G1"], site: destId,
        text: `Duplicate inbound to ${destId}: ${commodity} already ≥100% covered` });
    }
  }
  const sh = createShipment(st, { ownerRole: a.actor, commodity, qty, fromSiteId, toSiteId: destId });
  // decrement source stock if tracked (pledge releases are pre-agreed and not stock-limited)
  if (st.stock[fromSiteId]?.[commodity] != null) st.stock[fromSiteId][commodity] = Math.max(0, st.stock[fromSiteId][commodity] - qty);
  return { ok: true, shipmentId: sh?.id };
}
function inbound(st: GameState, shelter: string, c: string): number {
  return st.shipments.filter((s) => s.toSiteId === shelter && s.commodity === c && s.status === "in_transit").reduce((a, s) => a + s.qty, 0);
}
// §8.5e R13: cap the ledger/ticker at one REJECTED per (actor, reason, color) so
// a bot (or a player) re-attempting a blocked action each tick doesn't flood the
// log. The result is still returned every time; only the duplicate log is dropped.
function reject(st: GameState, a: GameAction, reason: string): ActionResult {
  const key = `${a.actor}|${reason}|${st.color}`;
  if (!st.rejectedKeys.has(key)) {
    st.rejectedKeys.add(key);
    emit(st, a.actor, "REJECTED", { action: a.type, reason, payload: a.payload });
  }
  return { ok: false, reason };
}
