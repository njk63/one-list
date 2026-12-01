import { useEffect, useState } from "react";
import buffer from "@turf/buffer";
import { useStore, type ColorBy } from "../store";
import { LAYER_GROUPS } from "../colors";
import { tracksOnce } from "../api";

const TRACK_BUFFER_KM = 150; // Q1: storm-corridor width; spec's "61 admin-2" readout is illustrative, not a target

const RANK = { PUBLIC: 0, MEMBER: 1, EOC: 2 } as const;
const COLORBY: { id: ColorBy; label: string; member?: boolean }[] = [
  { id: "none", label: "None" },
  { id: "population", label: "Population" },
  { id: "risk", label: "Vulnerability" },
  { id: "tier", label: "Readiness tier", member: true },
  { id: "early_action", label: "Early-action CHF", member: true },
];

export function LayerPanel() {
  const meta = useStore((s) => s.meta)!;
  const setSummaryPolygon = useStore((s) => s.setSummaryPolygon);
  const [tracks, setTracks] = useState<{ name: string; year: number; feat: any }[]>([]);
  useEffect(() => {
    tracksOnce().then((fc) => setTracks(fc.features.map((f) => ({ name: (f.properties as any).name, year: (f.properties as any).year, feat: f }))))
      .catch(() => setTracks([]));
  }, []);
  const useTrackBuffer = (t: { name: string; year: number; feat: any }) => {
    const buffered = buffer(t.feat, TRACK_BUFFER_KM, { units: "kilometers" }) as any;
    if (buffered?.geometry) setSummaryPolygon(buffered.geometry, `${t.name} ${t.year} track buffer (${TRACK_BUFFER_KM} km)`);
  };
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
      {colorBy === "risk" && <div className="src" style={{ fontSize: 10, color: "var(--muted)", paddingLeft: 2 }}>Vulnerability is country level, illustrative (INFORM). Municipalities are n/a.</div>}

      <div className="group-title">Detail</div>
      <div className="layer-row" onClick={() => setShowAdmin2(!showAdmin2)}>
        <input type="checkbox" checked={showAdmin2} readOnly />
        <span className="name">Municipalities (admin-2) · vulnerability n/a</span>
      </div>

      <div className="group-title">Area summary</div>
      <div style={{ fontSize: 12, color: "var(--muted)" }}>
        Shift-click countries, or
        <button className="link" style={{ marginLeft: 4 }} onClick={() => (window as any).__startDraw?.()}>draw a polygon</button>
        <div style={{ marginTop: 2 }}>double-click to finish the polygon.</div>
      </div>
      {tracks.length > 0 && (
        <div style={{ marginTop: 6 }}>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>Or a historical track buffer ({TRACK_BUFFER_KM} km):</div>
          <div className="colorby">
            {tracks.map((t) => (
              <button key={t.name + t.year} onClick={() => useTrackBuffer(t)}>{t.name} {t.year}</button>
            ))}
          </div>
        </div>
      )}

      <div className="src-tag" style={{ marginTop: 10 }}>
        Basemap: {online ? "live (OpenFreeMap)" : "offline fallback"} · baseline v{meta.version}
      </div>
    </div>
  );
}
