// Visual grammar (§11). Owner colors, tier colors, and the area color-by scales.
export const ACTOR_COLOR: Record<string, string> = {
  GOV: "#E2E8F0", NGO: "#22D3EE", COMPANY: "#F472B6", CONTROL: "#8B5CF6",
};
export const TIER_COLOR: Record<string, string> = {
  Ready: "#16A34A", "Add a business seat": "#EAB308", "Exception lane": "#EA580C",
};

// Owner grouping for the layer panel (Hazard · Government · NGOs · Companies · Pact).
export const LAYER_GROUPS = [
  { id: "layer-hazard", group: "Hazard", color: "#94A3B8", kinds: ["track"] },
  { id: "layer-government", group: "Government", color: ACTOR_COLOR.GOV, kinds: ["eoc", "hospital", "airport", "port", "shelter", "cell"] },
  { id: "layer-ngos", group: "NGOs", color: ACTOR_COLOR.NGO, kinds: ["hub", "office", "warehouse", "collection", "staging"] },
  { id: "layer-companies", group: "Companies", color: ACTOR_COLOR.COMPANY, kinds: ["store", "dc", "plant"] },
  { id: "layer-pact", group: "Pact", color: "#8B5CF6", kinds: [] },
] as const;

// Sequential dark→bright ramp for choropleths (population, risk, early-action).
export function ramp(t: number): string {
  const x = Math.max(0, Math.min(1, t));
  const stops: [number, [number, number, number]][] = [
    [0.0, [30, 41, 59]],
    [0.4, [30, 58, 95]],
    [0.7, [37, 99, 235]],
    [1.0, [34, 211, 238]],
  ];
  let a = stops[0], b = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) if (x >= stops[i][0] && x <= stops[i + 1][0]) { a = stops[i]; b = stops[i + 1]; break; }
  const f = (x - a[0]) / Math.max(1e-6, b[0] - a[0]);
  const c = a[1].map((v, i) => Math.round(v + (b[1][i] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export const KIND_LABEL: Record<string, string> = {
  eoc: "EOC", hospital: "Hospital", airport: "Airport", port: "Port", shelter: "Shelter",
  cell: "Cell sites", hub: "Regional hub", office: "Red Cross HQ", warehouse: "Warehouse",
  collection: "Collection center", staging: "Staging", store: "Store", dc: "Distribution center", plant: "Plant",
};
