// Acceptance tests 2, 3, 4, 6 (§15) for the Delta-26 engine.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadScenario } from "../src/scenario.js";
import { initGame, advanceTo, fireInject, applyAction, seedDiscrepancyDemo, shipmentVerification, shipmentStatusWords, serializeState, deserializeState, type GameState, type Shipment } from "../src/game/engine.js";
import { runHeadlessGame } from "../src/game/runner.js";
import { score, todayBaseline } from "../src/game/scoring.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const scn = loadScenario(JSON.parse(readFileSync(join(ROOT, "data", "scenario-delta26.json"), "utf8")));
const gameTof = (h: number) => h - scn.clock.startH;

describe("test 2 · reference run", () => {
  it("pact-ideal lands shelter-needs-met-before-landfall in 60–90%, stranded ≤3, pledges ≥80%", () => {
    const { scores } = runHeadlessGame(scn, "pact-ideal");
    expect(scores.shelterNeedsMetBeforeLandfall).toBeGreaterThanOrEqual(0.6);
    expect(scores.shelterNeedsMetBeforeLandfall).toBeLessThanOrEqual(0.9);
    expect(scores.trucksStranded).toBeLessThanOrEqual(3);
    expect(scores.pledgesKept).toBeGreaterThanOrEqual(0.8);
  });
  it("pact-ideal strands no trucks (R20) with shelter needs still 60–90%", () => {
    const { scores } = runHeadlessGame(scn, "pact-ideal");
    expect(scores.trucksStranded).toBe(0);
    expect(scores.shelterNeedsMetBeforeLandfall).toBeGreaterThanOrEqual(0.6);
    expect(scores.shelterNeedsMetBeforeLandfall).toBeLessThanOrEqual(0.9);
  });
  it("today baseline is 0% before landfall; first shelter delivery ≥ H+36", () => {
    const b = todayBaseline(scn);
    expect(b.shelterNeedsMetBeforeLandfall).toBe(0);
    expect(b.firstShelterDeliveryH).toBeGreaterThanOrEqual(36);
  });
});

describe("test 3 · determinism", () => {
  it("same run → identical scores and event log", () => {
    const a = runHeadlessGame(scn, "pact-ideal");
    const b = runHeadlessGame(scn, "pact-ideal");
    expect(b.scores).toEqual(a.scores);
    expect(b.state.log.length).toBe(a.state.log.length);
    const sig = (s: GameState) => s.log.map((e) => `${e.seq}:${e.type}:${e.actor}`).join("|");
    expect(sig(b.state)).toBe(sig(a.state));
  });
});

describe("test 4 · inject effects", () => {
  it("INJ1: landfall −12h and Category 4", () => {
    const st = initGame(scn);
    const beforeH = st.forecastLandfallH;
    fireInject(st, "INJ1");
    expect(st.forecastCategory).toBe(4);
    expect(st.forecastLandfallH).toBe(beforeH - 12);
  });
  it("INJ2: 95D blocked and occupancy ×2 at ACA-01/COY-01", () => {
    const st = initGame(scn);
    fireInject(st, "INJ1"); // Cat 4 so needs are at full scale
    const before = st.needs.find((n) => n.shelterId === "ACA-01")!.occupancy;
    fireInject(st, "INJ2");
    expect(st.roadStatus.get("R95D-S")).toBe("blocked");
    expect(st.occupancyMult["ACA-01"]).toBe(2);
    expect(st.occupancyMult["COY-01"]).toBe(2);
    const after = st.needs.find((n) => n.shelterId === "ACA-01")!.occupancy;
    expect(after).toBeGreaterThan(before); // doubled, capped at capacity
  });
  it("INJ3: Home Depot recall 40% and water price-spike flag", () => {
    const st = initGame(scn);
    const before = st.stock["HD-MEX-DC"].GEN;
    fireInject(st, "INJ3");
    expect(st.recalls).toContainEqual({ role: "P1", fraction: 0.4 });
    expect(st.stock["HD-MEX-DC"].GEN).toBe(Math.round(before * 0.6));
    expect(st.priceFlags).toContainEqual({ commodity: "WAT", municipality: "ACA" });
  });
  it("INJ4: freeze 6h and SEDENA routing order", () => {
    const st = initGame(scn);
    fireInject(st, "INJ4");
    expect(st.frozen).toBe(true);
    expect(st.routingOrder).toBe(true);
  });
});

describe("test 7 · commitment responses (R5, §8.5c)", () => {
  it("meet releases the pledge; exceed releases and posts an Offer", () => {
    const st = initGame(scn);
    applyAction(st, { type: "COMMIT_RESPONSE", actor: "P3", payload: { pledgeId: "P1", response: "meet" } });
    expect(st.pledges["P1"].status).toBe("released");
    const before = st.offers.length;
    applyAction(st, { type: "COMMIT_RESPONSE", actor: "P2", payload: { pledgeId: "P3", response: "exceed", qty: 10 } });
    expect(st.pledges["P3"].status).toBe("released");
    expect(st.offers.length).toBe(before + 1);
  });
  it("partial fires a reduced shipment and opens a shortfall Issue to P4 and G1", () => {
    const st = initGame(scn);
    applyAction(st, { type: "COMMIT_RESPONSE", actor: "P1", payload: { pledgeId: "P6", response: "partial", qty: 5, reason: "fleet short" } });
    expect(st.pledges["P6"].status).toBe("released");
    expect(st.shipments.find((s) => s.pledgeId === "P6")?.qty).toBe(5);
    const iss = st.issues.find((i) => i.pledgeId === "P6" && i.type === "shortfall");
    expect(iss).toBeTruthy();
    expect(iss!.owners).toEqual(expect.arrayContaining(["P4", "G1"]));
  });
  it("cannot does not fire and opens a shortfall Issue", () => {
    const st = initGame(scn);
    applyAction(st, { type: "COMMIT_RESPONSE", actor: "P1", payload: { pledgeId: "P7", response: "cannot", reason: "stock pulled" } });
    expect(st.pledges["P7"].status).toBe("cannot");
    expect(st.shipments.find((s) => s.pledgeId === "P7")).toBeFalsy();
    expect(st.issues.some((i) => i.pledgeId === "P7" && i.type === "shortfall")).toBe(true);
  });
});

describe("test 8 · offers + allocation (R6, §8.5c)", () => {
  it("a posted offer can be allocated by G1 to a destination, creating a shipment", () => {
    const st = initGame(scn);
    applyAction(st, { type: "POST_OFFER", actor: "P3", payload: { commodity: "WAT", qty: 40, fromSiteId: "KOF-MEX-DC" } });
    const o = st.offers[0];
    expect(o.status).toBe("open");
    const before = st.shipments.length;
    const r = applyAction(st, { type: "ALLOCATE_OFFER", actor: "G1", payload: { offerId: o.id, toSiteId: "CRM-CHI" } });
    expect(r.ok).toBe(true);
    expect(st.offers[0].status).toBe("allocated");
    expect(st.shipments.length).toBe(before + 1);
  });
  it("only G1 may allocate an offer", () => {
    const st = initGame(scn);
    applyAction(st, { type: "POST_OFFER", actor: "P3", payload: { commodity: "WAT", qty: 40, fromSiteId: "KOF-MEX-DC" } });
    const r = applyAction(st, { type: "ALLOCATE_OFFER", actor: "N1", payload: { offerId: st.offers[0].id, toSiteId: "CRM-CHI" } });
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/EOC/);
  });
});

describe("test 9 · two-party delivery check (R7, §8.5b)", () => {
  it("a matching receipt corroborates; a mismatch opens a Discrepancy to P4 and N1", () => {
    const st = initGame(scn);
    seedDiscrepancyDemo(st); // sender 40, receiver 28
    const sh = st.shipments.find((s) => s.qty === 40)!;
    expect(sh.receivedQty).toBe(28);
    const iss = st.issues.find((i) => i.type === "discrepancy" && i.shipmentId === sh.id);
    expect(iss).toBeTruthy();
    expect(iss!.owners).toEqual(expect.arrayContaining(["P4", "N1"]));
    expect(shipmentVerification(st, sh)).toBe("Disputed");
  });
  it("no receiver log past the grace window reads 'Unverified'", () => {
    const st = initGame(scn);
    const sh = { id: "SX", ownerRole: "P2", actor: "COMPANY", commodity: "FOD" as const, qty: 10,
      fromSiteId: "WM-MEX-DC", toSiteId: "CRM-CHI", departT: st.t, etaT: st.t, status: "arrived" as const, arriveT: st.t, toKind: "warehouse" };
    expect(shipmentVerification(st, sh, 3)).toBe("Confirmed"); // within grace
    expect(shipmentVerification({ ...st, t: st.t + 4 } as any, sh, 3)).toBe("Unverified"); // past grace
  });
});

describe("test 9b · a re-logged receipt supersedes, never edits or stacks (R56, §8.5b)", () => {
  const seeded = () => { const st = initGame(scn); seedDiscrepancyDemo(st); return { st, sh: st.shipments.find((s) => s.qty === 40)! }; };
  const openDisc = (st: GameState, id: string) => st.issues.filter((i) => i.type === "discrepancy" && i.shipmentId === id && i.status === "open").length;
  const receipts = (st: GameState, id: string) => st.log.filter((e) => e.type === "RECEIPT" && e.payload.shipmentId === id);

  it("correcting the short count to a match clears the discrepancy and appends (not edits) a superseding record", () => {
    const { st, sh } = seeded(); // N1 logged 28 of 40 → one open discrepancy
    expect(openDisc(st, sh.id)).toBe(1);
    const firstSeq = receipts(st, sh.id)[0].seq;
    const r = applyAction(st, { type: "LOG_RECEIPT", actor: "N1", payload: { shipmentId: sh.id, receivedQty: 40, accept: true } });
    expect(r.ok).toBe(true);
    expect(sh.receivedQty).toBe(40);
    expect(openDisc(st, sh.id)).toBe(0);                 // prior discrepancy superseded, none raised
    const rs = receipts(st, sh.id);
    expect(rs.length).toBe(2);                            // first record stays; a new one is appended
    expect(rs[0].payload.receivedQty).toBe(28);          // the first record is NOT edited
    expect(rs[1].payload.supersedes).toBe(firstSeq);     // the new one supersedes it by seq
    expect(shipmentVerification(st, sh)).toBe("Corroborated");
  });
  it("a different short count does not stack a second open discrepancy", () => {
    const { st, sh } = seeded();
    applyAction(st, { type: "LOG_RECEIPT", actor: "N1", payload: { shipmentId: sh.id, receivedQty: 10, accept: true } });
    expect(openDisc(st, sh.id)).toBe(1);                  // exactly one open, not two
    expect(sh.receivedQty).toBe(10);
  });
  it("an identical re-log is a no-op (no appended record)", () => {
    const { st, sh } = seeded();
    const before = st.log.length;
    const r = applyAction(st, { type: "LOG_RECEIPT", actor: "N1", payload: { shipmentId: sh.id, receivedQty: 28, accept: true } });
    expect(r.ok).toBe(true);
    expect(st.log.length).toBe(before);
  });
});

describe("test 10 · engine-raised issues (R8, §8.5a)", () => {
  it("INJ3 capacity clause raises a capacity_recall issue", () => {
    const st = initGame(scn); fireInject(st, "INJ3");
    expect(st.issues.some((i) => i.type === "capacity_recall")).toBe(true);
  });
  it("reaching Orange raises uncovered_need for still-uncovered shelters", () => {
    const st = initGame(scn);
    applyAction(st, { type: "OVERRIDE_COLOR", actor: "G1", payload: { color: "ORANGE" } });
    expect(st.issues.some((i) => i.type === "uncovered_need")).toBe(true);
  });
  it("a refused commitment becomes overdue once the color advances past it", () => {
    const st = initGame(scn);
    applyAction(st, { type: "COMMIT_RESPONSE", actor: "P1", payload: { pledgeId: "P6", response: "cannot" } });
    applyAction(st, { type: "OVERRIDE_COLOR", actor: "G1", payload: { color: "YELLOW" } });
    expect(st.issues.some((i) => i.type === "overdue" && i.pledgeId === "P6")).toBe(true);
  });
});

describe("test 11 · capacity-clause scope (R17, §8.1)", () => {
  const RECALL = ["P6", "P7", "P8", "P9"]; // Home Depot's GEN/NFI pledges
  it("INJ3 scopes the recall to undispatched GEN/NFI pledges, never chainsaws", () => {
    const st = initGame(scn); // BLUE: all pledges still filed
    fireInject(st, "INJ3");
    const d = st.recallDecision!;
    expect(d).toBeTruthy();
    expect(d.eligiblePledges.sort()).toEqual(RECALL);
    expect(d.eligiblePledges).not.toContain("P11"); // SAW chainsaws excluded
    expect(d.targetUnits).toBe(Math.round((20 + 60 + 15 + 30) * 0.4)); // 50
  });
  it("Home Depot's choice cancels only the chosen GEN/NFI units; chainsaws untouched", () => {
    const st = initGame(scn);
    fireInject(st, "INJ3");
    applyAction(st, { type: "RECALL_CHOICE", actor: "P1", payload: { picks: [{ pledgeId: "P6", qty: 20 }, { pledgeId: "P8", qty: 15 }, { pledgeId: "P9", qty: 15 }] } });
    expect(st.recallDecision!.resolved).toBe(true);
    expect(st.recalledPledgeQty["P6"]).toBe(20);
    expect(st.recalledPledgeQty["P11"] ?? 0).toBe(0); // chainsaws safe
    for (const pid of Object.keys(st.recalledPledgeQty)) expect(RECALL).toContain(pid);
  });
  it("caps the choice at N units, trimming the last pledge (R19)", () => {
    const st = initGame(scn);
    fireInject(st, "INJ3"); // targetUnits = 50
    // choose 80 units (P6 20 + P7 60); the clause allows only 50 → P7 trimmed to 30
    applyAction(st, { type: "RECALL_CHOICE", actor: "P1", payload: { picks: [{ pledgeId: "P6", qty: 20 }, { pledgeId: "P7", qty: 60 }] } });
    const total = Object.values(st.recalledPledgeQty).reduce((a, q) => a + q, 0);
    expect(total).toBe(50);
    expect(st.recalledPledgeQty["P6"]).toBe(20);
    expect(st.recalledPledgeQty["P7"]).toBe(30);
  });
  it("auto-adopts after the deadline when Home Depot doesn't choose; chainsaws untouched", () => {
    const st = initGame(scn);
    fireInject(st, "INJ3");
    advanceTo(st, st.recallDecision!.deadlineT + 0.01);
    expect(st.recallDecision!.autoAdopted).toBe(true);
    const recalled = Object.entries(st.recalledPledgeQty);
    expect(recalled.length).toBeGreaterThan(0);
    expect(st.recalledPledgeQty["P11"] ?? 0).toBe(0);
    for (const [pid] of recalled) expect(RECALL).toContain(pid);
  });
  it("pact-ideal run: GEN/NFI pledges already out by the recall → recalled 0, pledges kept 100%", () => {
    const { scores, state } = runHeadlessGame(scn, "pact-ideal");
    expect(scores.pledgesRecalledUnits).toBe(0);
    expect(scores.pledgesKept).toBe(1);
    expect(state.recallDecision).toBeNull(); // pool was 0 → no decision created
  });
});

describe("test 12 · H0 stranding follows §8.3/§8.6(3) strictly (R21)", () => {
  const mk = (over: Partial<Shipment>): Shipment => ({
    id: "T", ownerRole: "N1", actor: "NGO", commodity: "WAT", qty: 1,
    fromSiteId: "CRM-CHI", toSiteId: "CRM-ACA", departT: 70, etaT: 80, status: "in_transit", toKind: "warehouse", ...over,
  });
  const atLandfall = (sh: Shipment): GameState => {
    const st = initGame(scn);
    st.shipments.push(sh);
    advanceTo(st, st.landfallGameT + 0.01); // fires LANDFALL
    return st;
  };
  it("A: a truck whose destination is in the core zone is stranded", () => {
    // CRM-ACA is inside the hurricane-force (core) zone
    const st = atLandfall(mk({ id: "A1", fromSiteId: "CRM-CHI", toSiteId: "CRM-ACA" }));
    expect(st.shipments.find((s) => s.id === "A1")!.status).toBe("stranded");
  });
  it("A: a truck whose current position is in the core zone is stranded (destination need not be)", () => {
    // leaving CRM-ACA (core) toward CRM-CHI (TS-zone, not core); at H0 it is still in the core
    const st = atLandfall(mk({ id: "A2", fromSiteId: "CRM-ACA", toSiteId: "CRM-CHI", departT: 74, etaT: 84 }));
    expect(st.shipments.find((s) => s.id === "A2")!.status).toBe("stranded");
  });
  it("A: a truck to a TS-force (not core) destination is NOT stranded (plain inZone removed)", () => {
    // CRM-CHI is in the TS-force zone but not the core; position (CDMX→CHI) is outside too
    const st = atLandfall(mk({ id: "A3", fromSiteId: "WM-MEX-DC", toSiteId: "CRM-CHI", departT: 70, etaT: 80 }));
    expect(st.shipments.find((s) => s.id === "A3")!.status).toBe("in_transit");
  });
  it("B: a truck stopped by a blocked road inside the TS-force zone is counted", () => {
    const st = atLandfall(mk({ id: "B1", fromSiteId: "CRM-ACA", toSiteId: "ACA-01", etaT: Infinity, status: "stranded", blockedRoad: true, toKind: "shelter" }));
    expect(st.shipments.find((s) => s.id === "B1")!.countedAtH0).toBe(true);
  });
  it("B: a blocked-road truck outside the TS-force zone is NOT counted", () => {
    const st = atLandfall(mk({ id: "B2", fromSiteId: "WM-MEX-DC", toSiteId: "CRM-CHI", etaT: Infinity, status: "stranded", blockedRoad: true }));
    expect(st.shipments.find((s) => s.id === "B2")!.countedAtH0).toBeFalsy();
  });
});

describe("test 13 · Red-rule hold then H0 judgement (R23, §8.3)", () => {
  const coords = (id: string) => { const s = scn.sites.find((x) => x.id === id)!; return { lat: s.lat, lon: s.lon }; };
  const mk = (over: Partial<Shipment>): Shipment => ({
    id: "T", ownerRole: "N1", actor: "NGO", commodity: "WAT", qty: 1,
    fromSiteId: "CRM-CHI", toSiteId: "CRM-ACA", departT: 60, etaT: 73, status: "in_transit", toKind: "warehouse", ...over,
  });
  it("marks a truck 'held' (not stranded) when it can't arrive before H-6", () => {
    const st = initGame(scn);
    st.shipments.push(mk({ id: "RH", fromSiteId: "CRM-CHI", toSiteId: "CRM-ACA", departT: 60, etaT: 73 }));
    st.scheduled.push({ t: 73, seq: st.seq++, type: "ARRIVE", data: { shipmentId: "RH" } } as any);
    advanceTo(st, 73.01); // RED in force (opens at t=68); etaT 73 is after H-6 (t=70)
    const after = st.shipments.find((s) => s.id === "RH")!;
    expect(after.status).toBe("held");
    expect(after.heldAt).toBeTruthy();
    expect(st.strandedTrucks).toBe(0); // held, not counted when it stops
  });
  it("at H0 a held truck stopped inside the core zone IS stranded", () => {
    const st = initGame(scn);
    st.shipments.push(mk({ id: "HC", status: "held", heldAt: coords("CRM-ACA") })); // CRM-ACA is in the core
    advanceTo(st, st.landfallGameT + 0.01);
    expect(st.shipments.find((s) => s.id === "HC")!.status).toBe("stranded");
  });
  it("at H0 a held truck stopped outside the core zone stays held (NOT stranded)", () => {
    const st = initGame(scn);
    st.shipments.push(mk({ id: "HT", status: "held", heldAt: coords("CRM-CHI") })); // TS-force zone, not core
    advanceTo(st, st.landfallGameT + 0.01);
    expect(st.shipments.find((s) => s.id === "HT")!.status).toBe("held");
  });
  it("R26: a held truck keeps its Confirmed badge and reads its status in words", () => {
    const st = initGame(scn);
    const out = mk({ id: "HO", status: "held", heldAt: coords("WM-MEX-DC") }); // outside the zone (CDMX)
    expect(shipmentVerification(st, out)).toBe("Confirmed"); // not "Stale"
    expect(shipmentStatusWords(st, out)).toBe("Held outside the zone, H-6");
    const inz = mk({ id: "HI", status: "held", heldAt: coords("CRM-CHI") }); // TS-force zone
    expect(shipmentStatusWords(st, inz)).toBe("Held in the zone, H-6");
  });
});

describe("test 6 · hard rules (§8.1)", () => {
  function fresh(color: "GREEN" | "YELLOW" | "RED"): GameState {
    const st = initGame(scn);
    advanceTo(st, gameTof(-70)); // GREEN
    if (color === "YELLOW") applyAction(st, { type: "OVERRIDE_COLOR", actor: "G1", payload: { color: "YELLOW" } });
    if (color === "RED") applyAction(st, { type: "OVERRIDE_COLOR", actor: "G1", payload: { color: "RED" } });
    return st;
  }
  it("rejects a company dispatch to a site not on the approved list", () => {
    const st = fresh("GREEN");
    const r = applyAction(st, { type: "DISPATCH", actor: "P1", payload: { fromSiteId: "HD-ACA-1", toSiteId: "HD-ACA-2", commodity: "NFI", qty: 5 } });
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/approved list/);
  });
  it("rejects a government action moving private goods into government custody", () => {
    const st = fresh("GREEN");
    const r = applyAction(st, { type: "DISPATCH", actor: "G3", payload: { fromSiteId: "HD-ACA-1", toSiteId: "SED-CC", commodity: "NFI", qty: 5 } });
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/custody/);
  });
  it("rejects zone entry at Yellow without a waiver, then allows it with one", () => {
    const st = fresh("YELLOW");
    const bad = applyAction(st, { type: "DISPATCH", actor: "N1", payload: { fromSiteId: "CRM-ACA", toSiteId: "ACA-01", commodity: "WAT", qty: 2 } });
    expect(bad.ok).toBe(false);
    expect(bad.reason).toMatch(/waiver/);
    applyAction(st, { type: "ISSUE_WAIVER", actor: "G4" });
    const good = applyAction(st, { type: "DISPATCH", actor: "N1", payload: { fromSiteId: "CRM-ACA", toSiteId: "ACA-01", commodity: "WAT", qty: 2 } });
    expect(good.ok).toBe(true);
  });
  it("only G1 may override the color; other roles are rejected (R11)", () => {
    const st = initGame(scn);
    const bad = applyAction(st, { type: "OVERRIDE_COLOR", actor: "N1", payload: { color: "YELLOW" } });
    expect(bad.ok).toBe(false);
    expect(bad.reason).toMatch(/G1/);
    expect(st.color).toBe("BLUE"); // unchanged
    const good = applyAction(st, { type: "OVERRIDE_COLOR", actor: "G1", payload: { color: "YELLOW" } });
    expect(good.ok).toBe(true);
    expect(st.color).toBe("YELLOW");
  });
  it("rejects dispatch into the impact zone at Red", () => {
    const st = fresh("RED");
    const r = applyAction(st, { type: "DISPATCH", actor: "N1", payload: { fromSiteId: "CRM-ACA", toSiteId: "ACA-01", commodity: "WAT", qty: 2 } });
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/Red/);
  });
  it("logs one REJECTED per (actor, reason, color) even when retried (R13)", () => {
    const st = fresh("RED");
    const a = { type: "DISPATCH" as const, actor: "N1", payload: { fromSiteId: "CRM-ACA", toSiteId: "ACA-01", commodity: "WAT", qty: 2 } };
    for (let i = 0; i < 5; i++) expect(applyAction(st, a).ok).toBe(false); // retried every tick
    expect(st.log.filter((e) => e.type === "REJECTED" && e.actor === "N1").length).toBe(1);
  });
});

describe("test 14 · a state checkpoint round-trips for restart resume (R62)", () => {
  it("serialize → JSON → deserialize restores color, log, issues, Sets, Maps, and schedule", () => {
    const st = initGame(scn);
    advanceTo(st, gameTof(-40));                                  // some scheduled colors fire
    seedDiscrepancyDemo(st);                                      // a shipment + open issue
    applyAction(st, { type: "SECURE_WAREHOUSE", actor: "N1", payload: { siteId: "CRM-ACA" } });
    const round = deserializeState(scn, JSON.parse(JSON.stringify(serializeState(st))));
    expect(round.color).toBe(st.color);
    expect(round.t).toBe(st.t);
    expect(round.log.length).toBe(st.log.length);
    expect(round.issues.length).toBe(st.issues.length);
    expect(round.shipments.length).toBe(st.shipments.length);
    expect(round.securedWarehouses.has("CRM-ACA")).toBe(true);   // Set round-tripped
    expect([...round.roadStatus.entries()]).toEqual([...st.roadStatus.entries()]); // Map round-tripped
    // the restored schedule keeps driving the clock identically
    advanceTo(st, st.t + 30); advanceTo(round, round.t + 30);
    expect(round.color).toBe(st.color);
    expect(round.log.length).toBe(st.log.length);
  });
});

describe("test 6b · the EOC may step the signal down, and the ledger agrees (R57)", () => {
  const lastColor = (st: GameState) => [...st.log].reverse().find((e) => e.type === "OVERRIDE_COLOR" || e.type === "COLOR");
  it("OVERRIDE_COLOR to a lower stage actually steps down; signal and ledger match", () => {
    const st = initGame(scn);
    applyAction(st, { type: "OVERRIDE_COLOR", actor: "G1", payload: { color: "ORANGE" } });
    expect(st.color).toBe("ORANGE");
    const r = applyAction(st, { type: "OVERRIDE_COLOR", actor: "G1", payload: { color: "GREEN" } });
    expect(r.ok).toBe(true);
    expect(st.color).toBe("GREEN");                       // the signal really stepped down
    expect((lastColor(st)!.payload as any).color).toBe("GREEN"); // the ledger agrees with /api/game
  });
  it("a no-op override (already at that color) is an error and logs nothing", () => {
    const st = initGame(scn);
    applyAction(st, { type: "OVERRIDE_COLOR", actor: "G1", payload: { color: "YELLOW" } });
    const before = st.log.length;
    const r = applyAction(st, { type: "OVERRIDE_COLOR", actor: "G1", payload: { color: "YELLOW" } });
    expect(r.ok).toBe(false);
    expect(st.log.length).toBe(before);                   // no ledger entry for a change that didn't happen
    expect(st.color).toBe("YELLOW");
  });
});
