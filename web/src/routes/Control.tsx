import { useEffect, useState } from "react";
import { useGame } from "../game/gameStore";
import { RoleConsole } from "./RoleConsole";
import { fmtH, makeFmtCtx, pledgeLabel, qtyItem, issueLabel, issueText, fmtEvent } from "../format";
import { stageVar, onStage, STAGE_META } from "../components/design";

const SIAT: Record<string, string> = { BLUE: "#2F6FEB", GREEN: "#1FA35B", YELLOW: "#E7B416", ORANGE: "#EA6A12", RED: "#D8322E", AFTER: "#8C96A3" };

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
  const round = snap.rounds.find((r: any) => r.color === f.color);
  const roundLabel = round ? (Number.isInteger(round.n) && round.n > 0 ? `Round ${round.n} of 4` : round.n === 3.5 ? "Landfall" : "") : "";
  const injTitle = new Map<string, string>(snap.injects.map((i: any) => [i.id, i.title]));
  const ctx = makeFmtCtx(snap);

  return (
    <div className="control-page">
      <div className="rs-illus">Illustrative scenario · fictional storm · no organization has committed to these figures</div>
      {/* Top bar: stage, time, and the one primary button (Next round) */}
      <div className="glass ctrl-bar">
        <span className="ctrl-wm">Puente</span>
        <a className="ctrl-home" href="/">Map</a>
        <span className="color-chip" style={{ background: SIAT[f.color], color: onStage(f.color) }}>{STAGE_META[f.color]?.name ?? f.color}</span>
        <span className="ctrl-h num">{fmtH(f.hMinus)}</span>
        <span className="ctrl-sub">Category {f.category}{roundLabel ? ` · ${roundLabel}` : ""}{snap.clock.frozen ? " · frozen" : ""}</span>
        <button className="btn primary" onClick={() => run("nextRound")}>Next round</button>
        <button className="btn ghost" onClick={() => run(snap.clock.playing ? "pause" : "play")}>{snap.clock.playing ? "Pause" : "Play"}</button>
        <label className="ctrl-rate">Rate <input type="range" min={1} max={6} value={snap.clock.rate} onChange={(e) => run("setRate", { rate: +e.target.value })} /> <span className="num">{snap.clock.rate}</span></label>
        <label className="ctrl-chk" title="Bots fill empty seats"><input type="checkbox" checked={snap.clock.botsOn} onChange={(e) => run("bots", { on: e.target.checked })} /> bots</label>
        <span className="spacer" />
        <span className="pill">{connected ? "live" : "offline"}</span>
        <label className="ctrl-pin">PIN <input value={pin} onChange={(e) => setPin(e.target.value)} /></label>
        <a className="btn ghost" href="/projector" target="_blank">Projector</a>
        <button className="btn ghost" title="Clean slate: a fresh run (the current one is kept on disk). A restart otherwise resumes the run in progress."
          onClick={() => { if (confirm("Start a new run? This clears the live game for everyone and begins a fresh run.")) run("reset"); }}>Start a new run</button>
      </div>
      {msg && <div className="ctrl-msg">{msg}</div>}

      <div className="ctrl-cols">
        {/* Column 1: run of show */}
        <section className="glass col">
          <h3>Run of show</h3>
          <div className="ros">
            {snap.rounds.filter((r: any) => Number.isInteger(r.n)).map((r: any) => {
              const cur = r.color === f.color;
              const past = ["BLUE", "GREEN", "YELLOW", "ORANGE", "RED", "AFTER"].indexOf(f.color) > ["BLUE", "GREEN", "YELLOW", "ORANGE", "RED", "AFTER"].indexOf(r.color);
              return (
                <div key={r.n} className={"ros-row" + (cur ? " cur" : past ? " past" : "")}>
                  <span className="ros-dot" style={{ background: SIAT[r.color] }} />
                  <span className="ros-n num">{r.n}</span>
                  <span className="ros-name">{STAGE_META[r.color]?.name ?? r.color}</span>
                  {r.inject && <span className="ros-inj">{injTitle.get(r.inject) ?? r.inject}</span>}
                  <span className="ros-stat">{past ? "✓" : cur ? "now" : ""}</span>
                </div>
              );
            })}
          </div>
          <div className="ctrl-sub2">Extra injects</div>
          <div className="btns">
            {snap.injects.map((inj) => (
              <button key={inj.id} className="btn ghost xs" disabled={snap.injectsFired.includes(inj.id)} title={inj.text} onClick={() => run("inject", { id: inj.id })}>
                {snap.injectsFired.includes(inj.id) ? "✓ " : ""}{inj.title}
              </button>
            ))}
          </div>
          <div className="ctrl-sub2">Resilience & clock</div>
          <div className="btns">
            <button className="btn ghost xs" onClick={() => run("freeze", { hours: 6 })}>Outage 6h</button>
            <button className="btn ghost xs" onClick={() => run("unfreeze")}>Unfreeze</button>
            <button className="btn ghost xs" title="Extra bank (§5.6): company logs 40, Cruz Roja logs 28 → Discrepancy" onClick={() => run("extraDiscrepancy")}>Extra: 40/28 discrepancy</button>
          </div>
          <div className="btns">
            <button className="btn ghost xs" onClick={() => run("step", { hours: 2 })}>Step +2h</button>
            <label className="ctrl-chk">Jump H <input type="number" defaultValue={Math.round(f.hMinus)} id="jumpH" style={{ width: 60 }} /></label>
            <button className="btn ghost xs" onClick={() => run("jump", { H: +(document.getElementById("jumpH") as HTMLInputElement).value })}>Jump</button>
            <button className="btn ghost xs danger" onClick={() => confirm("Reset to pre-game?") && run("reset")}>Reset</button>
          </div>
        </section>

        {/* Column 2: act as role */}
        <RoleConsole snap={snap} run={run} />

        {/* Column 3: EOC board + scores */}
        <div className="col-eoc">
          <EocBoard snap={snap} />
          <section className="glass card">
            <h3>Scores · pact vs today</h3>
            <div className="kv">
              <span className="k">Shelter needs met (H0)</span><span>{pct(snap.scores.shelterNeedsMetBeforeLandfall)} <span className="m-today">· today {pct(snap.today.shelterNeedsMetBeforeLandfall)}</span></span>
              <span className="k">Trucks stranded</span><span>{snap.scores.trucksStranded} <span className="m-today">· today {snap.today.trucksStranded}</span></span>
              <span className="k">Pledges kept</span><span>{pct(snap.scores.pledgesKept)}</span>
              {snap.scores.pledgesRecalledUnits > 0 && <><span className="k">recalled (capacity clause)</span><span>{snap.scores.pledgesRecalledUnits} units</span></>}
              <span className="k">Duplicates</span><span>{snap.scores.duplicateDeliveries}</span>
              <span className="k">Needs list</span><span>{f.needsApproved ? "EOC-approved" : "AI draft (awaiting EOC)"}</span>
            </div>
            <div className="btns" style={{ marginTop: 8 }}>
              <a className="btn ghost xs" href="/api/game/export.jsonl" download>Events .jsonl</a>
              <a className="btn ghost xs" href="/api/game/scores.csv" download>Scores .csv</a>
              <a className="btn ghost xs" href="/log">Ledger</a>
            </div>
          </section>
        </div>
      </div>

      <OffersPanel snap={snap} run={run} />

      <section className="glass card">
        <h3>Event log (latest) · {snap.logLen} total</h3>
        <div className="logfeed">
          {snap.log.slice(-14).reverse().map((e) => (
            <div key={e.seq} className="logrow">
              {fmtEvent(e, ctx)} <span className="num" style={{ color: "var(--haze)" }}>{fmtH(e.t - 76)}</span>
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
          {exceptions.slice(0, 8).map((i: any) => <div key={i.id} className="eoc-item ex"><span className={"sev sev-" + i.severity}>{issueLabel(i.type)}</span> {issueText(i, ctx)}</div>)}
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
