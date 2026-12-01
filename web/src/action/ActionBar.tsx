import { useStore } from "../store";
import { StageTimeline } from "../components/design";

const pct = (n: number) => `${Math.round(n * 100)}%`;
const injMeta: Record<string, string> = {
  INJ1: "Rapid intensification → Cat 4", INJ2: "95D blocked · shelters overflow",
  INJ3: "Home Depot recall · water price spike", INJ4: "Cell outage · SEDENA routing",
};

// Scenario bottom bar (DESIGN): the stage timeline replaces the Explore bottom bar,
// with a compact score strip and the AI-layer toggle. Renders only in a scenario.
export function ActionBar() {
  const mode = useStore((s) => s.mode);
  const tl = useStore((s) => s.timeline);
  const i = useStore((s) => s.frameIdx);
  const playing = useStore((s) => s.playing);
  const setFrame = useStore((s) => s.setFrame);
  const togglePlay = useStore((s) => s.togglePlay);
  const aiLayerOn = useStore((s) => s.aiLayerOn);
  const toggleAiLayer = useStore((s) => s.toggleAiLayer);
  if (mode === "explore" || !tl) return null;
  const f = tl.frames[i];
  const latestInject = f.injectsFired[f.injectsFired.length - 1];

  return (
    <div className="ex-bottom scenario">
      <div className="glass ex-timeline">
        <StageTimeline nowH={f.hMinus} playing={playing} onToggle={togglePlay} />
        <input className="scrub2" type="range" min={0} max={tl.frames.length - 1} value={i} onChange={(e) => setFrame(+e.target.value)} />
        <div className="sc-row">
          <Metric label="Shelter needs met now" value={pct(f.coverage)} />
          <Metric label="Before landfall" value={pct(tl.final.shelterNeedsMetBeforeLandfall)} today={`today ${pct(tl.today.shelterNeedsMetBeforeLandfall)}`} />
          <Metric label="Trucks stranded" value={String(f.strandedSoFar)} today={`today ${tl.today.trucksStranded}`} />
          <Metric label="Pledges released" value={`${f.pledgesReleased}/${f.pledgesTotal}`} />
          <Metric label="Duplicates" value={String(f.duplicatesSoFar)} />
          <label className="ai-toggle2" title="Toggle the §9.1/§9.2 AI layer">
            <input type="checkbox" checked={aiLayerOn} onChange={toggleAiLayer} /> <span className="ai-word">AI layer</span>
          </label>
          <span className="sc-note">{f.needsApproved ? "Needs list: EOC-approved" : "Needs list: AI draft (awaiting EOC)"}</span>
          {latestInject && <span className="sc-inject">Inject: {injMeta[latestInject] ?? latestInject}</span>}
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, today }: { label: string; value: string; today?: string }) {
  return (
    <div className="sc-metric">
      <div className="v num">{value}</div>
      <div className="l">{label}{today ? <span className="t"> · {today}</span> : null}</div>
    </div>
  );
}
