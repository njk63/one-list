// Role-page data: everything a role page shows is pulled from the live game
// snapshot filtered to this entity (MERGE-PLAN "Content is pulled, not written").
// `actionItems` is the single source for the nav badges and Home's "Needs your
// action"; it is a pure function of (snap, seat) so it can be unit-tested per role.
import { groupOf, type RoleGroup } from "@one-list/shared";
import type { ModuleId } from "./modules";

const ORDER = ["BLUE", "GREEN", "YELLOW", "ORANGE", "RED", "AFTER"];
const nextColor = (c: string) => ORDER[Math.min(ORDER.length - 1, ORDER.indexOf(c) + 1)];
const STAGE_NAME: Record<string, string> = { BLUE: "Blue", GREEN: "Green", YELLOW: "Yellow", ORANGE: "Orange", RED: "Red", AFTER: "After" };

// Where an action came from, shown on each row (MERGE-PLAN Role Page Pattern 5).
// "platform_raised" is an exception the engine opened (an Issue); "platform" is a
// standing commitment the platform fires. They read differently in the source tag.
export type Source = "entity" | "ai" | "platform" | "platform_raised";
// One primary engine action a row's button fires (always as this entity).
export interface RowAction { label: string; type: string; payload?: any; variant?: "primary" | "ghost" | "danger"; }
export interface ActionItem {
  id: string; module: ModuleId; title: string; source: Source; from?: string;
  deadline?: string; actions: RowAction[];
}

const mySites = (snap: any, seat: string): Set<string> =>
  new Set((snap?.sites ?? []).filter((s: any) => s.role === seat).map((s: any) => s.id));
const siteName = (snap: any, id: string) => ((snap?.sites ?? []).find((s: any) => s.id === id)?.name ?? id).replace(/\s*·\s*/g, " ");
const COMMODITY: Record<string, string> = { WAT: "water", FOD: "food", HYG: "hygiene kits", NFI: "tarps", GEN: "generators", SAW: "chainsaws" };
const qtyWords = (c: string, q: number) => `${q} ${COMMODITY[c] ?? c}`;
const i_short = (t: string) => t === "shortfall" || t === "uncovered_need";

// The one list every role page reads from. Only the entity's OWN open records.
export function actionItems(snap: any, seat: string): ActionItem[] {
  if (!snap?.frame) return [];
  const group = groupOf(seat) ?? "ngo";
  const color = snap.frame.color as string;
  const out: ActionItem[] = [];

  // Real deadline times (R54): game-time → H-minus, and the next color's open time.
  const startH = (snap.frame.hMinus ?? 0) - (snap.clock?.t ?? 0);
  const hStr = (h: number) => "H" + (h > 0 ? "+" : "") + Math.round(h);
  const atH = (gameT: number) => hStr(gameT + startH);
  const nextColorRound = (snap.rounds ?? []).find((x: any) => x.color === nextColor(color));
  const nextOpenH = nextColorRound ? hStr(nextColorRound.opensAtH) : null; // opensAtH is already H-minus

  // Requests addressed to me (grant/deny). Permits vs other modules by type.
  for (const r of (snap.requests ?? []).filter((x: any) => x.to === seat && x.status === "open")) {
    const module: ModuleId = ["waiver", "crew_pass", "escort"].includes(r.type) ? "permits" : "requests";
    const when = r.deadlineT != null ? `Auto-adopts at ${atH(r.deadlineT)}` : "Auto-adopts";
    out.push({
      id: r.id, module, title: r.text || `${r.type.replace("_", " ")} request from ${r.from}`,
      source: "entity", from: r.from, deadline: `${when}${r.defaultIfUnanswered ? `: ${r.defaultIfUnanswered}` : ""}`,
      actions: [
        { label: "Approve", type: "ANSWER_REQUEST", payload: { id: r.id, decision: "grant" }, variant: "primary" },
        { label: "Deny", type: "ANSWER_REQUEST", payload: { id: r.id, decision: "deny" }, variant: "ghost" },
      ],
    });
  }

  if (group === "government") {
    // Approve the AI needs draft until approved.
    if (!snap.frame.needsApproved)
      out.push({ id: "approve-needs", module: "needs", title: "Approve the AI-drafted needs list", source: "ai",
        deadline: nextOpenH ? `Unreviewed lines auto-adopt at ${nextOpenH}` : "Unreviewed lines auto-adopt at their deadline",
        actions: [{ label: "Review and approve", type: "APPROVE_NEEDS", variant: "primary" }] });
    // Allocate open offers to uncovered shelters (one row per open offer).
    for (const o of (snap.offers ?? []).filter((x: any) => x.status === "open")) {
      const uncovered = (snap.frame.shelters ?? []).find((s: any) => s.coverage < 0.999);
      out.push({ id: `offer-${o.id}`, module: "needs", title: `Allocate ${qtyWords(o.commodity, o.qty)} offered by ${o.company}`,
        source: "entity", from: o.company,
        actions: uncovered ? [{ label: "Allocate offer", type: "ALLOCATE_OFFER", payload: { offerId: o.id, toSiteId: uncovered.id }, variant: "primary" }] : [] });
    }
  }

  if (group === "company") {
    // Respond to standing commitments due at this color (or the next).
    for (const p of (snap.pledges ?? []).filter((x: any) => x.company === seat && x.status === "filed" && (x.releaseColor === color || x.releaseColor === nextColor(color)))) {
      out.push({ id: `commit-${p.id}`, module: "needs",
        title: `Respond: ${qtyWords(p.commodity, p.qty)} to ${siteName(snap, p.toSiteId)} (due ${STAGE_NAME[p.releaseColor]})`,
        source: "platform", deadline: nextOpenH ? `Fires as signed at ${nextOpenH} if no response` : `Fires as signed at ${STAGE_NAME[p.releaseColor]}'s deadline`,
        actions: [
          { label: "Meet", type: "COMMIT_RESPONSE", payload: { pledgeId: p.id, response: "meet" }, variant: "primary" },
          { label: "Partial", type: "COMMIT_RESPONSE", payload: { pledgeId: p.id, response: "partial", qty: Math.round(p.qty * 0.6), reason: "fleet short" }, variant: "ghost" },
          { label: "Cannot", type: "COMMIT_RESPONSE", payload: { pledgeId: p.id, response: "cannot", reason: "stock pulled" }, variant: "ghost" },
        ] });
    }
    // Capacity-clause recall choice (only the recalled company, while pending).
    const d = snap.recallDecision;
    if (d && !d.resolved && d.role === seat)
      out.push({ id: "recall", module: "needs", title: `Capacity clause: cancel ${d.targetUnits} units of undispatched generators/tarps (choose which)`,
        source: "platform", deadline: d.deadlineT != null ? `Auto-adopts proportionally at ${atH(d.deadlineT)}` : "Auto-adopts proportionally at its deadline",
        actions: [{ label: "Choose in Needs & Commitments", type: "_goto", payload: { module: "needs" }, variant: "primary" }] });
  }

  if (group === "ngo") {
    // Two-party receipt for arrivals at my sites.
    for (const sh of (snap.shipments ?? []).filter((s: any) => s.status === "arrived" && s.receivedQty == null && mySites(snap, seat).has(s.to))) {
      out.push({ id: `recv-${sh.id}`, module: "logistics", title: `Log receipt: ${qtyWords(sh.commodity, sh.qty)} arrived at ${siteName(snap, sh.to)}`,
        source: "entity", from: sh.ownerRole, deadline: "No receipt within grace → delivered, unverified",
        actions: [
          { label: "Accept", type: "LOG_RECEIPT", payload: { shipmentId: sh.id, receivedQty: sh.qty, accept: true }, variant: "primary" },
          { label: "Reject", type: "LOG_RECEIPT", payload: { shipmentId: sh.id, receivedQty: sh.qty, accept: false, reason: "unsuitable" }, variant: "ghost" },
        ] });
    }
  }

  // Open issues assigned to this entity are exceptions and belong in "Needs your
  // action" (exceptions first; R53). Issues of the same kind collapse into one row
  // with one role-appropriate action (R55), so the badge stays a single count that
  // matches the "open issues" KPI (both read issueRows).
  out.push(...issueRows(snap, seat));

  return out;
}

// Shelter name without the "Shelter · " prefix, for the grouped shortfall summary.
const shelterShortName = (name: string) => (name || "").replace(/^Shelter\s*·\s*/, "").replace(/\s*·\s*/g, " ");
const ISSUE_KIND_LABEL: Record<string, string> = {
  shortfall: "pledge shortfalls", discrepancy: "disputed deliveries", blocked_road: "blocked roads",
  duplicate: "duplicate records", capacity_recall: "capacity recalls", overdue: "overdue items",
};
// One-line summary when several issues of the same kind collapse to a single row.
function issueGroupTitle(kind: string, list: any[], snap: any): string {
  const n = list.length;
  if (kind === "uncovered_need") {
    const shelters = snap?.frame?.shelters ?? [];
    const lowest = list
      .map((i: any) => shelters.find((s: any) => s.id === i.site))
      .filter(Boolean)
      .sort((a: any, b: any) => a.coverage - b.coverage)
      .slice(0, 3)
      .map((s: any) => `${shelterShortName(s.name)} ${Math.round(s.coverage * 100)}%`);
    return lowest.length ? `${n} shelters still short. Lowest: ${lowest.join(", ")}` : `${n} shelters still short`;
  }
  return `${n} ${ISSUE_KIND_LABEL[kind] ?? "issues"} need your attention`;
}

// Open issues assigned to this entity, grouped one row per kind (R55). Exported so
// the "open issues assigned to you" KPI counts the same rows the list shows.
export function issueRows(snap: any, seat: string): ActionItem[] {
  const group = groupOf(seat) ?? "ngo";
  const mine = (snap?.issues ?? []).filter((x: any) => x.owners?.includes(seat) && x.status === "open");
  const byKind = new Map<string, any[]>();
  for (const i of mine) { const arr = byKind.get(i.type) ?? []; arr.push(i); byKind.set(i.type, arr); }
  const rows: ActionItem[] = [];
  for (const [kind, list] of byKind) {
    const delivery = kind === "discrepancy" || kind === "blocked_road";
    const module: ModuleId = delivery ? "logistics" : "needs";
    const actions: RowAction[] = (group === "retail_association" && i_short(kind))
      ? [{ label: "Propose reassignment to the EOC", type: "POST_REQUEST", payload: { to: "G1", type: "reallocation", text: list[0].text }, variant: "primary" }]
      : [{ label: delivery ? "Open in Logistics" : "Open in Needs & Commitments", type: "_goto", payload: { module }, variant: "primary" }];
    rows.push(list.length === 1
      ? { id: `issue-${list[0].id}`, module, title: list[0].text, source: "platform_raised", actions }
      : { id: `issues-${kind}`, module, title: issueGroupTitle(kind, list, snap), source: "platform_raised", actions });
  }
  return rows;
}

export interface RoleView { seat: string; group: RoleGroup; counts: Record<ModuleId, number>; totalActions: number; }
export function roleView(snap: any, seat: string): RoleView {
  const group = groupOf(seat) ?? "ngo";
  const items = actionItems(snap, seat);
  const counts: Record<ModuleId, number> = { home: 0, forecast: 0, needs: 0, logistics: 0, permits: 0, requests: 0, contacts: 0 };
  for (const it of items) counts[it.module] = (counts[it.module] ?? 0) + 1;
  counts.home = items.length;
  return { seat, group, counts, totalActions: items.length };
}

// ── KPIs: one row of four values, with "today" where it applies (Pattern 6) ────
export interface Kpi { label: string; value: string; today?: string; }
const pct = (n: number) => `${Math.round((n ?? 0) * 100)}%`;
export function kpis(snap: any, seat: string): Kpi[] {
  const f = snap?.frame; if (!f) return [];
  const group = groupOf(seat) ?? "ngo";
  const sc = snap.scores ?? {}, today = snap.today ?? {};
  const shelters = f.shelters ?? [];
  const short = shelters.filter((s: any) => s.coverage < 0.999).length;
  const myPledges = (snap.pledges ?? []).filter((p: any) => p.company === seat);
  const myReleased = myPledges.filter((p: any) => p.status === "released").length;
  const openIssues = issueRows(snap, seat).length; // grouped rows, so it matches the list (R55)
  if (group === "government") return [
    { label: "shelter needs met before landfall", value: pct(sc.shelterNeedsMetBeforeLandfall), today: pct(today.shelterNeedsMetBeforeLandfall) },
    { label: "shelters still short", value: String(short) },
    { label: "trucks stranded in the core", value: String(sc.trucksStranded ?? 0), today: String(today.trucksStranded ?? 0) },
    { label: "open issues assigned to you", value: String(openIssues) },
  ];
  if (group === "company") return [
    { label: "your pledges released", value: `${myReleased}/${myPledges.length}` },
    { label: "your offers open", value: String((snap.offers ?? []).filter((o: any) => o.company === seat && o.status === "open").length) },
    { label: "shelter needs met before landfall", value: pct(sc.shelterNeedsMetBeforeLandfall) },
    { label: "open issues assigned to you", value: String(openIssues) },
  ];
  if (group === "retail_association") return [
    { label: "shortfalls across members", value: String((snap.issues ?? []).filter((i: any) => i.type === "shortfall" && i.status === "open").length) },
    { label: "offers open", value: String((snap.offers ?? []).filter((o: any) => o.status === "open").length) },
    { label: "shelter needs met before landfall", value: pct(sc.shelterNeedsMetBeforeLandfall) },
    { label: "pledges released on time", value: pct(sc.pledgesKept) },
  ];
  // NGO
  const incoming = (snap.shipments ?? []).filter((s: any) => s.status === "in_transit").length;
  const toLog = (snap.shipments ?? []).filter((s: any) => s.status === "arrived" && s.receivedQty == null && mySites(snap, seat).has(s.to)).length;
  return [
    { label: "incoming deliveries", value: String(incoming) },
    { label: "shelters still short", value: String(short) },
    { label: "receipts to log", value: String(toLog) },
    { label: "open issues assigned to you", value: String(openIssues) },
  ];
}

// ── Role-specific table (Pattern 7) ───────────────────────────────────────────
export interface TableSpec { title: string; head: string[]; rows: string[][]; }
export function roleTable(snap: any, seat: string): TableSpec {
  const f = snap?.frame; const group = groupOf(seat) ?? "ngo";
  if (group === "company") {
    const rows = (snap?.pledges ?? []).filter((p: any) => p.company === seat).map((p: any) => [
      qtyWords(p.commodity, p.qty), siteName(snap, p.toSiteId), STAGE_NAME[p.releaseColor], p.status,
    ]);
    return { title: "Your pledges and shipments", head: ["Item", "To", "Due", "Status"], rows };
  }
  if (group === "retail_association") {
    const rows = (snap?.issues ?? []).filter((i: any) => i.type === "shortfall" && i.status === "open").map((i: any) => [i.text]);
    return { title: "Shortfalls across members", head: ["Shortfall"], rows };
  }
  if (group === "ngo") {
    const sites = mySites(snap, seat);
    const rows = (f?.shelters ?? []).filter((s: any) => s.coverage < 0.999).map((s: any) => [
      (s.name || "").replace(/\s*·\s*/g, " "), `${Math.round(s.coverage * 100)}%`,
    ]);
    const incoming = (snap?.shipments ?? []).filter((s: any) => sites.has(s.to) && s.status === "in_transit");
    return { title: "Incoming deliveries and your shelters", head: ["Shelter", "Covered"], rows: rows.length ? rows : incoming.map((s: any) => [siteName(snap, s.to), "in transit"]) };
  }
  // government
  const rows = (f?.shelters ?? []).filter((s: any) => s.coverage < 0.999).map((s: any) => [
    (s.name || "").replace(/\s*·\s*/g, " "), `${Math.round(s.coverage * 100)}%`,
  ]);
  return { title: "Shelters still short", head: ["Shelter", "Covered"], rows };
}

// ── "Since you last looked" (Pattern 4) ───────────────────────────────────────
const EVENT_MODULE: Record<string, ModuleId> = {
  COLOR: "forecast", OVERRIDE_COLOR: "forecast", HOLD_COLOR: "forecast", RELEASE_HOLD: "forecast",
  PLEDGE_RELEASED: "needs", OFFER: "needs", COMMIT_RESPONSE: "needs", APPROVE_NEEDS: "needs",
  DISPATCH: "logistics", ARRIVED: "logistics", RECEIPT: "logistics",
  REQUEST: "requests", REQUEST_ANSWER: "permits", ISSUE: "needs",
};
export function sinceDigest(snap: any, seat: string, fmt: (e: any) => string): { module: ModuleId; text: string }[] {
  // lastLooked[seat] is the log length at this entity's previous visit; everything
  // after it is "new since you last looked". The server marks it on each visit.
  const since = (snap?.lastLooked ?? {})[seat] ?? (snap?.logLen ?? 0);
  const recent = (snap?.log ?? []).slice(Math.max(0, since));
  return recent.slice(-8).reverse()
    .filter((e: any) => e.type !== "RECORD")
    .map((e: any) => ({ module: EVENT_MODULE[e.type] ?? "home", text: fmt(e) }));
}

// ── "Live from partners" (Pattern 9) — recent records from other entities ──────
export function partners(snap: any, seat: string, fmt: (e: any) => string): string[] {
  return (snap?.log ?? []).filter((e: any) => e.actor !== seat && e.actor !== "ENGINE" && e.actor !== "CONTROL")
    .slice(-8).reverse().map(fmt).slice(0, 6);
}
// Structured version for the role page: each row carries its verification badge,
// time (H-minus), and where it came from (R44).
export interface PartnerRow { text: string; badge: string; time: string; source: string; }
export function partnersRich(
  snap: any, seat: string, fmt: (e: any) => string, badgeOf: (e: any) => string, roleName: (a: string) => string,
): PartnerRow[] {
  const startH = (snap?.frame?.hMinus ?? 0) - (snap?.clock?.t ?? 0);
  return (snap?.log ?? [])
    .filter((e: any) => e.actor !== seat && e.actor !== "ENGINE" && e.actor !== "CONTROL")
    .slice(-10).reverse().slice(0, 6)
    .map((e: any) => {
      const h = Math.round(e.t + startH);
      return { text: fmt(e), badge: badgeOf(e), time: "H" + (h > 0 ? "+" : "") + h, source: roleName(e.actor) };
    });
}

// Shelters still short, with coverage and the commodity they are most short of (R44).
export interface ShelterRow { name: string; coverage: number; shortOf: string; }
export function sheltersShort(snap: any, seat: string, limitToMine = false): ShelterRow[] {
  const sites = limitToMine ? mySites(snap, seat) : null;
  return (snap?.frame?.shelters ?? [])
    .filter((s: any) => s.coverage < 0.999 && (!sites || sites.has(s.id)))
    .map((s: any) => ({ name: (s.name || "").replace(/\s*·\s*/g, " "), coverage: s.coverage, shortOf: s.short ? (COMMODITY[s.short] ?? s.short) : "supplies" }));
}

// Hours until the next color opens, for the alert band "Red in about N h" line (R44).
export function nextColorEta(snap: any): { color: string; inH: number } | null {
  const f = snap?.frame; if (!f) return null;
  const nc = nextColor(f.color); if (nc === f.color) return null;
  const startH = (f.hMinus ?? 0) - (snap?.clock?.t ?? 0);
  const round = (snap?.rounds ?? []).find((r: any) => r.color === nc);
  if (!round) return null;
  const inH = Math.round(round.opensAtH - (f.t + startH)); // opensAtH is in H-minus terms
  return { color: STAGE_NAME[nc] ?? nc, inH: Math.max(0, inH) };
}

// ── "Next N hours" (Pattern 10) — the entity's own open items due before the next
// color, then what the next color sets off automatically. Non-empty for any role,
// including those with no pledges (government, retail association) (R45).
export function nextHours(snap: any, seat: string): { now: string[]; nextColorSets: string[] } {
  const f = snap?.frame; const color = f?.color ?? "BLUE";
  const group = groupOf(seat) ?? "ngo";
  const nc = nextColor(color);
  const now: string[] = [];

  // Requests to answer before the next color.
  for (const r of (snap?.requests ?? []).filter((x: any) => x.to === seat && x.status === "open"))
    now.push(`Answer ${r.from}'s ${r.type.replace("_", " ")} request${r.deadlineT != null ? " before it auto-adopts" : ""}`);
  // Government: approve the AI needs draft before its deadline.
  if (group === "government" && f && !f.needsApproved)
    now.push("Approve the AI needs list before unreviewed lines auto-adopt");
  // My commitments due at this color.
  for (const p of (snap?.pledges ?? []).filter((x: any) => (x.company === seat || x.receiver === seat) && x.releaseColor === color && x.status === "filed"))
    now.push(`${qtyWords(p.commodity, p.qty)} to ${siteName(snap, p.toSiteId)} due now`);
  // NGO: arrivals to log a receipt for.
  for (const sh of (snap?.shipments ?? []).filter((s: any) => s.status === "arrived" && s.receivedQty == null && mySites(snap, seat).has(s.to)))
    now.push(`Log the receipt for ${qtyWords(sh.commodity, sh.qty)} at ${siteName(snap, sh.to)}`);

  // What the next color sets off automatically.
  const nextColorSets: string[] = [];
  for (const p of (snap?.pledges ?? []).filter((x: any) => (x.company === seat || x.receiver === seat) && x.releaseColor === nc))
    nextColorSets.push(`${qtyWords(p.commodity, p.qty)} to ${siteName(snap, p.toSiteId)} fires at ${STAGE_NAME[nc]}`);
  const TRIGGER: Record<string, string> = {
    YELLOW: "Waivers switch on; goods move into coastal warehouses",
    ORANGE: "Finish shelter deliveries; hold everything else outside the zone",
    RED: "Zone entry closes; trucks hold outside the core",
    AFTER: "Recovery begins: deliver and verify water, food, power, then debris",
  };
  if (nc !== color) nextColorSets.push(TRIGGER[nc] ?? `Commitments for ${STAGE_NAME[nc]} become due`);
  return { now, nextColorSets };
}
