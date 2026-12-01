import { useEffect, useState } from "react";
import { useGame } from "../game/gameStore";

const SIAT: Record<string, string> = { BLUE: "#2563EB", GREEN: "#16A34A", YELLOW: "#EAB308", ORANGE: "#EA580C", RED: "#DC2626", AFTER: "#64748B" };
const COMMODITIES = ["WAT", "FOD", "HYG", "NFI", "GEN", "SAW"];
const COLORS = ["BLUE", "GREEN", "YELLOW", "ORANGE", "RED", "AFTER"];

export function Control() {
  const { snap, connected, pin, setPin, connect, control } = useGame();
  const [msg, setMsg] = useState("");
  useEffect(() => { connect(); }, [connect]);

  const run = async (type: string, payload?: any) => {
    const r = await control(type, payload);
    setMsg(r.ok ? `✓ ${type}` : `✗ ${type}: ${r.reason || r.error || "failed"}`);
  };

  if (!snap) return <div className="page"><p><a href="/">← Map</a></p><h1>Control</h1><p>{connected ? "Loading game…" : "Connecting…"}</p></div>;
  const f = snap.frame;

  return (
    <div className="page control">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <a href="/">← Map</a>
        <h1 style={{ margin: 0 }}>Control</h1>
        <span className="color-chip" style={{ background: SIAT[f.color], color: f.color === "YELLOW" ? "#111" : "#fff" }}>{f.color}</span>
        <span className="tabular">H{f.hMinus <= 0 ? "" : "+"}{f.hMinus} · Cat {f.category} · {snap.clock.playing ? "running" : "paused"} ×{snap.clock.rate}{snap.clock.frozen ? " · FROZEN" : ""}</span>
        <span className="pill">{connected ? "live" : "offline"} · {snap.runId}</span>
        <label style={{ marginLeft: "auto" }}>PIN <input value={pin} onChange={(e) => setPin(e.target.value)} style={{ width: 80 }} /></label>
      </div>
      {msg && <div className="notice" style={{ padding: "6px 10px" }}>{msg}</div>}

      <div className="ctrl-grid">
        <section className="card">
          <h3>Clock</h3>
          <div className="btns">
            <button className="btn" onClick={() => run(snap.clock.playing ? "pause" : "play")}>{snap.clock.playing ? "⏸ Pause" : "▶ Play"}</button>
            <button className="btn ghost" onClick={() => run("step", { hours: 2 })}>Step +2h</button>
            <button className="btn ghost" onClick={() => run("nextRound")}>Next round ▶</button>
          </div>
          <div className="btns">
            <label>Rate <input type="range" min={1} max={6} value={snap.clock.rate} onChange={(e) => run("setRate", { rate: +e.target.value })} /> {snap.clock.rate} gh/min</label>
          </div>
          <div className="btns">
            <label>Jump to H <input type="number" defaultValue={f.hMinus} id="jumpH" style={{ width: 70 }} /></label>
            <button className="btn ghost" onClick={() => run("jump", { H: +(document.getElementById("jumpH") as HTMLInputElement).value })}>Jump</button>
            <label title="Bots fill empty seats"><input type="checkbox" checked={snap.clock.botsOn} onChange={(e) => run("bots", { on: e.target.checked })} /> bots</label>
          </div>
          <div className="btns"><button className="btn" style={{ background: "#b91c1c" }} onClick={() => confirm("Reset to pre-game?") && run("reset")}>Reset</button></div>
        </section>

        <section className="card">
          <h3>Injects & freeze</h3>
          <div className="btns">
            {snap.injects.map((inj) => (
              <button key={inj.id} className="btn ghost" disabled={snap.injectsFired.includes(inj.id)}
                title={inj.text} onClick={() => run("inject", { id: inj.id })}>
                {snap.injectsFired.includes(inj.id) ? "✓ " : ""}{inj.id}: {inj.title}
              </button>
            ))}
          </div>
          <div className="btns">
            <button className="btn ghost" onClick={() => run("freeze", { hours: 6 })}>Outage 6h</button>
            <button className="btn ghost" onClick={() => run("unfreeze")}>Unfreeze</button>
          </div>
        </section>

        <ActAsRole snap={snap} run={run} />

        <section className="card">
          <h3>Scores (pact vs today)</h3>
          <div className="kv">
            <span className="k">Shelter needs met (H0)</span><span>{pct(snap.scores.shelterNeedsMetBeforeLandfall)} <span className="m-today">· today {pct(snap.today.shelterNeedsMetBeforeLandfall)}</span></span>
            <span className="k">Trucks stranded</span><span>{snap.scores.trucksStranded} <span className="m-today">· today {snap.today.trucksStranded}</span></span>
            <span className="k">Pledges kept</span><span>{pct(snap.scores.pledgesKept)}</span>
            <span className="k">Duplicates</span><span>{snap.scores.duplicateDeliveries}</span>
            <span className="k">Needs list</span><span>{f.needsApproved ? "EOC-approved" : "AI draft (awaiting EOC)"}</span>
          </div>
          <div className="btns" style={{ marginTop: 8 }}>
            <a className="btn ghost" href="/api/game/export.jsonl" download>Export events (.jsonl)</a>
            <a className="btn ghost" href="/api/game/scores.csv" download>Scores (.csv)</a>
            <a className="btn ghost" href="/log">Ledger</a>
            <a className="btn ghost" href="/projector" target="_blank">Projector ↗</a>
          </div>
        </section>
      </div>

      <section className="card">
        <h3>EOC board</h3>
        <div className="eoc-cols">
          <div><div className="eoc-h">Needs uncovered</div>{f.shelters.filter((s: any) => s.coverage < 0.999).sort((a: any, b: any) => a.coverage - b.coverage).slice(0, 6).map((s: any) => <div key={s.id} className="eoc-item">{s.name.replace("Shelter · ", "")} <span className="pill">{pct(s.coverage)}</span></div>)}{f.shelters.every((s: any) => s.coverage >= 0.999) && <div className="eoc-item">all covered</div>}</div>
          <div><div className="eoc-h">Pledges</div>{["GREEN", "YELLOW", "AFTER"].map((c) => { const ps = snap.pledges.filter((p: any) => p.releaseColor === c); const rel = ps.filter((p: any) => p.status === "released").length; return <div key={c} className="eoc-item">{c}: {rel}/{ps.length} released</div>; })}</div>
          <div><div className="eoc-h">Issues</div><div className="eoc-item">Stranded trucks: {snap.scores.trucksStranded}</div><div className="eoc-item">Rejected actions: {snap.log.filter((e) => e.type === "REJECTED").length}</div><div className="eoc-item">Zone losses: {snap.log.filter((e) => e.type === "ZONE_LOSS").length}</div></div>
          <div><div className="eoc-h">Injects fired</div>{snap.injectsFired.length ? snap.injectsFired.map((id) => <div key={id} className="eoc-item">{id}</div>) : <div className="eoc-item">none</div>}</div>
        </div>
      </section>

      <section className="card">
        <h3>Event log (latest) · {snap.logLen} total</h3>
        <div className="logfeed">
          {snap.log.slice(-14).reverse().map((e) => (
            <div key={e.seq} className="logrow">
              <span className="pill">{e.actor}</span> <b>{e.type}</b> <span style={{ color: "var(--muted)" }}>{summarize(e)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ActAsRole({ snap, run }: { snap: any; run: (t: string, p?: any) => void }) {
  const [role, setRole] = useState("N1");
  const [from, setFrom] = useState("CRM-CHI");
  const [to, setTo] = useState("ACA-01");
  const [commodity, setCommodity] = useState("WAT");
  const [qty, setQty] = useState(10);
  return (
    <section className="card">
      <h3>Act as role</h3>
      <div className="btns">
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          {snap.roles.map((r: any) => <option key={r.id} value={r.id}>{r.id} · {r.name}</option>)}
        </select>
      </div>
      <div className="btns" style={{ gap: 6 }}>
        <button className="btn ghost" onClick={() => run("act", { type: "APPROVE_NEEDS", actor: role })}>Approve needs</button>
        <button className="btn ghost" onClick={() => run("act", { type: "ISSUE_WAIVER", actor: role })}>Issue waiver</button>
      </div>
      <div className="btns" style={{ gap: 6 }}>
        {COLORS.map((c) => <button key={c} className="btn ghost" style={{ padding: "4px 7px" }} onClick={() => run("act", { type: "OVERRIDE_COLOR", actor: role, payload: { color: c } })}>{c[0] + c.slice(1, 3)}</button>)}
      </div>
      <div className="btns" style={{ gap: 6 }}>
        {["accept", "negotiate", "reject"].map((d) => <button key={d} className="btn ghost" onClick={() => run("act", { type: "ROUTING_DECISION", actor: role, payload: { decision: d } })}>Routing: {d}</button>)}
      </div>
      <div style={{ marginTop: 8, fontSize: 12, color: "var(--muted)" }}>Dispatch</div>
      <div className="btns" style={{ gap: 4, flexWrap: "wrap" }}>
        <select value={from} onChange={(e) => setFrom(e.target.value)} style={{ maxWidth: 150 }}>{snap.sites.map((s: any) => <option key={s.id} value={s.id}>{s.id}</option>)}</select>
        →
        <select value={to} onChange={(e) => setTo(e.target.value)} style={{ maxWidth: 150 }}>{snap.sites.map((s: any) => <option key={s.id} value={s.id}>{s.id}</option>)}</select>
        <select value={commodity} onChange={(e) => setCommodity(e.target.value)}>{COMMODITIES.map((c) => <option key={c}>{c}</option>)}</select>
        <input type="number" value={qty} onChange={(e) => setQty(+e.target.value)} style={{ width: 60 }} />
        <button className="btn" onClick={() => run("act", { type: "DISPATCH", actor: role, payload: { fromSiteId: from, toSiteId: to, commodity, qty } })}>Dispatch</button>
      </div>
    </section>
  );
}

const pct = (n: number) => `${Math.round(n * 100)}%`;
function summarize(e: any): string {
  const p = e.payload || {};
  if (e.type === "DISPATCH") return `${p.commodity} ×${p.qty} ${p.from || p.fromSiteId || ""}→${p.to || p.toSiteId || ""}`;
  if (e.type === "REJECTED") return `${p.action}: ${p.reason}`;
  if (e.type === "COLOR") return p.color;
  if (e.type === "INJECT") return p.id;
  if (e.type === "ARRIVED") return `${p.shipmentId}${p.byH0 ? " (by H0)" : ""}`;
  if (e.type === "PLEDGE_RELEASED") return p.pledgeId;
  return JSON.stringify(p).slice(0, 60);
}
