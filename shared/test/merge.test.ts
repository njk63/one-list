// MERGE-PLAN engine additions (step 1): Requests with a default-on-timeout, a G1
// color hold, per-owner draft review, and the server permission predicate.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadScenario } from "../src/scenario.js";
import { initGame, advanceTo, applyAction } from "../src/game/engine.js";
import { canActAs, JOINABLE_IDS } from "../src/roles.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const scn = loadScenario(JSON.parse(readFileSync(join(ROOT, "data", "scenario-delta26.json"), "utf8")));
const fresh = () => initGame(scn);
const gameTof = (h: number) => h - scn.clock.startH; // H-76 → 0

describe("Requests (addition 1)", () => {
  it("a request with no answer auto-adopts its default at the deadline", () => {
    const st = fresh();
    applyAction(st, { type: "POST_REQUEST", actor: "P4", payload: { to: "G1", type: "reallocation", windowH: 4, text: "move an offer", defaultIfUnanswered: "auto-adopted (granted)" } });
    expect(st.requests).toHaveLength(1);
    expect(st.requests[0].status).toBe("open");
    advanceTo(st, gameTof(scn.clock.startH) + 5); // past the 4 h deadline
    expect(st.requests[0].status).toBe("auto_adopted");
  });

  it("only the recipient (or Control) may answer; a stranger is rejected", () => {
    const st = fresh();
    applyAction(st, { type: "POST_REQUEST", actor: "G4", payload: { to: "G1", type: "waiver", text: "early waiver" } });
    const id = st.requests[0].id;
    expect(applyAction(st, { type: "ANSWER_REQUEST", actor: "N1", payload: { id, decision: "grant" } }).ok).toBe(false);
    expect(st.requests[0].status).toBe("open");
    expect(applyAction(st, { type: "ANSWER_REQUEST", actor: "G1", payload: { id, decision: "grant" } }).ok).toBe(true);
    expect(st.requests[0].status).toBe("granted");
  });
});

describe("Color hold (addition 3)", () => {
  it("only the EOC (G1) can hold; a company is rejected", () => {
    const st = fresh();
    expect(applyAction(st, { type: "HOLD_COLOR", actor: "P1" }).ok).toBe(false);
    expect(st.heldColor).toBeNull();
    expect(applyAction(st, { type: "HOLD_COLOR", actor: "G1" }).ok).toBe(true);
    expect(st.heldColor).toBe("BLUE");
  });

  it("a hold pauses automatic advance; releasing it catches up", () => {
    const st = fresh();
    advanceTo(st, gameTof(-40)); // YELLOW opens
    expect(st.color).toBe("YELLOW");
    applyAction(st, { type: "HOLD_COLOR", actor: "G1" });
    advanceTo(st, gameTof(-20) + 1); // ORANGE would open — but we are held
    expect(st.color).toBe("YELLOW");
    expect(st.heldPendingColor).toBe("ORANGE");
    applyAction(st, { type: "RELEASE_HOLD", actor: "G1" });
    expect(st.color).toBe("ORANGE");
    expect(st.heldColor).toBeNull();
  });
});

describe("Per-owner draft review (addition 2)", () => {
  it("an owner can flag its AI needs lines with a note", () => {
    const st = fresh();
    applyAction(st, { type: "REVIEW_NEEDS", actor: "N1", payload: { decision: "flag", note: "shelter list is short" } });
    expect(st.needsReview.N1.decision).toBe("flagged");
    expect(st.needsReview.N1.note).toBe("shelter list is short");
  });
});

describe("Server permission predicate", () => {
  it("an entity may act only as itself", () => {
    expect(canActAs("P1", "P1")).toBe(true);
    expect(canActAs("P1", "P2")).toBe(false);
    expect(canActAs(null, "P1")).toBe(false);
  });
  it("the joinable entities are the 11 player seats (no Big Screen, no L1/L2)", () => {
    expect(JOINABLE_IDS).toEqual(["G1", "G4", "G3", "P1", "P2", "P3", "P4", "N1", "N2", "N3", "N4"]);
  });
});
