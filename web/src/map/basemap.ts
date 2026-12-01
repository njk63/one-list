// Shared map styling (DESIGN "Map Styling"): graphite basemap + token reader,
// used by MapView (Explore/Action) and ProjectorMap so every map changes at once.
import type { Map as MLMap } from "maplibre-gl";

export const GRAPHITE_LAND = "#3A3F46";   // --ground; also the offline-fallback background
export const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

// Restyle the live OpenFreeMap basemap toward graphite: land --ground, water
// --sea, borders --border, quiet place labels, no POIs/roads. The offline
// fallback has only a background layer, so this is a safe near-no-op there.
export function restyleBasemap(m: MLMap) {
  let layers: any[]; try { layers = m.getStyle().layers || []; } catch { return; }
  for (const l of layers) {
    const id = l.id;
    try {
      if (l.type === "background") m.setPaintProperty(id, "background-color", css("--ground") || GRAPHITE_LAND);
      else if (l.type === "fill" && /water|ocean|sea/.test(id)) m.setPaintProperty(id, "fill-color", css("--sea") || "#23272D");
      else if (l.type === "fill") m.setPaintProperty(id, "fill-opacity", 0);
      else if (l.type === "line" && /water|river/.test(id)) m.setLayoutProperty(id, "visibility", "none");
      else if (l.type === "line" && /boundary|admin/.test(id)) m.setPaintProperty(id, "line-color", css("--border") || "#5B626C");
      else if (l.type === "line" && /road|highway|transport|rail|tunnel|bridge/.test(id)) m.setPaintProperty(id, "line-opacity", 0.14);
      else if (l.type === "line") m.setPaintProperty(id, "line-opacity", 0);
      else if (l.type === "symbol") {
        if (/poi|road|transport|highway|water_name|housenumber|aeroway/.test(id)) m.setLayoutProperty(id, "visibility", "none");
        else { m.setPaintProperty(id, "text-color", "#C3CAD2"); m.setPaintProperty(id, "text-halo-color", "rgba(20,22,26,.7)"); }
      }
    } catch { /* layer lacks this property */ }
  }
}
