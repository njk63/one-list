import { Topbar } from "../components/Topbar";
import { LayerPanel } from "../components/LayerPanel";
import { ContextPanel } from "../components/ContextPanel";
import { Legend } from "../components/Legend";
import { MapView } from "../map/MapView";
import { ActionBar } from "../action/ActionBar";
import { useAction } from "../action/useAction";
import { useStore } from "../store";

export function Explore() {
  useAction();
  const mode = useStore((s) => s.mode);
  return (
    <div className="app">
      <Topbar />
      <div className="map-wrap">
        <MapView />
        {mode === "explore" && <><LayerPanel /><ContextPanel /><Legend /></>}
        <ActionBar />
      </div>
    </div>
  );
}
