import { Topbar } from "../components/Topbar";
import { LayerPanel } from "../components/LayerPanel";
import { ContextPanel } from "../components/ContextPanel";
import { Legend } from "../components/Legend";
import { MapView } from "../map/MapView";

export function Explore() {
  return (
    <div className="app">
      <Topbar />
      <div className="map-wrap">
        <MapView />
        <LayerPanel />
        <ContextPanel />
        <Legend />
      </div>
    </div>
  );
}
