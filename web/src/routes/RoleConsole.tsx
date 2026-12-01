// §8.5a/§10.0a Actor task list (team-run: Control switches between roles). Picking
// a role shows that role's Glance strip + Work list (commitments due at this color
// and the next, issues assigned, bulletins to acknowledge) + 2–3 pinned actions for
// the current color, with everything else one menu deep, grouped Respond / Update /
// Report / Log (§8.5c). Each action flows through the engine and is logged.
import { useState } from "react";
import { fmtH, makeFmtCtx, pledgeLabel, qtyItem, issueLabel, commodityLabel, issueText, titleStages } from "../format";
import { STAGE_META } from "../components/design";

const stageName = (c: string) => STAGE_META[c]?.name ?? c;
const siteWords = (name: string) => (name || "").replace(/\s*·\s*/g, " ");

const SIAT: Record<string, string> = { BLUE: "#2563EB", GREEN: "#16A34A", YELLOW: "#EAB308", ORANGE: "#EA580C", RED: "#DC2626", AFTER: "#64748B" };
const ORDER = ["BLUE", "GREEN", "YELLOW", "ORANGE", "RED", "AFTER"];
const COMMODITIES = ["WAT", "FOD", "HYG", "NFI", "GEN", "SAW"];
const pct = (n: number) => `${Math.round(n * 100)}%`;
const nextColor = (c: string) => ORDER[Math.min(ORDER.length - 1, ORDER.indexOf(c) + 1)];

type Run = (type: string, payload?: any) => void;

// §8.5c grouped action menus by actor type. `act` entries fire a real engine
// action; `record` entries log a typed Update/Report/Log record (narrative effect).
const MENUS: Record<string, { Respond: Item[]; Update: Item[]; Report: Item[]; Log: Item[] }> = {
  NGO: {
    Respond: [{ label: "Review my AI needs lines", record: "Reviewed AI needs lines" }, { label: "Acknowledge bulletin", record: "Acknowledged bulletin" }],
    Update: [{ label: "Warehouse space / power / access", record: "Updated warehouse capacity" }, { label: "Stock on hand", record: "Updated stock on hand" }, { label: "Vehicles & volunteers", record: "Updated fleet & volunteers" }],
    Report: [{ label: "Shortfall", record: "Reported shortfall", issue: "shortfall" }, { label: "Unexpected need", record: "Reported unexpected need" }, { label: "Field issue (access/safety)", record: "Reported field issue" }, { label: "Funding status", record: "Reported funding status" }],
    Log: [{ label: "Log receipt (accept/reject)", receipt: true }, { label: "Log distribution", record: "Logged distribution" }, { label: "Proof for a commitment", record: "Attached commitment proof" }],
  },
  COMPANY: {
    Respond: [{ label: "Respond to a commitment", commitResponse: true }, { label: "Review my AI match lines", record: "Reviewed AI match lines" }, { label: "Acknowledge bulletin", record: "Acknowledged bulletin" }],
    Update: [{ label: "Stock range at a site", record: "Updated stock range" }, { label: "Store/plant open or closed", record: "Updated store status" }, { label: "Fleet & drivers", record: "Updated fleet & drivers" }, { label: "Shipment ETA", record: "Updated shipment ETA" }],
    Report: [{ label: "Over capacity → Offer", offer: true }, { label: "Under capacity", record: "Reported under capacity", issue: "shortfall" }, { label: "Transport/supply issue", record: "Reported transport issue", issue: "blocked_road" }],
    Log: [{ label: "Shipment released / departed", record: "Logged shipment released" }, { label: "Delivered (sender side)", record: "Logged delivery (sender)" }, { label: "Proof for a commitment", record: "Attached commitment proof" }],
  },
  GOV: {
    Respond: [{ label: "Approve needs list", act: "APPROVE_NEEDS" }, { label: "Approve/deny a request", record: "Ruled on a request" }, { label: "Acknowledge bulletin", record: "Acknowledged bulletin" }],
    Update: [{ label: "Shelter open/closed & occupancy", record: "Updated shelter status" }, { label: "Road status", record: "Updated road status" }, { label: "Priority order", record: "Updated priority order" }, { label: "Access tiers", record: "Updated access tiers" }],
    Report: [{ label: "Reallocation (priority/goods)", record: "Issued a reallocation", bulletin: true }, { label: "Bulletin", record: "Issued a bulletin", bulletin: true }, { label: "Issue", record: "Raised an issue" }],
    Log: [{ label: "Action taken on an approval", record: "Logged approval follow-through" }, { label: "Security / road action", record: "Logged road/security action" }],
  },
};
interface Item { label: string; act?: string; record?: string; issue?: string; commitResponse?: boolean; offer?: boolean; receipt?: boolean; bulletin?: boolean }

// 2–3 pinned actions per color, per role id (falls back to actor-type defaults).
function pinnedFor(roleId: string, actor: string, color: string): Item[] {
  if (roleId === "G1") return color === "BLUE" ? [{ label: "Approve needs list", act: "APPROVE_NEEDS" }]
    : color === "AFTER" ? [{ label: "Rule on routing order", routing: true } as any, { label: "Reallocate", record: "Issued a reallocation", bulletin: true }]
    : [{ label: "Override color", override: true } as any, { label: "Approve needs list", act: "APPROVE_NEEDS" }];
  if (roleId === "G4") return [{ label: "Issue waiver", act: "ISSUE_WAIVER" }];
  if (roleId === "G3") return [{ label: "Rule on routing order", routing: true } as any];
  if (actor === "NGO") return color === "BLUE" ? [{ label: "Confirm capacity", record: "Confirmed warehouse capacity" }]
    : color === "AFTER" ? [{ label: "Log distribution", record: "Logged distribution" }, { label: "Report unexpected need", record: "Reported unexpected need" }]
    : [{ label: "Log receipt", receipt: true }, { label: "Report shortfall", record: "Reported shortfall", issue: "shortfall" }, { label: "Secure warehouse", secure: true } as any];
  if (actor === "COMPANY") return color === "BLUE" ? [{ label: "Confirm stock", record: "Confirmed stock range" }]
    : color === "AFTER" ? [{ label: "Log delivery", record: "Logged delivery (sender)" }]
    : [{ label: "Respond to commitment", commitResponse: true }, { label: "Report over-capacity (Offer)", offer: true }];
  return [{ label: "Acknowledge bulletin", record: "Acknowledged bulletin" }];
}

export function RoleConsole({ snap, run }: { snap: any; run: Run }) {
  const [role, setRole] = useState("N1");
  const [open, setOpen] = useState<string | null>(null);
  const r = snap.roles.find((x: any) => x.id === role);
  const actor = r?.actor ?? "NGO";
  const f = snap.frame;
  const color = f.color;
  const ctx = makeFmtCtx(snap);

  // role-relevant data
  const myIssues = (snap.issues ?? []).filter((i: any) => i.owners?.includes(role) && i.status === "open");
  const myPledges = snap.pledges.filter((p: any) => p.company === role || p.receiver === role);
  const dueThis = myPledges.filter((p: any) => p.releaseColor === color);
  const dueNext = myPledges.filter((p: any) => p.releaseColor === nextColor(color));
  const myOffers = (snap.offers ?? []).filter((o: any) => o.company === role);
  const uncovered = f.shelters.filter((s: any) => s.coverage < 0.999).length;
  const bulletins = (snap.bulletins ?? []).slice(-4).reverse();

  // glance: three key numbers by actor type
  const glance = actor === "COMPANY"
    ? [["Commitments due", `${dueThis.filter((p: any) => p.status === "filed").length}`], ["Released", `${myPledges.filter((p: any) => p.status === "released").length}/${myPledges.length}`], ["Offers open", `${myOffers.filter((o: any) => o.status === "open").length}`]]
    : actor === "GOV"
      ? [["Needs list", f.needsApproved ? "approved" : "AI draft"], ["Issues", `${myIssues.length}`], ["Shelters uncovered", `${uncovered}`]]
      : [["Shelters uncovered", `${uncovered}`], ["Incoming", `${myPledges.filter((p: any) => p.status === "released").length}`], ["Issues", `${myIssues.length}`]];

  const GROUPS: [string, string][] = [["GOV", "Gov"], ["NGO", "NGOs"], ["COMPANY", "Companies"]];
  return (
    <section className="glass card roleconsole">
      <h3>Act as role</h3>
      <div className="role-tabs">
        {GROUPS.map(([g, label]) => {
          const rs = snap.roles.filter((x: any) => x.actor === g);
          if (!rs.length) return null;
          return (
            <div key={g} className="role-grp">
              <span className="role-grp-l">{label}</span>
              {rs.map((x: any) => (
                <button key={x.id} data-role={x.id} className={"role-tab" + (role === x.id ? " on" : "")} title={x.name}
                  onClick={() => { setRole(x.id); setOpen(null); }}>{x.name.replace(/\s*\(.*\)\s*$/, "")}</button>
              ))}
            </div>
          );
        })}
      </div>

      {/* Glance strip */}
      <div className="glance">
        <span className="color-chip" style={{ background: SIAT[color], color: color === "YELLOW" ? "#111" : "#fff" }}>{color}</span>
        <span className="tabular">{fmtH(f.hMinus)}</span>
        {glance.map(([k, v]) => <span key={k} className="glance-num"><b>{v}</b> <span className="glance-k">{k}</span></span>)}
      </div>

      {/* Pinned actions for this color */}
      <div className="pinned">
        {pinnedFor(role, actor, color).map((it, i) => <PinButton key={i} it={it} role={role} run={run} snap={snap} />)}
      </div>

      {/* R17: capacity-clause choice (only the recalled role, while pending) */}
      <RecallChoice snap={snap} role={role} run={run} />

      {/* Work list */}
      <div className="worklist">
        <div className="wl-col">
          <div className="wl-h">Commitments, {stageName(color)} and {stageName(nextColor(color))}</div>
          {[...dueThis, ...dueNext].length === 0 && <div className="wl-item muted">none</div>}
          {[...dueThis, ...dueNext].map((p: any) => (
            <div key={p.id} className="wl-item">
              <span className="pill">{p.releaseColor}</span> {pledgeLabel(p, ctx)}
              <span className={"mini " + (p.status === "released" ? "ok" : p.status === "cannot" ? "bad" : "")}>
                {p.response ? p.response.response : p.status === "released" ? "fired" : "due"}
              </span>
            </div>
          ))}
        </div>
        <div className="wl-col">
          <div className="wl-h">Issues assigned</div>
          {myIssues.length === 0 && <div className="wl-item muted">none</div>}
          {myIssues.map((i: any) => <div key={i.id} className="wl-item"><span className={"sev sev-" + i.severity}>{issueLabel(i.type)}</span> {issueText(i, ctx)}</div>)}
        </div>
        <div className="wl-col">
          <div className="wl-h">Bulletins to acknowledge</div>
          {bulletins.length === 0 && <div className="wl-item muted">none</div>}
          {bulletins.map((b: any) => (
            <div key={b.id} className="wl-item">{titleStages(b.text)} <button className="btn ghost xs" onClick={() => run("act", { type: "RECORD", actor: role, payload: { record: "Acknowledged bulletin", detail: b.id } })}>Ack</button></div>
          ))}
        </div>
      </div>

      {/* Grouped menus (one deep) */}
      <div className="menus">
        {(["Respond", "Update", "Report", "Log"] as const).map((group) => {
          const items = MENUS[actor][group];
          return (
            <div key={group} className="menu">
              <button className="menu-h" onClick={() => setOpen(open === group ? null : group)}>{group} {open === group ? "▾" : "▸"}</button>
              {open === group && <div className="menu-items">{items.map((it, i) => <PinButton key={i} it={it} role={role} run={run} snap={snap} small />)}</div>}
            </div>
          );
        })}
      </div>

      <DispatchForm snap={snap} role={role} run={run} />
    </section>
  );
}

// A button that performs an engine action, opens a sub-form, or logs a typed record.
function PinButton({ it, role, run, snap, small }: { it: any; role: string; run: Run; snap: any; small?: boolean }) {
  const cls = "btn " + (small ? "ghost xs" : "ghost");
  if (it.override) return role === "G1"
    ? <OverridePicker role={role} run={run} /> : null;
  if (it.routing) return <span className="btns" style={{ gap: 4 }}>{["accept", "negotiate", "reject"].map((d) => <button key={d} className={cls} onClick={() => run("act", { type: "ROUTING_DECISION", actor: role, payload: { decision: d } })}>Routing: {d}</button>)}</span>;
  if (it.secure) return <button className={cls} onClick={() => run("act", { type: "SECURE_WAREHOUSE", actor: role, payload: { siteId: siteForRole(snap, role, "warehouse") } })}>{it.label}</button>;
  if (it.commitResponse) return <CommitResponder snap={snap} role={role} run={run} small={small} />;
  if (it.offer) return <OfferMaker snap={snap} role={role} run={run} small={small} />;
  if (it.receipt) return <ReceiptLogger snap={snap} role={role} run={run} small={small} />;
  if (it.act) return <button className={cls} onClick={() => run("act", { type: it.act, actor: role })}>{it.label}</button>;
  // typed record (Update/Report/Log); may also open a lightweight issue
  return <button className={cls} onClick={() => { run("act", { type: "RECORD", actor: role, payload: { record: it.record ?? it.label } }); }}>{it.label}</button>;
}

function OverridePicker({ role, run }: { role: string; run: Run }) {
  return <span className="btns" style={{ gap: 3 }}>Override:{ORDER.map((c) => <button key={c} className="btn ghost xs" onClick={() => run("act", { type: "OVERRIDE_COLOR", actor: role, payload: { color: c } })}>{c.slice(0, 3)}</button>)}</span>;
}

// Placeholders wired to real engine actions in R5/R6/R7.
function CommitResponder({ snap, role, run, small }: any) {
  const mine = snap.pledges.filter((p: any) => p.company === role && p.status === "filed");
  const [pid, setPid] = useState("");
  if (!mine.length) return <span className="muted xs">no open commitments</span>;
  const pledgeId = pid || mine[0].id;
  const emit = (response: string, qty?: number, reason?: string) => run("act", { type: "COMMIT_RESPONSE", actor: role, payload: { pledgeId, response, qty, reason } });
  return (
    <span className="responder">
      <select value={pledgeId} onChange={(e) => setPid(e.target.value)}>{mine.map((p: any) => <option key={p.id} value={p.id}>{qtyItem(p.commodity, p.qty)}</option>)}</select>
      <button className={"btn " + (small ? "xs" : "")} onClick={() => emit("meet")}>Meet</button>
      <button className="btn ghost xs" onClick={() => emit("exceed", Math.round(mine.find((p: any) => p.id === pledgeId).qty * 0.5))}>Exceed+</button>
      <button className="btn ghost xs" onClick={() => emit("partial", Math.round(mine.find((p: any) => p.id === pledgeId).qty * 0.6), "fleet short")}>Partial</button>
      <button className="btn ghost xs" onClick={() => emit("cannot", undefined, "stock pulled")}>Cannot</button>
    </span>
  );
}
function OfferMaker({ snap, role, run, small }: any) {
  const [c, setC] = useState("WAT");
  const [qty, setQty] = useState(20);
  const from = siteForRole(snap, role, "dc") || siteForRole(snap, role, "store") || siteForRole(snap, role, "any");
  return (
    <span className="responder">
      <select value={c} onChange={(e) => setC(e.target.value)}>{COMMODITIES.map((x) => <option key={x} value={x}>{commodityLabel(x)}</option>)}</select>
      <input type="number" value={qty} onChange={(e) => setQty(+e.target.value)} style={{ width: 54 }} />
      <button className={"btn ghost " + (small ? "xs" : "")} onClick={() => run("act", { type: "POST_OFFER", actor: role, payload: { commodity: c, qty, fromSiteId: from } })}>Post Offer</button>
    </span>
  );
}
// §8.5b two-party handoff: the receiver logs received qty + accept/reject against
// an arrived shipment. A match marks it Corroborated; a mismatch opens a Discrepancy.
function ReceiptLogger({ snap, role, run, small }: any) {
  const arrived = (snap.shipments ?? []).filter((s: any) => s.status === "arrived" && s.receivedQty == null);
  const [sid, setSid] = useState("");
  const [qty, setQty] = useState<number | "">("");
  if (!arrived.length) return <span className="muted xs">no arrivals awaiting a receipt</span>;
  const shipmentId = sid || arrived[0].id;
  const sh = arrived.find((s: any) => s.id === shipmentId) ?? arrived[0];
  const recv = qty === "" ? sh.qty : qty;
  const log = (accept: boolean) => run("act", { type: "LOG_RECEIPT", actor: role, payload: { shipmentId: sh.id, receivedQty: recv, accept, reason: accept ? "" : "unsuitable" } });
  return (
    <span className="responder">
      <select value={shipmentId} onChange={(e) => { setSid(e.target.value); setQty(""); }}>{arrived.map((s: any) => <option key={s.id} value={s.id}>{qtyItem(s.commodity, s.qty)} to {makeFmtCtx(snap).siteName(s.to)}</option>)}</select>
      <input type="number" placeholder={`sent ${sh.qty}`} value={qty} onChange={(e) => setQty(e.target.value === "" ? "" : +e.target.value)} style={{ width: 70 }} />
      <button className={"btn ghost " + (small ? "xs" : "")} onClick={() => log(true)}>Accept</button>
      <button className="btn ghost xs" onClick={() => log(false)}>Reject</button>
    </span>
  );
}

// §8.1/R17 capacity clause: Home Depot picks which undispatched generator/tarp
// pledges to cancel, up to the recalled total, before the deadline (else the
// engine auto-adopts proportionally). Only shown to the recall's role while open.
function RecallChoice({ snap, role, run }: { snap: any; role: string; run: Run }) {
  const d = snap.recallDecision;
  const [sel, setSel] = useState<Record<string, boolean>>({});
  if (!d || d.resolved || d.role !== role) return null;
  const eligible = snap.pledges.filter((p: any) => d.eligiblePledges.includes(p.id) && p.status === "filed");
  const picks = eligible.filter((p: any) => sel[p.id]).map((p: any) => ({ pledgeId: p.id, qty: p.qty }));
  const chosen = picks.reduce((a: number, p: any) => a + p.qty, 0);
  return (
    <div className="recall-choice">
      <div className="rc-h">⚠ Capacity clause — cancel {d.targetUnits} units of undispatched generators/tarps (choose which)</div>
      {eligible.length === 0 && <div className="rc-note">nothing left undispatched — pre-positioned goods are safe</div>}
      {eligible.map((p: any) => (
        <label key={p.id} className="rc-item">
          <input type="checkbox" checked={!!sel[p.id]} onChange={(e) => setSel((s) => ({ ...s, [p.id]: e.target.checked }))} />
          {qtyItem(p.commodity, p.qty)}
        </label>
      ))}
      <button className="btn xs" disabled={!picks.length} onClick={() => run("act", { type: "RECALL_CHOICE", actor: role, payload: { picks } })}>Cancel {chosen} units</button>
      <span className="rc-note">If unresolved by the deadline, applied proportionally (auto-adopted).</span>
    </div>
  );
}

function DispatchForm({ snap, role, run }: { snap: any; role: string; run: Run }) {
  const [from, setFrom] = useState("CRM-CHI");
  const [to, setTo] = useState("ACA-01");
  const [commodity, setCommodity] = useState("WAT");
  const [qty, setQty] = useState(10);
  return (
    <>
      <div style={{ marginTop: 8, fontSize: 12, color: "var(--muted)" }}>Move goods (sender picks route & truck; destination from the approved list)</div>
      <div className="btns" style={{ gap: 4, flexWrap: "wrap" }}>
        <select value={from} onChange={(e) => setFrom(e.target.value)} style={{ maxWidth: 180 }}>{snap.sites.map((s: any) => <option key={s.id} value={s.id}>{siteWords(s.name)}</option>)}</select>
        to
        <select value={to} onChange={(e) => setTo(e.target.value)} style={{ maxWidth: 180 }}>{snap.sites.map((s: any) => <option key={s.id} value={s.id}>{siteWords(s.name)}</option>)}</select>
        <select value={commodity} onChange={(e) => setCommodity(e.target.value)}>{COMMODITIES.map((c) => <option key={c} value={c}>{commodityLabel(c)}</option>)}</select>
        <input type="number" value={qty} onChange={(e) => setQty(+e.target.value)} style={{ width: 56 }} />
        <button className="btn" onClick={() => run("act", { type: "DISPATCH", actor: role, payload: { fromSiteId: from, toSiteId: to, commodity, qty } })}>Dispatch</button>
      </div>
    </>
  );
}

function siteForRole(snap: any, role: string, kind: string): string {
  const match = snap.sites.find((s: any) => s.role === role && (kind === "any" || s.kind === kind));
  return match?.id ?? snap.sites.find((s: any) => s.role === role)?.id ?? "CRM-CHI";
}
