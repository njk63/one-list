// Acceptance test 1 (§15): scenario loads; a deliberately broken copy fails with
// readable errors.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadScenario } from "../src/scenario.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const raw = JSON.parse(readFileSync(join(ROOT, "data", "scenario-delta26.json"), "utf8"));

describe("scenario schema (test 1)", () => {
  it("loads the real Delta-26 scenario", () => {
    const s = loadScenario(raw);
    expect(s.meta.name).toBe("Hurricane Delta-26");
    expect(s.sites.length).toBeGreaterThan(20);
    expect(s.pledges.length).toBeGreaterThan(10);
  });

  it("rejects a broken copy with a readable, field-listing error", () => {
    const broken = structuredClone(raw);
    broken.forecast.track = []; // violates .min(2)
    delete broken.meta.badge; // missing required field
    broken.pledges[0].toSiteId = "NOPE"; // dangling reference
    expect(() => loadScenario(broken)).toThrow(/Invalid scenario/);
    try { loadScenario(broken); } catch (e) {
      const msg = (e as Error).message;
      expect(msg).toMatch(/forecast\.track|meta\.badge/);
    }
  });

  it("flags dangling pledge references", () => {
    const broken = structuredClone(raw);
    broken.pledges[2].fromSiteId = "GHOST-DC";
    expect(() => loadScenario(broken)).toThrow(/GHOST-DC not a site/);
  });
});
