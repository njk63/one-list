import { useEffect, useState } from "react";
import { useGame } from "../game/gameStore";
import { ProjectorMap } from "../map/ProjectorMap";
import { levelForEvent, VERIF_CLASS } from "../verification";
import { fmtH, fmtEvent, makeFmtCtx } from "../format";

const SIAT: Record<string, string> = { BLUE: "#2563EB", GREEN: "#16A34A", YELLOW: "#EAB308", ORANGE: "#EA580C", RED: "#DC2626", AFTER: "#64748B" };
const BAND: Record<string, string> = { BLUE: "72+ h", GREEN: "72–24 h", YELLOW: "60–12 h", ORANGE: "36–6 h", RED: "under 18 h", AFTER: "impact → recovery" };
const pct = (n: number) => `${Math.round(n * 100)}%`;
const LEGEND = [["gov", "Government"], ["ngo", "NGOs"], ["companies", "Companies"], ["forecast", "Forecast"], ["impact", "AI impact"]] as const;

// §10.1 projector: map left (1,280 px) + right rail (inject · List · scores),
// bottom ticker, one-line AI/Pact legend. The map shows the live team-run state.
export function Projector() {
  const { snap, connect } = useGame();
  const [layers, setLayers] = useState<Record<string, boolean>>({ gov: true, ngo: true, companies: true, forecast: true, impact: true });
  useEffect(() => { connect(); document.body.classList.add("projector"); return () => document.body.classList.remove("projector"); }, [connect]);
  if (!snap) return <div className="proj"><h1>ONE LIST · connecting…</h1></div>;
  const f = snap.frame;
  const ctx = makeFmtCtx(snap);
  const activeInject = snap.injectsFired.length ? snap.injects.find((i) => i.id === snap.injectsFired[snap.injectsFired.length - 1]) : null;
  const listRows = snap.log.filter((e) => ["PLEDGE_RELEASED", "DISPATCH", "ARRIVED", "RECEIPT", "OFFER"].includes(e.type)).slice(-8).reverse();
  const ticker = snap.log.slice(-6).reverse();
  const round = snap.rounds.find((r: any) => r.color === f.color);

  return (
    <div className="proj">
      <div className="proj-top">
        <div className="proj-brand">ONE LIST · Readiness Pact Platform <span className="proto">(prototype)</span></div>
        <div className="proj-colorbox" style={{ background: SIAT[f.color] }}>
          <span className="proj-color" style={{ color: f.color === "YELLOW" ? "#111" : "#fff" }}>{f.color} · {BAND[f.color]}</span>
          <span className="proj-h" style={{ color: f.color === "YELLOW" ? "#111" : "#fff" }}>{fmtH(f.hMinus)} · Cat {f.category}</span>
        </div>
        {round && <div className="proj-round">Round {round.n}/4</div>}
        {snap.clock.frozen && <div className="proj-frozen">PLATFORM FROZEN · network down</div>}
      </div>

      <div className="proj-body proj-body-map">
        <div className="proj-mapwrap">
          <ProjectorMap frame={f} layers={layers} issues={snap.issues} />
          <div className="proj-maplegend">
            {LEGEND.map(([k, label]) => (
              <label key={k} className={layers[k] ? "on" : ""}>
                <input type="checkbox" checked={layers[k]} onChange={(e) => setLayers((s) => ({ ...s, [k]: e.target.checked }))} /> {label}
              </label>
            ))}
          </div>
          <div className="proj-aitag">AI layer · better, faster information &nbsp;·&nbsp; Pact layer · coordination</div>
        </div>

        <div className="proj-right">
          {activeInject && <div className="proj-inject"><div className="pi-title">{activeInject.title}</div><div className="pi-text">{activeInject.text}</div></div>}
          <div className="proj-scorestrip">
            <Big label="Shelter needs met before landfall" v={pct(f.coverage)} today={pct(snap.today.shelterNeedsMetBeforeLandfall)} />
            <Big label="Trucks stranded in the zone" v={String(f.strandedSoFar)} today={String(snap.today.trucksStranded)} />
            <Big label="Pledges kept" v={pct(snap.scores.pledgesKept)} today={pct(snap.today.pledgesKept)} />
            <Big label="Duplicate deliveries" v={String(f.duplicatesSoFar)} today="0" />
          </div>
          <div className="proj-list">
            <div className="pl-head">The List · latest</div>
            {listRows.map((e) => {
              const lvl = levelForEvent(e);
              return (
                <div key={e.seq} className="pl-row">
                  <span className="pl-kind">{kindLabel(e.type)}</span>
                  <span>{detail(e)} <span className={"pl-badge " + VERIF_CLASS[lvl]}>{lvl}</span></span>
                  <span className="pl-time">{fmtH(e.t - 76)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="proj-ticker">{ticker.map((e) => `${fmtEvent(e, ctx)} · ${fmtH(e.t - 76)}`).join("   —   ")}</div>
      <div className="proj-badge">Illustrative scenario · fictional storm · no organization has committed to these figures</div>
    </div>
  );
}
function Big({ label, v, today }: { label: string; v: string; today: string }) {
  return <div className="proj-metric"><div className="pm-val tabular">{v}</div><div className="pm-label">{label}</div><div className="pm-today">today: {today}</div></div>;
}
function kindLabel(t: string): string {
  return t === "PLEDGE_RELEASED" ? "Pledge" : t === "DISPATCH" ? "Move" : t === "ARRIVED" ? "Delivery" : t === "RECEIPT" ? "Receipt" : t === "OFFER" ? "Offer" : t;
}
function detail(e: any): string {
  const p = e.payload || {};
  if (e.type === "DISPATCH") return `${p.commodity} ×${p.qty} → ${p.to || p.toSiteId}`;
  if (e.type === "PLEDGE_RELEASED") return p.pledgeId + (p.noResponse ? " (no response: fired as signed)" : "");
  if (e.type === "ARRIVED") return p.shipmentId + (p.byH0 ? " (by H0)" : "");
  if (e.type === "RECEIPT") return `${p.shipmentId} ${p.verdict} ${p.receivedQty ?? ""}`;
  if (e.type === "OFFER") return `${p.commodity} ×${p.qty} (${p.company})`;
  return JSON.stringify(p).slice(0, 40);
}
