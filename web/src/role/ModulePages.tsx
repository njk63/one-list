// Role module pages (MERGE-PLAN step 4): Needs & Commitments, Logistics & Delivery,
// Permits & Access, Requests & Bulletins, Key Contacts. One component per module,
// configured by role: the "Needs your action" rows reuse the tested actionItems; the
// read-only records below are pulled from the live snap filtered to this entity.
import { useState } from "react";
import { entityById, groupOf, ROLE_GROUPS, JOINABLE_ENTITIES } from "@one-list/shared";
import { useGame } from "../game/gameStore";
import { makeFmtCtx, fmtEvent, commodityLabel, titleStages } from "../format";
import { useT } from "../i18n";
import { actionItems } from "./data";
import { ActionRows } from "./ActionRows";
import { useRoleAction } from "./useRoleAction";
import type { ModuleId } from "./modules";

const STAGE = ["BLUE", "GREEN", "YELLOW", "ORANGE", "RED", "AFTER"];
const STAGE_NAME: Record<string, string> = { BLUE: "Blue", GREEN: "Green", YELLOW: "Yellow", ORANGE: "Orange", RED: "Red", AFTER: "After" };
const COMMODITIES = ["WAT", "FOD", "HYG", "NFI", "GEN", "SAW"];
const siteWords = (n: string) => (n || "").replace(/\s*·\s*/g, " ");
const Vbadge = ({ v }: { v?: string }) => v ? <span className={"vbadge " + badgeClass(v)}>{titleCaseBadge(v)}</span> : null;

function badgeClass(v: string) {
  if (["CORROBORATED", "CONFIRMED"].includes(v)) return "b-ok";
  if (["DISPUTED", "UNVERIFIED"].includes(v)) return "b-bad";
  if (["STALE", "AUTO_ADOPTED", "ESTIMATED"].includes(v)) return "b-warn";
  return "b-ai";
}
const titleCaseBadge = (v: string) => v.charAt(0) + v.slice(1).toLowerCase().replace("_", " ");

const PURPOSE: Record<ModuleId, string> = {
  home: "", forecast: "", contacts: "Who to reach, by role. Fictional contacts — role titles only, no personal details.",
  needs: "The AI-drafted needs, the pledges that answer them, and the offers and shortfalls in between.",
  logistics: "Shipments on the move, where goods are going, and the two-party receipt at each handoff.",
  permits: "Truck-weight and driving-hour waivers and zone-entry crew passes. Exceptions go to the EOC's queue.",
  requests: "Typed asks between organizations, each with a deadline and a default, plus the EOC's bulletins.",
};

export function ModulePage({ seat, id }: { seat: string; id: ModuleId }) {
  const { snap } = useGame();
  const { t } = useT();
  const items = snap ? actionItems(snap, seat).filter((i) => i.module === id) : [];
  const group = groupOf(seat) ?? "ngo";
  const body =
    id === "needs" ? <NeedsBody seat={seat} snap={snap} group={group} />
    : id === "logistics" ? <LogisticsBody seat={seat} snap={snap} group={group} />
    : id === "permits" ? <PermitsBody seat={seat} snap={snap} group={group} />
    : id === "requests" ? <RequestsBody seat={seat} snap={snap} />
    : id === "contacts" ? <ContactsBody />
    : <ForecastBody seat={seat} snap={snap} />;
  return (
    <>
      {PURPOSE[id] && <p className="rs-blurb">{t(PURPOSE[id])}</p>}
      <section className="rs-card">
        <h2>{t("Needs your action")} <span className="rs-count">{items.length}</span></h2>
        <ActionRows items={items} showModule={false} />
      </section>
      {body}
    </>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  const { t } = useT();
  return <section className="rs-card"><h2>{t(title)}</h2>{children}</section>;
}

// ── Needs & Commitments ───────────────────────────────────────────────────────
function NeedsBody({ seat, snap, group }: any) {
  const shelters = (snap?.frame?.shelters ?? []).filter((s: any) => s.coverage < 0.999);
  const allPledges = snap?.pledges ?? [];
  const pledges = group === "company" ? allPledges.filter((p: any) => p.company === seat)
    : group === "ngo" ? allPledges.filter((p: any) => p.receiver === seat) : allPledges;
  const offers = (snap?.offers ?? []);
  return (
    <>
      <Card title={`Needs (shelters still short: ${shelters.length})`}>
        {shelters.length === 0 ? <p className="rs-note">All shelters are covered.</p> : (
          <table className="home-table"><thead><tr><th>Shelter</th><th>Covered</th></tr></thead>
            <tbody>{shelters.slice(0, 12).map((s: any) => <tr key={s.id}><td>{siteWords(s.name)}</td><td>{Math.round(s.coverage * 100)}%</td></tr>)}</tbody></table>
        )}
      </Card>
      <Card title={group === "company" || group === "ngo" ? "Your commitments" : "Commitments"}>
        {pledges.length === 0 ? <p className="rs-note">None.</p> : (
          <table className="home-table"><thead><tr><th>Company</th><th>Item</th><th>To</th><th>Due</th><th>Status / response</th></tr></thead>
            <tbody>{pledges.slice(0, 20).map((p: any) => (
              <tr key={p.id}><td>{entityById(p.company)?.name ?? p.company}</td><td>{p.qty} {commodityLabel(p.commodity)}</td>
                <td>{siteWords(nameOf(snap, p.toSiteId))}</td><td>{STAGE_NAME[p.releaseColor]}</td>
                <td>{p.response ? p.response.response : p.status}</td></tr>
            ))}</tbody></table>
        )}
      </Card>
      <Card title={`Offers (over-capacity, available to allocate): ${offers.filter((o: any) => o.status === "open").length}`}>
        {offers.length === 0 ? <p className="rs-note">No offers yet.</p> : (
          <table className="home-table"><thead><tr><th>Company</th><th>Item</th><th>Status</th></tr></thead>
            <tbody>{offers.map((o: any) => <tr key={o.id}><td>{entityById(o.company)?.name ?? o.company}</td><td>{o.qty} {commodityLabel(o.commodity)}</td><td>{o.status}{o.toSiteId ? ` → ${siteWords(nameOf(snap, o.toSiteId))}` : ""}</td></tr>)}</tbody></table>
        )}
      </Card>
      {group === "company" && <OfferForm seat={seat} snap={snap} />}
      {group === "ngo" && <ReportForm seat={seat} />}
    </>
  );
}

function OfferForm({ seat, snap }: any) {
  const { fire, banner } = useRoleAction(); const { t } = useT();
  const [c, setC] = useState("WAT"); const [qty, setQty] = useState(20);
  const from = (snap?.sites ?? []).find((s: any) => s.role === seat && (s.kind === "dc" || s.kind === "store" || s.kind === "plant"))?.id
    ?? (snap?.sites ?? []).find((s: any) => s.role === seat)?.id ?? "";
  return <Card title="Report over-capacity (post an offer)">{banner}
    <div className="mod-form"><select value={c} onChange={(e) => setC(e.target.value)}>{COMMODITIES.map((x) => <option key={x} value={x}>{commodityLabel(x)}</option>)}</select>
      <input type="number" value={qty} min={1} onChange={(e) => setQty(+e.target.value)} style={{ width: 72 }} />
      <button className="btn" onClick={() => fire("POST_OFFER", { commodity: c, qty, fromSiteId: from }, "Post offer")}>{t("Post offer")}</button></div></Card>;
}
function ReportForm({ seat }: any) {
  const { fire, banner } = useRoleAction(); const { t } = useT();
  return <Card title="Report a shortfall or an unexpected need">{banner}
    <div className="mod-form">
      <button className="btn ghost" onClick={() => fire("RECORD", { record: "Reported shortfall" }, "Shortfall")}>{t("Report shortfall")}</button>
      <button className="btn ghost" onClick={() => fire("RECORD", { record: "Reported unexpected need" }, "Unexpected need")}>{t("Unexpected need")}</button>
    </div></Card>;
}

// ── Logistics & Delivery ──────────────────────────────────────────────────────
function LogisticsBody({ seat, snap, group }: any) {
  const ships = snap?.shipments ?? [];
  const mine = group === "company" ? ships.filter((s: any) => s.ownerRole === seat) : ships;
  return (
    <>
      <Card title={group === "company" ? "Your shipments" : "Shipments"}>
        {mine.length === 0 ? <p className="rs-note">Nothing moving yet.</p> : (
          <table className="home-table"><thead><tr><th>Owner</th><th>Item</th><th>To</th><th>Status</th><th>Check</th></tr></thead>
            <tbody>{mine.slice(-20).reverse().map((s: any) => (
              <tr key={s.id}><td>{entityById(s.ownerRole)?.name ?? s.ownerRole}</td><td>{s.qty} {commodityLabel(s.commodity)}</td>
                <td>{siteWords(nameOf(snap, s.to))}</td><td>{s.statusWords ?? s.status}</td><td><Vbadge v={s.verification} /></td></tr>
            ))}</tbody></table>
        )}
      </Card>
      {(group === "company" || group === "ngo") && <MoveGoods seat={seat} snap={snap} />}
    </>
  );
}
function MoveGoods({ seat, snap }: any) {
  const { fire, banner } = useRoleAction(); const { t } = useT();
  const sites = snap?.sites ?? [];
  const mineFirst = [...sites].sort((a: any, b: any) => (b.role === seat ? 1 : 0) - (a.role === seat ? 1 : 0));
  const [from, setFrom] = useState(mineFirst[0]?.id ?? ""); const [to, setTo] = useState(sites[0]?.id ?? "");
  const [c, setC] = useState("WAT"); const [qty, setQty] = useState(10);
  return <Card title="Move goods (you pick the route and truck; destinations from the approved list)">{banner}
    <div className="mod-form">
      <select value={from} onChange={(e) => setFrom(e.target.value)}>{mineFirst.map((s: any) => <option key={s.id} value={s.id}>{siteWords(s.name)}</option>)}</select>
      <span>{t("To").toLowerCase()}</span>
      <select value={to} onChange={(e) => setTo(e.target.value)}>{sites.map((s: any) => <option key={s.id} value={s.id}>{siteWords(s.name)}</option>)}</select>
      <select value={c} onChange={(e) => setC(e.target.value)}>{COMMODITIES.map((x) => <option key={x} value={x}>{commodityLabel(x)}</option>)}</select>
      <input type="number" value={qty} min={1} onChange={(e) => setQty(+e.target.value)} style={{ width: 64 }} />
      <button className="btn" onClick={() => fire("DISPATCH", { fromSiteId: from, toSiteId: to, commodity: c, qty }, "Dispatch")}>{t("Dispatch")}</button>
    </div></Card>;
}

// ── Permits & Access ──────────────────────────────────────────────────────────
function PermitsBody({ seat, snap, group }: any) {
  const { fire, banner } = useRoleAction(); const { t } = useT();
  const waivers = snap?.frame?.waiversActive;
  const permitReqs = (snap?.requests ?? []).filter((r: any) => ["waiver", "crew_pass", "escort"].includes(r.type));
  const [type, setType] = useState("waiver"); const [text, setText] = useState("");
  return (
    <>
      <Card title="Waivers">
        <p className="rs-note">Pre-cleared trucking waivers (weight, driving hours) and crew passes switch on at <b>Yellow</b>.
          Status now: <b>{waivers ? "active" : "not yet active"}</b>.{group === "government" && seat === "G4" ? " You issue them to pledged carriers at Yellow, or earlier if the EOC authorizes." : ""}</p>
      </Card>
      <Card title={`Exception queue (${permitReqs.filter((r: any) => r.status === "open").length} open)`}>
        {permitReqs.length === 0 ? <p className="rs-note">No permit requests.</p> : (
          <table className="home-table"><thead><tr><th>From</th><th>Type</th><th>Ask</th><th>Status</th></tr></thead>
            <tbody>{permitReqs.map((r: any) => <tr key={r.id}><td>{entityById(r.from)?.name ?? r.from}</td><td>{r.type.replace("_", " ")}</td><td>{r.text}</td><td>{r.status.replace("_", " ")}</td></tr>)}</tbody></table>
        )}
      </Card>
      {group !== "government" && (
        <Card title="Request a waiver or crew pass">{banner}
          <div className="mod-form">
            <select value={type} onChange={(e) => setType(e.target.value)}><option value="waiver">Trucking waiver</option><option value="crew_pass">Crew pass (zone entry)</option><option value="escort">Convoy escort</option></select>
            <input value={text} placeholder="what you need and where" onChange={(e) => setText(e.target.value)} style={{ minWidth: 220 }} />
            <button className="btn" onClick={() => fire("POST_REQUEST", { to: type === "escort" ? "G3" : "G4", type, text: text || "permit request" }, "Request")}>{t("Send to the EOC")}</button>
          </div>
        </Card>
      )}
    </>
  );
}

// ── Requests & Bulletins ──────────────────────────────────────────────────────
function RequestsBody({ seat, snap }: any) {
  const { fire, banner } = useRoleAction(); const { t } = useT();
  const reqs = (snap?.requests ?? []).filter((r: any) => r.from === seat || r.to === seat);
  const bulletins = (snap?.bulletins ?? []).slice(-10).reverse();
  const targets = JOINABLE_ENTITIES.filter((e) => e.id !== seat);
  const [to, setTo] = useState(targets[0]?.id ?? ""); const [type, setType] = useState("funds"); const [text, setText] = useState("");
  return (
    <>
      <Card title="Your requests">
        {reqs.length === 0 ? <p className="rs-note">No requests involving you yet.</p> : (
          <table className="home-table"><thead><tr><th>From → To</th><th>Type</th><th>Ask</th><th>Status</th></tr></thead>
            <tbody>{reqs.map((r: any) => <tr key={r.id}><td>{(entityById(r.from)?.name ?? r.from)} → {(entityById(r.to)?.name ?? r.to)}</td><td>{r.type.replace("_", " ")}</td><td>{r.text}</td><td>{r.status.replace("_", " ")}</td></tr>)}</tbody></table>
        )}
      </Card>
      <Card title="Post a request (no free chat — typed records only)">{banner}
        <div className="mod-form">
          <span>{t("To")}</span>
          <select value={to} onChange={(e) => setTo(e.target.value)}>{targets.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
          <select value={type} onChange={(e) => setType(e.target.value)}><option value="funds">Funds</option><option value="space">Warehouse space</option><option value="reallocation">Reallocation proposal</option><option value="price_notice">Price notice</option></select>
          <input value={text} placeholder="what you are asking for" onChange={(e) => setText(e.target.value)} style={{ minWidth: 200 }} />
          <button className="btn" onClick={() => fire("POST_REQUEST", { to, type, text: text || "request" }, "Send request")}>{t("Send")}</button>
        </div>
      </Card>
      <Card title="Bulletins (from the EOC)">
        {bulletins.length === 0 ? <p className="rs-note">No bulletins yet.</p> : (
          <ul className="home-list">{bulletins.map((b: any) => <li key={b.id}>{titleStages(b.text)}</li>)}</ul>
        )}
      </Card>
    </>
  );
}

// ── Key Contacts (role titles only; fictional) ────────────────────────────────
function ContactsBody() {
  return (
    <Card title="Key contacts">
      <table className="home-table"><thead><tr><th>Organization</th><th>Contact (fictional)</th></tr></thead>
        <tbody>{ROLE_GROUPS.flatMap((g) => g.entities).map((e) => (
          <tr key={e.id}><td>{e.name}</td><td>Duty officer, {e.name} (fictional contact)</td></tr>
        ))}</tbody></table>
      <p className="rs-note" style={{ marginTop: 10 }}>Real organizations, role titles only — no personal names, phone numbers, or emails.</p>
    </Card>
  );
}

// ── Forecast & Alerts (lightweight: links to the Map; Government holds/advances on Home) ──
function ForecastBody({ seat, snap }: any) {
  const ctx = snap ? makeFmtCtx(snap) : null;
  const colorEvents = ctx ? (snap?.log ?? []).filter((e: any) => ["COLOR", "OVERRIDE_COLOR", "HOLD_COLOR", "RELEASE_HOLD"].includes(e.type)).slice(-8).reverse().map((e: any) => fmtEvent(e, ctx)) : [];
  return (
    <>
      <Card title="The official forecast drives the alert color">
        <p className="rs-note">One forecast (SIAT-CT stages) is the shared trigger; the color advances on its own.
          The Government can hold it or advance early from Home. <a href="/">Open the full map →</a></p>
      </Card>
      <Card title="Alert-color history">
        {colorEvents.length === 0 ? <p className="rs-note">Still at the opening color.</p> : <ul className="home-list">{colorEvents.map((t: string, i: number) => <li key={i}>{titleStages(t)}</li>)}</ul>}
      </Card>
    </>
  );
}

function nameOf(snap: any, id: string) { return (snap?.sites ?? []).find((s: any) => s.id === id)?.name ?? id; }
