import { useEffect, useState } from "react";
import { useGame } from "../game/gameStore";
import { RoleConsole } from "./RoleConsole";
import { fmtH, makeFmtCtx, pledgeLabel, qtyItem } from "../format";

const SIAT: Record<string, string> = { BLUE: "#2563EB", GREEN: "#16A34A", YELLOW: "#EAB308", ORANGE: "#EA580C", RED: "#DC2626", AFTER: "#64748B" };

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
        <span className="tabular">{fmtH(f.hMinus)} · Cat {f.category} · {snap.clock.playing ? "running" : "paused"} ×{snap.clock.rate}{snap.clock.frozen ? " · FROZEN" : ""}</span>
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
            <label>Jump to H <input type="number" defaultValue={Math.round(f.hMinus)} id="jumpH" style={{ width: 70 }} /></label>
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
          <div className="btns">
            <button className="btn ghost" title="Extra bank (§5.6): sender logs 40, receiver logs 28 → Discrepancy" onClick={() => run("extraDiscrepancy")}>Extra: 40/28 discrepancy</button>
          </div>
        </section>

        <RoleConsole snap={snap} run={run} />

        <section className="card">
          <h3>Scores (pact vs today)</h3>
          <div className="kv">
            <span className="k">Shelter needs met (H0)</span><span>{pct(snap.scores.shelterNeedsMetBeforeLandfall)} <span className="m-today">· today {pct(snap.today.shelterNeedsMetBeforeLandfall)}</span></span>
            <span className="k">Trucks stranded</span><span>{snap.scores.trucksStranded} <span className="m-today">· today {snap.today.trucksStranded}</span></span>
            <span className="k">Pledges kept</span><span>{pct(snap.scores.pledgesKept)}</span>
            {snap.scores.pledgesRecalledUnits > 0 && <><span className="k">recalled (capacity clause)</span><span>{snap.scores.pledgesRecalledUnits} units</span></>}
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

      <OffersPanel snap={snap} run={run} />

      <EocBoard snap={snap} />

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

// §8.5c R6: The List — Pledges beside Offers; G1 allocates an open Offer to an
// uncovered destination (creates the shipment; the company still routes it).
function OffersPanel({ snap, run }: { snap: any; run: (t: string, p?: any) => void }) {
  const offers = snap.offers ?? [];
  const uncovered = snap.frame.shelters.filter((s: any) => s.coverage < 0.999);
  const [dest, setDest] = useState<Record<string, string>>({});
  const firstUncovered = uncovered[0]?.id ?? snap.frame.shelters[0]?.id;
  const ctx = makeFmtCtx(snap);
  return (
    <section className="card">
      <h3>The List · Pledges &amp; Offers</h3>
      <div className="list-two">
        <div>
          <div className="eoc-h">Pledges ({snap.pledges.filter((p: any) => p.status === "released").length}/{snap.pledges.length} released)</div>
          {snap.pledges.map((p: any) => (
            <div key={p.id} className="eoc-item">
              <span className="pill">{p.releaseColor}</span> {pledgeLabel(p, ctx)}
              <span className={"mini " + (p.status === "released" ? "ok" : p.status === "cannot" ? "bad" : "")}>{p.response?.response ?? p.status}</span>
            </div>
          ))}
        </div>
        <div>
          <div className="eoc-h">Offers (over-capacity, EOC can allocate)</div>
          {offers.length === 0 && <div className="eoc-item muted">none posted</div>}
          {offers.map((o: any) => (
            <div key={o.id} className="eoc-item">
              <b>{qtyItem(o.commodity, o.qty)}</b> · {ctx.roleName(o.company)} @ {ctx.siteName(o.fromSiteId)}
              {o.status === "allocated" ? <span className="mini ok">→ {ctx.siteName(o.toSiteId)}</span> : (
                <span className="responder">
                  <select value={dest[o.id] ?? firstUncovered} onChange={(e) => setDest((d) => ({ ...d, [o.id]: e.target.value }))}>
                    {snap.frame.shelters.map((s: any) => <option key={s.id} value={s.id}>{s.name.replace("Shelter · ", "")} ({Math.round(s.coverage * 100)}%)</option>)}
                  </select>
                  <button className="btn xs" onClick={() => run("act", { type: "ALLOCATE_OFFER", actor: "G1", payload: { offerId: o.id, toSiteId: dest[o.id] ?? firstUncovered } })}>Allocate (G1)</button>
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// §8.5a R9: EOC Operations Board — the four spec columns. Exceptions first; the
// on-track majority in each column collapses to a count.
function EocBoard({ snap }: { snap: any }) {
  const f = snap.frame;
  const ctx = makeFmtCtx(snap);
  const uncovered = f.shelters.filter((s: any) => s.coverage < 0.999).sort((a: any, b: any) => a.coverage - b.coverage);
  const covered = f.shelters.length - uncovered.length;

  // Requests pending = government decisions/allocations awaiting action.
  const requests: string[] = [];
  if (!f.needsApproved) requests.push("Needs list awaiting EOC approval");
  if (["YELLOW", "ORANGE", "RED", "AFTER"].includes(f.color) && !f.waiversActive) requests.push("Zone-entry waiver awaiting G4");
  if (f.routingOrder && (!f.routingDecision || f.routingDecision === "")) requests.push("SEDENA routing order awaiting G1 ruling");
  for (const o of (snap.offers ?? [])) if (o.status === "open") requests.push(`Offer of ${qtyItem(o.commodity, o.qty)} (${ctx.roleName(o.company)}) awaiting allocation`);

  const openIssues = (snap.issues ?? []).filter((i: any) => i.status === "open");
  const exceptions = openIssues.filter((i: any) => i.severity !== "low");
  const lowCount = openIssues.length - exceptions.length;

  // Commitments late = refused ("cannot") or partial; released/filed are on track.
  const late = snap.pledges.filter((p: any) => p.status === "cannot" || p.response?.response === "partial");
  const onTrack = snap.pledges.length - late.length;

  return (
    <section className="card">
      <h3>EOC Operations Board</h3>
      <div className="eoc-cols">
        <div>
          <div className="eoc-h">Needs uncovered ({uncovered.length})</div>
          {uncovered.slice(0, 7).map((s: any) => <div key={s.id} className="eoc-item ex">{s.name.replace("Shelter · ", "")} <span className="pill">{pct(s.coverage)}</span></div>)}
          {covered > 0 && <div className="eoc-item eoc-count">{covered} covered ✓</div>}
          {uncovered.length === 0 && <div className="eoc-item">all shelters covered</div>}
        </div>
        <div>
          <div className="eoc-h">Requests pending ({requests.length})</div>
          {requests.slice(0, 8).map((r, i) => <div key={i} className="eoc-item ex">{r}</div>)}
          {requests.length === 0 && <div className="eoc-item eoc-count">none pending</div>}
        </div>
        <div>
          <div className="eoc-h">Issues open ({openIssues.length})</div>
          {exceptions.slice(0, 8).map((i: any) => <div key={i.id} className="eoc-item ex"><span className={"sev sev-" + i.severity}>{i.type}</span> {i.text}</div>)}
          {lowCount > 0 && <div className="eoc-item eoc-count">{lowCount} low-severity</div>}
          {openIssues.length === 0 && <div className="eoc-item eoc-count">none open</div>}
        </div>
        <div>
          <div className="eoc-h">Commitments late ({late.length})</div>
          {late.map((p: any) => <div key={p.id} className="eoc-item ex">{pledgeLabel(p, ctx)} <span className="mini bad">{p.response?.response ?? p.status}</span></div>)}
          <div className="eoc-item eoc-count">{onTrack} on track</div>
        </div>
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
