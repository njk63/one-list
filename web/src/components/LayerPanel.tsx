import { useStore, type ColorBy } from "../store";
import { LAYER_GROUPS } from "../colors";

const RANK = { PUBLIC: 0, MEMBER: 1, EOC: 2 } as const;
const COLORBY: { id: ColorBy; label: string; member?: boolean }[] = [
  { id: "none", label: "None" },
  { id: "population", label: "Population" },
  { id: "risk", label: "Risk" },
  { id: "tier", label: "Readiness tier", member: true },
  { id: "early_action", label: "Early-action €", member: true },
];

export function LayerPanel() {
  const meta = useStore((s) => s.meta)!;
  const layerOn = useStore((s) => s.layerOn);
  const toggleLayer = useStore((s) => s.toggleLayer);
  const tier = useStore((s) => s.tier);
  const colorBy = useStore((s) => s.colorBy);
  const setColorBy = useStore((s) => s.setColorBy);
  const showAdmin2 = useStore((s) => s.showAdmin2);
  const setShowAdmin2 = useStore((s) => s.setShowAdmin2);
  const online = useStore((s) => s.basemapOnline);
  const layerMeta = new Map(meta.layers.map((l) => [l.id, l]));
  const myRank = RANK[tier];

  return (
    <div className="layer-panel">
      <div className="group-title">Layers · by owner</div>
      {LAYER_GROUPS.map((g) => {
        const lm = layerMeta.get(g.id);
        const needRank = lm ? RANK[lm.owner_tier as keyof typeof RANK] ?? 0 : 0;
        const locked = myRank < needRank;
        const on = layerOn[g.id] && !locked;
        return (
          <div className="layer-row" key={g.id} onClick={() => !locked && toggleLayer(g.id)} title={lm?.contents}>
            <input type="checkbox" checked={!!on} disabled={locked} readOnly />
            <span className="dot" style={{ background: g.color }} />
            <span className="name">{g.group}{locked && <span className="lock"> 🔒 {lm?.owner_tier}</span>}</span>
          </div>
        );
      })}
      {LAYER_GROUPS.map((g) => {
        const lm = layerMeta.get(g.id);
        return lm ? <div className="src" key={"s" + g.id} style={{ fontSize: 10, color: "var(--muted)", paddingLeft: 26 }}>{g.group}: {lm.source_id}</div> : null;
      })}

      <div className="group-title">Color areas by</div>
      <div className="colorby">
        {COLORBY.map((c) => {
          const locked = c.member && myRank < 1;
          return <button key={c.id} className={colorBy === c.id ? "on" : ""} disabled={locked}
            title={locked ? "Member tier" : ""} onClick={() => setColorBy(c.id)}>{c.label}{locked ? " 🔒" : ""}</button>;
        })}
      </div>

      <div className="group-title">Detail</div>
      <div className="layer-row" onClick={() => setShowAdmin2(!showAdmin2)}>
        <input type="checkbox" checked={showAdmin2} readOnly />
        <span className="name">Municipalities (admin-2) by vulnerability</span>
      </div>

      <div className="group-title">Area summary</div>
      <div style={{ fontSize: 12, color: "var(--muted)" }}>
        Shift-click countries, or
        <button className="link" style={{ marginLeft: 4 }} onClick={() => (window as any).__startDraw?.()}>draw a polygon</button>
        <div style={{ marginTop: 2 }}>double-click to finish the polygon.</div>
      </div>

      <div className="src-tag" style={{ marginTop: 10 }}>
        Basemap: {online ? "live (OpenFreeMap)" : "offline fallback"} · baseline v{meta.version}
      </div>
    </div>
  );
}
