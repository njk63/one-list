// Role-page data: everything a role page shows is pulled from the live game
// snapshot filtered to this entity (MERGE-PLAN "Content is pulled, not written").
// Step 2 provides per-module "needs your action" counts for the nav badges; step 3
// reuses actionItems() for Home's "Needs your action" list.
import { groupOf, type RoleGroup } from "@one-list/shared";
import type { ModuleId } from "./modules";

const ORDER = ["BLUE", "GREEN", "YELLOW", "ORANGE", "RED", "AFTER"];
const nextColor = (c: string) => ORDER[Math.min(ORDER.length - 1, ORDER.indexOf(c) + 1)];

export interface RoleView {
  seat: string;
  group: RoleGroup;
  counts: Record<ModuleId, number>;
  totalActions: number;
}

// Open requests addressed to this entity.
export const myRequests = (snap: any, seat: string) =>
  (snap?.requests ?? []).filter((r: any) => r.to === seat && r.status === "open");
// Open issues this entity owns.
export const myIssues = (snap: any, seat: string) =>
  (snap?.issues ?? []).filter((i: any) => i.owners?.includes(seat) && i.status === "open");
// This entity's pledges (as company) or incoming (as receiver).
export const myPledges = (snap: any, seat: string) =>
  (snap?.pledges ?? []).filter((p: any) => p.company === seat || p.receiver === seat);
// Arrived shipments to this entity's sites awaiting a receipt (receivers).
export const myArrivals = (snap: any, seat: string) => {
  const mySites = new Set((snap?.sites ?? []).filter((s: any) => s.role === seat).map((s: any) => s.id));
  return (snap?.shipments ?? []).filter((s: any) => s.status === "arrived" && s.receivedQty == null && mySites.has(s.to));
};

export function roleView(snap: any, seat: string): RoleView {
  const group = groupOf(seat) ?? "ngo";
  const color = snap?.frame?.color ?? "BLUE";
  const reqs = myRequests(snap, seat);
  const issues = myIssues(snap, seat);
  const pledges = myPledges(snap, seat);
  const arrivals = myArrivals(snap, seat);

  // Permits = waiver/crew-pass/escort requests to me; Requests = everything else.
  const permitReqs = reqs.filter((r: any) => ["waiver", "crew_pass", "escort"].includes(r.type));
  const otherReqs = reqs.filter((r: any) => !["waiver", "crew_pass", "escort"].includes(r.type));
  // Needs & commitments: my commitments due now or next, plus shortfall/uncovered issues.
  const dueNow = pledges.filter((p: any) => (p.releaseColor === color || p.releaseColor === nextColor(color)) && p.status === "filed");
  const needIssues = issues.filter((i: any) => ["shortfall", "uncovered_need"].includes(i.type));
  // Government also approves the AI needs draft until it's approved.
  const needsApproval = group === "government" && snap?.frame && !snap.frame.needsApproved ? 1 : 0;

  const counts: Record<ModuleId, number> = {
    home: 0, // Home badge = total, set below
    forecast: group === "government" && snap?.frame?.held === false ? 0 : 0,
    needs: dueNow.length + needIssues.length + needsApproval,
    logistics: arrivals.length,
    permits: permitReqs.length,
    requests: otherReqs.length,
    contacts: 0,
  };
  counts.home = counts.needs + counts.logistics + counts.permits + counts.requests;
  return { seat, group, counts, totalActions: counts.home };
}
