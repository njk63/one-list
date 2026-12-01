import { useStore } from "../store";
import { fmtH } from "../format";

const SIAT: Record<string, string> = { BLUE: "#2563EB", GREEN: "#16A34A", YELLOW: "#EAB308", ORANGE: "#EA580C", RED: "#DC2626", AFTER: "#64748B" };
const pct = (n: number) => `${Math.round(n * 100)}%`;

export function ActionBar() {
  const mode = useStore((s) => s.mode);
  const tl = useStore((s) => s.timeline);
  const i = useStore((s) => s.frameIdx);
  const playing = useStore((s) => s.playing);
  const step = useStore((s) => s.step);
  const setFrame = useStore((s) => s.setFrame);
  const togglePlay = useStore((s) => s.togglePlay);
  const aiLayerOn = useStore((s) => s.aiLayerOn);
  const toggleAiLayer = useStore((s) => s.toggleAiLayer);
  if (mode === "explore" || !tl) return null;
  const f = tl.frames[i];
  const inj = f.injectsFired.length ? tl.frames.find((x) => x === f) : null; void inj;
  const latestInject = f.injectsFired[f.injectsFired.length - 1];
  const injMeta = { INJ1: "Rapid intensification → Cat 4", INJ2: "95D blocked · shelters overflow", INJ3: "Home Depot recall · water price spike", INJ4: "Cell outage · SEDENA routing" } as Record<string, string>;

  return (
    <div className="actionbar">
      <div className="ab-row">
        <button className="btn ghost" onClick={() => step(-1)} title="Step back">⏮</button>
        <button className="btn" onClick={togglePlay}>{playing ? "⏸ Pause" : "▶ Auto-play"}</button>
        <button className="btn ghost" onClick={() => step(1)} title="Next">⏭ Next</button>
        <span className="color-chip" style={{ background: SIAT[f.color], color: f.color === "YELLOW" ? "#111" : "#fff" }}>{f.color}</span>
        <span className="tabular" style={{ minWidth: 92 }}>{fmtH(f.hMinus)} · Cat {f.category}</span>
        {f.frozen && <span className="badge" style={{ background: "#334155" }}>Platform frozen</span>}
        <input className="scrub" type="range" min={0} max={tl.frames.length - 1} value={i} onChange={(e) => setFrame(+e.target.value)} />
        <label className="ai-toggle" title="Toggle the §9.1/§9.2 AI layer">
          <input type="checkbox" checked={aiLayerOn} onChange={toggleAiLayer} /> <span className="ai-tag">AI layer</span>
        </label>
      </div>
      <div className="ab-row scores">
        <Metric label="Shelter needs met (now)" value={pct(f.coverage)} />
        <Metric label="Before landfall" value={`${pct(tl.final.shelterNeedsMetBeforeLandfall)}`} today={`today ${pct(tl.today.shelterNeedsMetBeforeLandfall)}`} />
        <Metric label="Trucks stranded" value={String(f.strandedSoFar)} today={`today ${tl.today.trucksStranded}`} />
        <Metric label="Pledges released" value={`${f.pledgesReleased}/${f.pledgesTotal}`} />
        <Metric label="Duplicates" value={String(f.duplicatesSoFar)} />
        <span className="ab-note">{f.needsApproved ? "Needs list: EOC-approved" : "Needs list: AI draft (awaiting EOC)"}</span>
        {latestInject && <span className="inject-banner">Inject: {injMeta[latestInject] ?? latestInject}</span>}
      </div>
      <div className="ab-badge">Illustrative scenario · fictional storm · no organization has committed to these figures</div>
    </div>
  );
}

function Metric({ label, value, today }: { label: string; value: string; today?: string }) {
  return (
    <div className="metric">
      <div className="m-val tabular">{value}</div>
      <div className="m-label">{label}{today ? <span className="m-today"> · {today}</span> : null}</div>
    </div>
  );
}
