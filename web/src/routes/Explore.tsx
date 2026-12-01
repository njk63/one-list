import { Topbar } from "../components/Topbar";
import { LayerPanel } from "../components/LayerPanel";
import { ContextPanel } from "../components/ContextPanel";
import { BottomBar } from "../components/BottomBar";
import { MapView } from "../map/MapView";
import { ActionBar } from "../action/ActionBar";
import { useAction } from "../action/useAction";
import { StageBlock } from "../components/design";
import { useStore } from "../store";

// Explore is the full-bleed map with floating controls (DESIGN). Scenario adds the
// stage block (top-left) and the stage timeline (bottom, via ActionBar) on top of
// the same map; the layer rail stays available in both states.
export function Explore() {
  useAction();
  const mode = useStore((s) => s.mode);
  const tl = useStore((s) => s.timeline);
  const i = useStore((s) => s.frameIdx);
  const scenario = mode !== "explore";
  const f = scenario && tl ? tl.frames[i] : null;

  return (
    <div className="app">
      <div className="map-wrap">
        <MapView />
        <Topbar />
        <LayerPanel />
        <ContextPanel />
        {scenario && f && (
          <div className="ex-stage"><StageBlock color={f.color} hMinus={f.hMinus} category={f.category} /></div>
        )}
        {!scenario && <BottomBar />}
        <div className="ex-badge">
          {scenario
            ? "Illustrative scenario · fictional storm · no organization has committed to these figures"
            : "No scenario running. Shelter, stock, and warehouse figures are illustrative."}
        </div>
        <ActionBar />
      </div>
    </div>
  );
}
