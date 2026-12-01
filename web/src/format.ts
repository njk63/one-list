// One shared formatter for game time (R12). Game-time advances in fractional
// steps (rate/60 per tick), so hMinus carries floating-point noise; every place
// that shows game time rounds to whole hours through here. "H-7", "H0", "H+2".
export function fmtH(hMinus: number): string {
  const h = Math.round(hMinus);
  return "H" + (h > 0 ? "+" : "") + h;
}

// Plain-language event copy (R13 ticker, R14 The List) and commitment labels. The
// ledger stores typed records with ids/codes; the room-facing surfaces turn those
// into words: owner, item, quantity with unit, site name (§10.1/§10.0a).

// Commodity codes → words with their unit, singular or plural by quantity (R18):
// pallet goods read "N pallet(s) of X"; counted goods read "N generator(s)" etc.
// One helper so "1 pallet of food" never reads "1 pallets of food".
const ITEM_WORDS: Record<string, [one: string, many: string]> = {
  WAT: ["pallet of water", "pallets of water"],
  FOD: ["pallet of food", "pallets of food"],
  HYG: ["pallet of hygiene kits", "pallets of hygiene kits"],
  NFI: ["pallet of relief supplies", "pallets of relief supplies"],
  GEN: ["generator", "generators"],
  SAW: ["chainsaw", "chainsaws"],
  TRUCK: ["standby truck", "standby trucks"],
};
function itemWords(commodity: string, qty: number): string {
  const e = ITEM_WORDS[commodity];
  if (!e) return commodity;
  return Math.abs(qty) === 1 ? e[0] : e[1];
}
export const qtyItem = (commodity: string, qty: number) => `${qty} ${itemWords(commodity, qty)}`;

// Commodity in words for operator pickers (no codes, R32).
const COMMODITY_LABEL: Record<string, string> = {
  WAT: "Water", FOD: "Food", HYG: "Hygiene kits", NFI: "Relief supplies", GEN: "Generators", SAW: "Chainsaws", TRUCK: "Trucks",
};
export const commodityLabel = (c: string) => COMMODITY_LABEL[c] ?? c;

// Issue types in words (not enum names, R32).
const ISSUE_LABEL: Record<string, string> = {
  shortfall: "Shortfall", blocked_road: "Blocked road", uncovered_need: "Uncovered need", duplicate: "Duplicate",
  discrepancy: "Discrepancy", capacity_recall: "Capacity recall", overdue: "Overdue",
};
export const issueLabel = (t: string) => ISSUE_LABEL[t] ?? t;

export interface FmtCtx {
  roleName: (id: string) => string;
  siteName: (id: string) => string;
  pledge: (id: string) => any;
  shipment: (id: string) => any;
  inject: (id: string) => any;
}

// Build the lookups from a live game snapshot once per render.
export function makeFmtCtx(snap: any): FmtCtx {
  const roles = new Map<string, any>((snap.roles ?? []).map((r: any) => [r.id, r]));
  const sites = new Map<string, any>((snap.sites ?? []).map((s: any) => [s.id, s]));
  const pledges = new Map<string, any>((snap.pledges ?? []).map((p: any) => [p.id, p]));
  const shipments = new Map<string, any>((snap.shipments ?? []).map((s: any) => [s.id, s]));
  const injects = new Map<string, any>((snap.injects ?? []).map((i: any) => [i.id, i]));
  const SPECIAL: Record<string, string> = { ENGINE: "System", CONTROL: "Control", BOT: "Auto" };
  return {
    roleName: (id) => SPECIAL[id] ?? roles.get(id)?.name?.replace(/\s*\(.*\)\s*$/, "") ?? id,
    // Readable site name with no middle-dot joins (R30): a shelter reads "the X
    // shelter"; every other site drops the " · " separators.
    siteName: (id) => {
      const s = sites.get(id); if (!s) return id;
      const name: string = s.name ?? id;
      if (s.kind === "shelter") return `the ${name.replace(/^Shelter\s*·\s*/, "")} shelter`;
      return name.replace(/\s*·\s*/g, " ");
    },
    pledge: (id) => pledges.get(id),
    shipment: (id) => shipments.get(id),
    inject: (id) => injects.get(id),
  };
}

// A standing commitment in words: "Home Depot Mexico: 60 chainsaws → Cruz Roja
// Acapulco" (R14), replacing "P11 SAW×60".
export function pledgeLabel(p: any, ctx: FmtCtx): string {
  const to = p.toSiteId ?? p.receiver;
  return `${ctx.roleName(p.company)}: ${qtyItem(p.commodity, p.qty)}${to ? ` → ${ctx.siteName(to)}` : ""}`;
}

const ACTION_WORD: Record<string, string> = {
  DISPATCH: "dispatch", OVERRIDE_COLOR: "override", ALLOCATE_OFFER: "allocation",
  LOG_RECEIPT: "receipt", COMMIT_RESPONSE: "response", POST_OFFER: "offer", RECORD: "record",
};
const RESPONSE_WORD: Record<string, string> = {
  meet: "will meet", exceed: "will exceed", partial: "can only partly meet", cannot: "cannot fulfil",
};

// Turn one ledger event into a plain-language sentence for the room (R13/R14).
export function fmtEvent(e: any, ctx: FmtCtx): string {
  const p = e.payload || {};
  const who = ctx.roleName(e.actor);
  switch (e.type) {
    case "DISPATCH":
      return `${who} moved ${qtyItem(p.commodity, p.qty)} to ${ctx.siteName(p.to ?? p.toSiteId)}`;
    case "PLEDGE_RELEASED": {
      const pl = ctx.pledge(p.pledgeId);
      const words = pl ? qtyItem(pl.commodity, p.qty ?? pl.qty) : p.pledgeId;
      return `${pl ? ctx.roleName(pl.company) : who} released ${words}${p.noResponse ? " (fired as signed — no response)" : ""}`;
    }
    case "ARRIVED": {
      const sh = ctx.shipment(p.shipmentId);
      const words = sh ? qtyItem(sh.commodity, sh.qty) : "a shipment";
      return `${words} arrived at ${sh ? ctx.siteName(sh.to) : "destination"}${p.byH0 ? " (before landfall)" : ""}`;
    }
    case "RECEIPT": {
      const sh = ctx.shipment(p.shipmentId);
      const sent = p.sentQty ?? sh?.qty;
      const item = sh ? qtyItem(sh.commodity, sent) : `${sent} units`;
      return `${who} logged ${p.receivedQty} of ${item}${sh ? ` at ${ctx.siteName(sh.to)}` : ""}`;
    }
    case "OFFER":
      return `${ctx.roleName(p.company)} offered ${qtyItem(p.commodity, p.qty)} (spare capacity)`;
    case "OFFER_ALLOCATED":
      return `EOC allocated an offer to ${ctx.siteName(p.toSiteId)}`;
    case "COMMIT_RESPONSE": {
      const pl = ctx.pledge(p.pledgeId);
      const item = pl ? qtyItem(pl.commodity, pl.qty) : p.pledgeId;
      return `${who} ${RESPONSE_WORD[p.response] ?? p.response} ${item}${p.reason ? ` — ${p.reason}` : ""}`;
    }
    case "REJECTED":
      return `${who} ${ACTION_WORD[p.action] ?? "action"} held — ${p.reason}`;
    case "STRANDED": {
      const sh = ctx.shipment(p.shipmentId);
      return `${sh ? qtyItem(sh.commodity, sh.qty) : "A truck"} stranded — ${p.reason}`;
    }
    case "HELD": {
      const sh = ctx.shipment(p.shipmentId);
      return `${sh ? qtyItem(sh.commodity, sh.qty) : "A truck"} held — ${p.reason}`;
    }
    case "RECALL_CHOICE": return `${who} cancelled ${p.units} units under the capacity clause`;
    case "RECALL_AUTOADOPTED": return `Capacity clause auto-adopted — ${p.units} units of generators/tarps recalled`;
    case "ISSUE": return `Issue — ${p.text}`;
    case "COLOR": return `Signal raised to ${p.color}`;
    case "OVERRIDE_COLOR": return `EOC set the signal to ${p.color}`;
    case "INJECT": return `Inject — ${ctx.inject(p.id)?.title ?? p.id}`;
    case "ZONE_LOSS": return `Storm losses at ${ctx.siteName(p.site)}`;
    case "LANDFALL": return "Landfall";
    case "FREEZE": return "Comms outage — platform frozen";
    case "UNFREEZE": return "Comms restored";
    case "APPROVE_NEEDS": return `${who} approved the needs list`;
    case "ISSUE_WAIVER": return "Zone-entry waiver issued";
    case "SECURE_WAREHOUSE": return `${who} secured ${ctx.siteName(p.siteId)}`;
    case "ROUTING_DECISION": return `Routing order — ${p.decision}`;
    case "RECORD": return `${who}: ${p.record}${p.detail ? ` (${p.detail})` : ""}`;
    default: return `${who} — ${String(e.type).toLowerCase().replace(/_/g, " ")}`;
  }
}

// A short kind chip for The List's first column.
export function eventKind(type: string): string {
  switch (type) {
    case "PLEDGE_RELEASED": return "Pledge";
    case "DISPATCH": return "Move";
    case "ARRIVED": return "Delivery";
    case "RECEIPT": return "Receipt";
    case "OFFER": return "Offer";
    case "OFFER_ALLOCATED": return "Offer";
    default: return type.charAt(0) + type.slice(1).toLowerCase();
  }
}
