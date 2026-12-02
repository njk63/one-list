// Shared map styling (DESIGN "Map Styling"): graphite basemap + token reader,
// used by MapView (Explore/Action) and ProjectorMap so every map changes at once.
import type { Map as MLMap } from "maplibre-gl";

// Default land is read from the token so the offline-fallback background matches
// the current theme (light on Explore, dark on the projector).
// Read from <body>, not <html>: the projector's dark overrides live on
// `body.projector`, and custom properties don't cascade up to documentElement.
export const css = (n: string) => getComputedStyle(document.body).getPropertyValue(n).trim();
export const landColor = () => css("--ground") || "#F2F1EC";

// Restyle the live OpenFreeMap basemap toward graphite: land --ground, water
// --sea, borders --border, quiet place labels, no POIs/roads. The offline
// fallback has only a background layer, so this is a safe near-no-op there.
export function restyleBasemap(m: MLMap) {
  let layers: any[]; try { layers = m.getStyle().layers || []; } catch { return; }
  for (const l of layers) {
    const id = l.id;
    try {
      if (l.type === "background") m.setPaintProperty(id, "background-color", css("--ground") || "#F2F1EC");
      else if (l.type === "fill" && /water|ocean|sea/.test(id)) m.setPaintProperty(id, "fill-color", css("--sea") || "#DDE5EE");
      else if (l.type === "fill") m.setPaintProperty(id, "fill-opacity", 0);
      else if (l.type === "line" && /water|river/.test(id)) m.setLayoutProperty(id, "visibility", "none");
      else if (l.type === "line" && /boundary|admin/.test(id)) m.setPaintProperty(id, "line-color", css("--border") || "#5B626C");
      else if (l.type === "line" && /road|highway|transport|rail|tunnel|bridge/.test(id)) m.setPaintProperty(id, "line-opacity", 0.14);
      else if (l.type === "line") m.setPaintProperty(id, "line-opacity", 0);
      else if (l.type === "symbol") {
        if (/poi|road|transport|highway|water_name|housenumber|aeroway/.test(id)) m.setLayoutProperty(id, "visibility", "none");
        else { m.setPaintProperty(id, "text-color", css("--map-text") || "#111827"); m.setPaintProperty(id, "text-halo-color", css("--map-halo") || "rgba(255,255,255,.92)"); m.setPaintProperty(id, "text-halo-width", 1.3); }
      }
    } catch { /* layer lacks this property */ }
  }
}
