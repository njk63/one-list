import { useEffect } from "react";
import { useGame } from "../game/gameStore";
import { ProjectorMap } from "../map/ProjectorMap";
import { levelForEvent } from "../verification";
import { fmtH, fmtEvent, makeFmtCtx } from "../format";
import { StageBlock, StageTimeline, Ticker, ImpactLegend, VerifBadge, stageVar } from "../components/design";
import { BridgeLogo } from "../components/BridgeLogo";

const pct = (n: number) => `${Math.round(n * 100)}%`;
const LAYERS = { gov: true, ngo: true, companies: true, forecast: true, impact: true };
// Source descriptor shown on each list row's meta line (where the record came from).
const SOURCE: Record<string, string> = {
  RECEIPT: "Receiver log", DISPATCH: "Movement", ARRIVED: "Delivery", PLEDGE_RELEASED: "Pledge released", OFFER: "Offer",
};
// The trade-off question per inject (spec §5.3), shown in bold in the lower third.
const INJECT_ASK: Record<string, string> = {
  INJ1: "Run Green and Yellow together, or wait for a waiver?",
  INJ2: "Reroute trucks, or reassign goods already committed?",
  INJ3: "Who covers the gap? Does PROFECO act?",
  INJ4: "Do NGOs and firms comply, work around it, or negotiate?",
};

// Projector (DESIGN projector-mockup): full-bleed map; stage block hero top-left;
// brand + four scores + The list on the right; inject lower-third; impact legend;
// stage timeline + ticker along the bottom. Driven by the live Control game.
export function Projector() {
  const { snap, connect } = useGame();
  useEffect(() => { connect(); document.body.classList.add("projector"); return () => document.body.classList.remove("projector"); }, [connect]);
  if (!snap) return <div className="proj proj-connecting"><div className="ex-wm">Puente</div><p>Connecting…</p></div>;
  const f = snap.frame;
  const ctx = makeFmtCtx(snap);
  const activeInject = snap.injectsFired.length ? snap.injects.find((i: any) => i.id === snap.injectsFired[snap.injectsFired.length - 1]) : null;
  const listRows = snap.log.filter((e) => ["PLEDGE_RELEASED", "DISPATCH", "ARRIVED", "RECEIPT", "OFFER"].includes(e.type)).slice(-2).reverse();
  const tickerLines = snap.log.slice(-8).reverse().map((e) => fmtEvent(e, ctx));
  const round = snap.rounds.find((r: any) => r.color === f.color);
  const roundN = round && Number.isInteger(round.n) && round.n > 0 ? round.n : undefined;
  const recalled = snap.scores.pledgesRecalledUnits;

  return (
    <div className="proj">
      <ProjectorMap frame={f} layers={LAYERS} issues={snap.issues} />

      <div className="proj-stage"><StageBlock color={f.color} hMinus={f.hMinus} category={f.category} round={roundN} /></div>
      <div className="proj-brand glass">
        <BridgeLogo size={40} />
        <div>
          <div className="wordmark">Puente</div>
          <div className="tag">Hurricane Delta-26, readiness pact prototype</div>
        </div>
      </div>
      <div className="proj-illus">Illustrative scenario · fictional storm · no organization has committed to these figures</div>
      {snap.clock.frozen && <div className="proj-frozen">Platform frozen · network down</div>}

      <div className="proj-rail">
        <div className="glass proj-scores">
          <Score v={pct(snap.scores.shelterNeedsMetBeforeLandfall)} label="of shelter needs met before landfall" sub={`Today, without the pact: ${pct(snap.today.shelterNeedsMetBeforeLandfall)}`} />
          <Score v={String(snap.scores.trucksStranded)} label="trucks stranded in the storm core" sub="Today: 0, because nothing moved" />
          <Score v={pct(snap.scores.pledgesKept)} label="of pledges released on time"
            sub={recalled > 0 ? `${recalled} units recalled under the capacity clause` : `Today: ${pct(snap.today.pledgesKept)}`} note={recalled > 0} />
          <Score v={String(snap.scores.duplicateDeliveries)} label="duplicate deliveries" sub="Today: 0" />
        </div>
        <div className="glass proj-list">
          <h2>The list, latest</h2>
          {listRows.length === 0 && <div className="row">No deliveries logged yet.</div>}
          {listRows.map((e) => (
            <div key={e.seq} className="row">
              <span className="sentence">{fmtEvent(e, ctx)}</span>
              <div className="meta"><VerifBadge level={levelForEvent(e)} /><span className="num">{fmtH(e.t - 76)}</span><span>{SOURCE[e.type] ?? "Record"}</span></div>
            </div>
          ))}
        </div>
        <div className="proj-legend"><ImpactLegend /></div>
      </div>

      {activeInject && (
        <div className="glass proj-inject" style={{ ["--edge" as any]: stageVar(f.color) }}>
          <div className="title">{activeInject.title}</div>
          <div className="effect">{activeInject.text}</div>
          {INJECT_ASK[activeInject.id] && <div className="ask">{INJECT_ASK[activeInject.id]}</div>}
        </div>
      )}

      <div className="proj-timeline"><StageTimeline nowH={f.hMinus} /></div>
      <Ticker lines={tickerLines} />
    </div>
  );
}

function Score({ v, label, sub, note }: { v: string; label: string; sub: string; note?: boolean }) {
  return (
    <div className="score">
      <div className="v num">{v}</div>
      <div className="l">{label}<span className={"t" + (note ? " note" : "")}>{sub}</span></div>
    </div>
  );
}
