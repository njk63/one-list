// §8.5b one verification-badge vocabulary, used everywhere a badge appears (the
// ledger /log, The List rows, and map/site popups). Keep this the single source;
// do not introduce ad-hoc labels (R10).
export type VerifLevel =
  | "Estimated" | "Confirmed" | "Corroborated" | "AI draft" | "Disputed" | "Stale" | "Unverified" | "Auto-adopted";

export const VERIF_CLASS: Record<VerifLevel, string> = {
  Estimated: "status-fallback",
  Confirmed: "status-ok",
  Corroborated: "status-real",
  "AI draft": "status-illustrative",
  Disputed: "status-failed",
  Stale: "status-fallback",
  Unverified: "status-fallback",
  "Auto-adopted": "status-fallback",
};

// Map a ledger event to its verification level.
export function levelForEvent(e: { type: string; payload?: any }): VerifLevel {
  const p = e.payload || {};
  switch (e.type) {
    case "PLEDGE_RELEASED": return p.noResponse ? "Auto-adopted" : "Confirmed";
    case "DISPATCH": return "Confirmed";
    case "ARRIVED": return "Unverified";            // delivered, awaiting the receiver's log
    case "RECEIPT": return p.verdict === "corroborated" ? "Corroborated" : "Disputed";
    case "STRANDED": return "Disputed";
    case "ISSUE": return p.type === "discrepancy" || p.type === "blocked_road" ? "Disputed" : "Confirmed";
    case "REJECTED": return "Disputed";
    case "APPROVE_NEEDS": return "Confirmed";
    case "OFFER": case "OFFER_ALLOCATED": case "COMMIT_RESPONSE": return "Confirmed";
    case "ZONE_LOSS": case "LANDFALL": case "COLOR": return "Confirmed";
    case "INJECT": case "FREEZE": case "UNFREEZE": return "Confirmed";
    case "OVERRIDE_COLOR": case "ISSUE_WAIVER": case "ROUTING_DECISION": case "SECURE_WAREHOUSE": return "Confirmed";
    case "RECORD": return "Confirmed";
    default: return "Confirmed";
  }
}
