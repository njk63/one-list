import { useEffect } from "react";
import { useGame } from "../game/gameStore";

const SIAT: Record<string, string> = { BLUE: "#2563EB", GREEN: "#16A34A", YELLOW: "#EAB308", ORANGE: "#EA580C", RED: "#DC2626", AFTER: "#64748B" };
const BAND: Record<string, string> = { BLUE: "72+ h", GREEN: "72–24 h", YELLOW: "60–12 h", ORANGE: "36–6 h", RED: "under 18 h", AFTER: "impact → recovery" };
const pct = (n: number) => `${Math.round(n * 100)}%`;

// §10.1 projector: narrative level — color, four scores, the List, ticker, inject.
export function Projector() {
  const { snap, connect } = useGame();
  useEffect(() => { connect(); document.body.classList.add("projector"); return () => document.body.classList.remove("projector"); }, [connect]);
  if (!snap) return <div className="proj"><h1>ONE LIST · connecting…</h1></div>;
  const f = snap.frame;
  const activeInject = snap.injectsFired.length ? snap.injects.find((i) => i.id === snap.injectsFired[snap.injectsFired.length - 1]) : null;
  const listRows = snap.log.filter((e) => ["PLEDGE_RELEASED", "DISPATCH", "ARRIVED"].includes(e.type)).slice(-8).reverse();
  const ticker = snap.log.slice(-6).reverse();

  return (
    <div className="proj">
      <div className="proj-top">
        <div className="proj-brand">ONE LIST · Readiness Pact Platform <span className="proto">(prototype)</span></div>
        <div className="proj-colorbox" style={{ background: SIAT[f.color] }}>
          <span className="proj-color" style={{ color: f.color === "YELLOW" ? "#111" : "#fff" }}>{f.color} · {BAND[f.color]}</span>
          <span className="proj-h" style={{ color: f.color === "YELLOW" ? "#111" : "#fff" }}>H{f.hMinus <= 0 ? "" : "+"}{f.hMinus} · Cat {f.category}</span>
        </div>
        {snap.clock.frozen && <div className="proj-frozen">PLATFORM FROZEN · network down</div>}
      </div>

      <div className="proj-body">
        <div className="proj-scores">
          <Big label="Shelter needs met before landfall" v={pct(f.coverage)} today={pct(snap.today.shelterNeedsMetBeforeLandfall)} />
          <Big label="Trucks stranded in the zone" v={String(f.strandedSoFar)} today={String(snap.today.trucksStranded)} />
          <Big label="Pledges kept" v={pct(snap.scores.pledgesKept)} today={pct(snap.today.pledgesKept)} />
          <Big label="Duplicate deliveries" v={String(f.duplicatesSoFar)} today="0" />
        </div>

        <div className="proj-right">
          {activeInject && <div className="proj-inject"><div className="pi-title">{activeInject.title}</div><div className="pi-text">{activeInject.text}</div></div>}
          <div className="proj-list">
            <div className="pl-head">The List · latest</div>
            {listRows.map((e) => (
              <div key={e.seq} className="pl-row">
                <span className="pl-kind">{e.type === "PLEDGE_RELEASED" ? "Pledge" : e.type === "DISPATCH" ? "Move" : "Delivery"}</span>
                <span>{detail(e)}</span>
                <span className="pl-time">H{Math.round(e.t - 76)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="proj-ticker">{ticker.map((e) => `${e.actor} ${e.type} ${detail(e)} · H${Math.round(e.t - 76)}`).join("   —   ")}</div>
      <div className="proj-badge">Illustrative scenario · fictional storm · no organization has committed to these figures</div>
    </div>
  );
}
function Big({ label, v, today }: { label: string; v: string; today: string }) {
  return <div className="proj-metric"><div className="pm-val tabular">{v}</div><div className="pm-label">{label}</div><div className="pm-today">today: {today}</div></div>;
}
function detail(e: any): string {
  const p = e.payload || {};
  if (e.type === "DISPATCH") return `${p.commodity} ×${p.qty} → ${p.to || p.toSiteId}`;
  if (e.type === "PLEDGE_RELEASED") return p.pledgeId;
  if (e.type === "ARRIVED") return p.shipmentId + (p.byH0 ? " (by H0)" : "");
  return JSON.stringify(p).slice(0, 40);
}
