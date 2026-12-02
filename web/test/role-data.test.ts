// MERGE-PLAN step 3 test: for every player entity, Home's "Needs your action"
// (actionItems) must contain only that entity's own open records, and offer only
// the actions its role is allowed. Built on a synthetic snapshot.
import { describe, it, expect } from "vitest";
import { actionItems, nextHours, kpis } from "../src/role/data";
import { JOINABLE_IDS, groupOf, type RoleGroup } from "@one-list/shared";

// A snapshot that seeds one open record for several different entities at once.
const snap = {
  frame: { color: "ORANGE", category: 4, hMinus: -20, needsApproved: false, held: false,
    shelters: [{ id: "ACA-01", name: "Shelter · Ciudad Renacimiento", coverage: 0.4 }] },
  scores: { shelterNeedsMetBeforeLandfall: 0.6, trucksStranded: 0, pledgesKept: 1 },
  today: { shelterNeedsMetBeforeLandfall: 0, trucksStranded: 0 },
  sites: [
    { id: "ACA-01", role: "G2", kind: "shelter" },
    { id: "CRM-ACA", role: "N1", kind: "warehouse" },
    { id: "BAMX-ACA", role: "N2", kind: "warehouse" },
  ],
  pledges: [
    { id: "PL1", company: "P1", receiver: "N1", commodity: "GEN", qty: 60, toSiteId: "ACA-01", releaseColor: "ORANGE", status: "filed" },
    { id: "PL2", company: "P2", receiver: "N1", commodity: "WAT", qty: 40, toSiteId: "ACA-01", releaseColor: "ORANGE", status: "filed" },
  ],
  offers: [{ id: "O1", company: "P3", commodity: "WAT", qty: 20, status: "open" }],
  requests: [
    { id: "R1", type: "waiver", from: "P1", to: "G4", text: "early waiver", status: "open", defaultIfUnanswered: "granted" },
    { id: "R2", type: "reallocation", from: "P4", to: "G1", text: "move an offer", status: "open", defaultIfUnanswered: "granted" },
  ],
  issues: [{ id: "I1", type: "shortfall", owners: ["P4", "G1"], status: "open", text: "shortfall on water" }],
  shipments: [
    { id: "S1", ownerRole: "P2", commodity: "WAT", qty: 40, to: "CRM-ACA", status: "arrived", receivedQty: null },
    { id: "S2", ownerRole: "P2", commodity: "FOD", qty: 10, to: "BAMX-ACA", status: "arrived", receivedQty: null },
  ],
  recallDecision: null, log: [], lastLooked: {}, logLen: 0,
  bulletins: [],
};

// Action types each role group is allowed to fire from Home (plus the _goto helper).
const ALLOWED: Record<RoleGroup, string[]> = {
  government: ["ANSWER_REQUEST", "APPROVE_NEEDS", "ALLOCATE_OFFER", "_goto"],
  company: ["COMMIT_RESPONSE", "ANSWER_REQUEST", "_goto"],
  retail_association: ["POST_REQUEST", "ANSWER_REQUEST", "_goto"],
  ngo: ["LOG_RECEIPT", "ANSWER_REQUEST", "_goto"],
  big_screen: [],
};

describe("actionItems · only your own records, only your allowed actions", () => {
  for (const seat of JOINABLE_IDS) {
    it(`${seat} gets only its own items with allowed actions`, () => {
      const items = actionItems(snap, seat);
      const group = groupOf(seat)!;
      for (const it of items) {
        // every action type must be allowed for this role
        for (const a of it.actions) expect(ALLOWED[group]).toContain(a.type);
        // a request item must be addressed to this seat
        if (it.id.startsWith("R") && it.id.length <= 3) {
          const req = snap.requests.find((r) => it.id === r.id);
          if (req) expect(req.to).toBe(seat);
        }
      }
    });
  }

  it("a request is actionable only by its recipient", () => {
    expect(actionItems(snap, "G4").some((i) => i.id === "R1")).toBe(true);  // waiver → G4
    expect(actionItems(snap, "G1").some((i) => i.id === "R1")).toBe(false);
    expect(actionItems(snap, "G1").some((i) => i.id === "R2")).toBe(true);  // reallocation → G1
  });

  it("a company responds to its own pledge, not another company's", () => {
    expect(actionItems(snap, "P1").some((i) => i.id === "commit-PL1")).toBe(true);
    expect(actionItems(snap, "P2").some((i) => i.id === "commit-PL1")).toBe(false);
    expect(actionItems(snap, "P2").some((i) => i.id === "commit-PL2")).toBe(true);
  });

  it("an NGO logs receipts only for arrivals at its own sites", () => {
    expect(actionItems(snap, "N1").some((i) => i.id === "recv-S1")).toBe(true);  // CRM-ACA is N1's
    expect(actionItems(snap, "N1").some((i) => i.id === "recv-S2")).toBe(false); // BAMX-ACA is N2's
    expect(actionItems(snap, "N2").some((i) => i.id === "recv-S2")).toBe(true);
  });

  it("only the government approves the AI needs draft and allocates offers", () => {
    expect(actionItems(snap, "G1").some((i) => i.id === "approve-needs")).toBe(true);
    expect(actionItems(snap, "P1").some((i) => i.id === "approve-needs")).toBe(false);
    expect(actionItems(snap, "G1").some((i) => i.actions.some((a) => a.type === "ALLOCATE_OFFER"))).toBe(true);
    expect(actionItems(snap, "P1").some((i) => i.actions.some((a) => a.type === "ALLOCATE_OFFER"))).toBe(false);
  });

  it("the Retail Association proposes a reassignment for a member shortfall", () => {
    expect(actionItems(snap, "P4").some((i) => i.actions.some((a) => a.type === "POST_REQUEST"))).toBe(true);
  });
});

describe("Seeded state: expected non-empty items per role + no cross-entity leak (R47)", () => {
  // At this fixed seeded state, each of these entities has a specific open item.
  it("Government (G1) is asked to approve the AI needs list", () => {
    expect(actionItems(snap, "G1").map((i) => i.id)).toContain("approve-needs");
  });
  it("Home Depot (P1) is asked to answer its own pledge", () => {
    const it = actionItems(snap, "P1").find((x) => x.id === "commit-PL1");
    expect(it).toBeTruthy();
    expect(it!.actions.map((a) => a.type)).toContain("COMMIT_RESPONSE");
  });
  it("Cruz Roja (N1) is asked to log a receipt for an arrival at its site", () => {
    const it = actionItems(snap, "N1").find((x) => x.id === "recv-S1");
    expect(it).toBeTruthy();
    expect(it!.actions.map((a) => a.type)).toContain("LOG_RECEIPT");
  });
  it("CENACED (P4) is offered to propose a reassignment for a member shortfall", () => {
    expect(actionItems(snap, "P4").some((i) => i.actions.some((a) => a.type === "POST_REQUEST"))).toBe(true);
  });

  // No item ever belongs to another entity: check the underlying record's owner.
  it("every item for every entity belongs to that entity", () => {
    const pledgeOwner = (id: string) => snap.pledges.find((p) => `commit-${p.id}` === id)?.company;
    const reqTo = (id: string) => snap.requests.find((r) => r.id === id)?.to;
    const shipSiteRole = (id: string) => {
      const sh = snap.shipments.find((s) => `recv-${s.id}` === id);
      return sh ? snap.sites.find((s) => s.id === sh.to)?.role : undefined;
    };
    const issueOwners = (id: string) => snap.issues.find((i) => `issue-${i.id}` === id)?.owners;
    for (const seat of JOINABLE_IDS) {
      const group = groupOf(seat)!;
      for (const it of actionItems(snap, seat)) {
        if (it.id.startsWith("commit-")) expect(pledgeOwner(it.id)).toBe(seat);
        else if (/^R\d+$/.test(it.id)) expect(reqTo(it.id)).toBe(seat);
        else if (it.id.startsWith("recv-")) expect(shipSiteRole(it.id)).toBe(seat);
        else if (it.id.startsWith("issue-")) expect(issueOwners(it.id)).toContain(seat);
        else if (it.id === "approve-needs") expect(group).toBe("government");
        else if (it.id.startsWith("offer-")) expect(group).toBe("government");
        else if (it.id === "recall") expect(group).toBe("company");
      }
    }
  });
});

describe("Open-issues KPI matches the issue rows in Needs your action (R53, R55)", () => {
  // "issue-" is a single issue; "issues-" is a grouped row (R55). The KPI counts rows.
  const issueRowCount = (seat: string) =>
    actionItems(snap, seat).filter((i) => i.id.startsWith("issue-") || i.id.startsWith("issues-")).length;

  it("every issue kind assigned to an entity is one row, and the KPI agrees", () => {
    for (const seat of ["G1", "P1", "N1"]) {
      const kpi = kpis(snap, seat).find((k) => k.label === "open issues assigned to you");
      expect(kpi).toBeTruthy();
      expect(Number(kpi!.value)).toBe(issueRowCount(seat));
    }
    // G1 owns the seeded shortfall issue, so it is a real action row.
    expect(actionItems(snap, "G1").some((i) => i.id === "issue-I1")).toBe(true);
  });

  it("many shelter shortfalls collapse to one row, and the KPI still agrees (R55)", () => {
    const multi = {
      ...snap,
      frame: {
        ...snap.frame,
        shelters: [
          { id: "ACA-01", name: "Shelter · Ciudad Renacimiento", coverage: 0.94 },
          { id: "TEC-01", name: "Shelter · Técpan de Galeana", coverage: 0.03 },
          { id: "SJ-01", name: "Shelter · San Jerónimo de Juárez", coverage: 0.04 },
          { id: "COY-01", name: "Shelter · Coyuca de Benítez", coverage: 0.39 },
        ],
      },
      issues: [
        { id: "U1", type: "uncovered_need", owners: ["G1", "P4"], status: "open", site: "ACA-01", text: "x" },
        { id: "U2", type: "uncovered_need", owners: ["G1", "P4"], status: "open", site: "TEC-01", text: "x" },
        { id: "U3", type: "uncovered_need", owners: ["G1", "P4"], status: "open", site: "SJ-01", text: "x" },
        { id: "U4", type: "uncovered_need", owners: ["G1", "P4"], status: "open", site: "COY-01", text: "x" },
      ],
    };
    const rows = actionItems(multi, "G1").filter((i) => i.id.startsWith("issue"));
    expect(rows.length).toBe(1); // one grouped row, not four
    expect(rows[0].source).toBe("platform_raised");
    // Lowest three, by coverage, named in the summary.
    expect(rows[0].title).toBe(
      "4 shelters still short. Lowest: Técpan de Galeana 3%, San Jerónimo de Juárez 4%, Coyuca de Benítez 39%",
    );
    const kpi = kpis(multi, "G1").find((k) => k.label === "open issues assigned to you");
    expect(Number(kpi!.value)).toBe(1);
  });
});

describe("Next hours ladder is non-empty for every role (R45)", () => {
  it("Government at Orange has both open items and what the next color sets off", () => {
    const l = nextHours(snap, "G1");
    expect(l.now.length).toBeGreaterThan(0);        // answer P4's request + approve the needs list
    expect(l.nextColorSets.length).toBeGreaterThan(0); // Red closes zone entry
  });
  it("a role with no pledges still gets what the next color triggers", () => {
    // Retail Association (P4) has no pledges but the next color always sets something off.
    expect(nextHours(snap, "P4").nextColorSets.length).toBeGreaterThan(0);
  });
});
