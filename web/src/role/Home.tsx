// Home ("Now") for a role (MERGE-PLAN Role Page Pattern 3–10): the alert band, what
// changed since you last looked, what needs your action (with one engine action per
// row), four KPIs, one role-specific table, a map link, live-from-partners, and the
// next hours. One component for every role; all content is pulled from the live snap
// filtered to this entity. Buttons fire the entity's own actions via playerAct.
import { useState } from "react";
import { entityById } from "@one-list/shared";
import { useGame } from "../game/gameStore";
import { makeFmtCtx, fmtEvent } from "../format";
import { STAGE_META } from "../components/design";
import { actionItems, kpis, roleTable, sinceDigest, partners, nextHours, type ActionItem, type RowAction } from "./data";
import { MODULE_BY_ID } from "./modules";

const SIAT: Record<string, string> = { BLUE: "#1D4ED8", GREEN: "#15803D", YELLOW: "#FACC15", ORANGE: "#C2410C", RED: "#B91C1C", AFTER: "#475569" };
const onStage = (c: string) => (c === "YELLOW" ? "#1B1D20" : "#fff");

// The role's one-line job at this color.
const roleJob = (color: string) => STAGE_META[color]?.meaning ?? "";
const SOURCE_LABEL: Record<string, string> = { entity: "from a partner", ai: "AI layer", platform: "the platform" };

export function Home({ seat }: { seat: string }) {
  const { snap, playerAct } = useGame();
  const ent = entityById(seat);
  const group = ent?.group ?? "ngo";
  const [msg, setMsg] = useState("");
  const f = snap?.frame;
  const ctx = snap ? makeFmtCtx(snap) : null;

  const items = snap ? actionItems(snap, seat) : [];
  const kpiRow = snap ? kpis(snap, seat) : [];
  const table = snap ? roleTable(snap, seat) : { title: "", head: [], rows: [] };
  const digest = snap && ctx ? sinceDigest(snap, seat, (e) => fmtEvent(e, ctx)) : [];
  const live = snap && ctx ? partners(snap, seat, (e) => fmtEvent(e, ctx)) : [];
  const ladder = snap ? nextHours(snap, seat) : { now: [], nextColorSets: [] };

  const fire = async (a: RowAction) => {
    if (a.type === "_goto") { location.href = `/role/${a.payload.module}`; return; }
    const r = await playerAct(a.type, a.payload);
    setMsg(r.ok ? `✓ ${a.label}` : `✗ ${a.label}: ${r.reason ?? "rejected"}`);
  };

  // Government color controls (hold / advance early) — only G1.
  const colorControls = seat === "G1" && f ? (
    <div className="home-colorctl">
      {f.held
        ? <button className="btn" onClick={() => fire({ label: "Release hold", type: "RELEASE_HOLD" })}>Release hold</button>
        : <button className="btn ghost" onClick={() => fire({ label: "Hold color", type: "HOLD_COLOR" })}>Hold at {STAGE_META[f.color]?.name}</button>}
      <button className="btn ghost" onClick={() => fire({ label: "Advance early", type: "OVERRIDE_COLOR", payload: { color: nextOf(f.color) } })}>Advance early</button>
    </div>
  ) : null;

  return (
    <>
      {/* 3 · Alert band */}
      {f && (
        <div className="alert-band" style={{ background: SIAT[f.color], color: onStage(f.color) }}>
          <div className="ab-top"><span className="ab-name">{STAGE_META[f.color]?.name ?? f.color}</span>
            <span className="ab-meta">{f.category ? `Category ${f.category}` : "—"} · {landfallWords(f.hMinus)}{f.held ? " · held" : ""}</span></div>
          <div className="ab-job">{roleJob(f.color)}</div>
          <div className="ab-auto">The alert color changed on its own with the official forecast.{group === "government" ? " You can hold it or advance early." : ""}</div>
          {colorControls}
        </div>
      )}

      <h1 className="rs-h1">{ent?.name ?? seat}</h1>
      {msg && <div className={"home-msg " + (msg.startsWith("✓") ? "ok" : "bad")}>{msg}</div>}

      {/* 4 · Since you last looked */}
      <section className="rs-card">
        <h2>Since you last looked</h2>
        {digest.length === 0 && <p className="rs-note">Nothing new since your last visit.</p>}
        <ul className="home-list">
          {digest.map((d, i) => <li key={i}><a href={`/role/${d.module === "home" ? "" : d.module}`}>{d.text}</a></li>)}
        </ul>
      </section>

      {/* 5 · Needs your action */}
      <section className="rs-card">
        <h2>Needs your action <span className="rs-count">{items.length}</span></h2>
        {items.length === 0 && <p className="rs-note">You're clear for now. New items appear here as the storm advances.</p>}
        <div className="home-actions">
          {items.map((it: ActionItem) => (
            <div key={it.id} className="home-action">
              <div className="ha-main">
                <div className="ha-title">{it.title}</div>
                <div className="ha-sub">{SOURCE_LABEL[it.source]}{it.from ? ` · ${it.from}` : ""}{it.deadline ? ` · ${it.deadline}` : ""} · {MODULE_BY_ID[it.module].name}</div>
              </div>
              <div className="ha-btns">
                {it.actions.length === 0 && <span className="rs-note">waiting</span>}
                {it.actions.map((a, i) => (
                  <button key={i} className={"btn " + (a.variant === "ghost" ? "ghost" : a.variant === "danger" ? "danger" : "")} onClick={() => fire(a)}>{a.label}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6 · KPIs — one row of four values */}
      <section className="rs-card">
        <div className="home-kpis">
          {kpiRow.map((k, i) => (
            <div key={i} className="home-kpi">
              <div className="hk-v num">{k.value}</div>
              <div className="hk-l">{k.label}</div>
              {k.today != null && <div className="hk-t">Today: {k.today}</div>}
            </div>
          ))}
        </div>
      </section>

      {/* 7 · Role-specific table */}
      <section className="rs-card">
        <h2>{table.title}</h2>
        {table.rows.length === 0 ? <p className="rs-note">None right now.</p> : (
          <table className="home-table">
            <thead><tr>{table.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
            <tbody>{table.rows.slice(0, 10).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
          </table>
        )}
      </section>

      <div className="home-2col">
        {/* 8 · Your view of the map */}
        <section className="rs-card">
          <h2>Your view of the map</h2>
          <p className="rs-note">The shared map with your sites highlighted and everyone else dimmed.</p>
          <a className="btn" href="/">Open map →</a>
        </section>

        {/* 9 · Live from partners */}
        <section className="rs-card">
          <h2>Live from partners</h2>
          {live.length === 0 && <p className="rs-note">No partner activity yet.</p>}
          <ul className="home-list">{live.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </section>
      </div>

      {/* 10 · Next hours */}
      <section className="rs-card">
        <h2>Next hours</h2>
        {ladder.now.length === 0 && ladder.nextColorSets.length === 0 && <p className="rs-note">Nothing scheduled for you before the next color.</p>}
        {ladder.now.length > 0 && <><div className="home-sub">Due now</div><ul className="home-list">{ladder.now.map((t, i) => <li key={i}>{t}</li>)}</ul></>}
        {ladder.nextColorSets.length > 0 && <><div className="home-sub">The next color sets off</div><ul className="home-list">{ladder.nextColorSets.map((t, i) => <li key={i}>{t}</li>)}</ul></>}
      </section>
    </>
  );
}

const ORDER = ["BLUE", "GREEN", "YELLOW", "ORANGE", "RED", "AFTER"];
const nextOf = (c: string) => ORDER[Math.min(ORDER.length - 1, ORDER.indexOf(c) + 1)];
const landfallWords = (hMinus: number) => { const h = Math.round(hMinus); return h < 0 ? `landfall in ${Math.abs(h)} h` : h === 0 ? "at landfall" : `landfall ${h} h ago`; };
