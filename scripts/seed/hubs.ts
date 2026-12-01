// Regional NGO hubs and stocks (§6.0, NGO layer). REAL entities; coordinates at
// the known site, marked "approx." Fed into the sites table by build-baseline.
export interface HubSeed {
  id: string;
  name: string;
  owner: string;
  kind: "hub" | "warehouse";
  lat: number; // approx.
  lon: number; // approx.
  municipality: string;
  countryCode: string;
  note: string;
}

export const HUB_SEED: HubSeed[] = [
  { id: "hub-clrah-panama", name: "CLRAH — Regional Humanitarian Logistics Center", owner: "IFRC + UNHRD/WFP", kind: "hub",
    lat: 9.0716, lon: -79.3835, municipality: "Panamá (Tocumen)", countryCode: "PAN",
    note: "Regional backup hub; IFRC with UNHRD/WFP co-located" },
  { id: "hub-ifrc-santodomingo", name: "IFRC Regional Logistics Stock — Santo Domingo", owner: "IFRC", kind: "warehouse",
    lat: 18.4861, lon: -69.9312, municipality: "Santo Domingo", countryCode: "DOM",
    note: "IFRC pre-positioned stock for the Caribbean" },
  { id: "hub-cdema-barbados", name: "CDEMA Coordinating Unit HQ", owner: "CDEMA", kind: "hub",
    lat: 13.0969, lon: -59.6145, municipality: "Bridgetown", countryCode: "BRB",
    note: "CDEMA CU headquarters" },
  { id: "hub-cdema-jamaica", name: "CDEMA Sub-Regional Focal Point — Jamaica", owner: "CDEMA / ODPEM", kind: "hub",
    lat: 17.9712, lon: -76.7920, municipality: "Kingston", countryCode: "JAM",
    note: "Sub-regional focal point" },
  { id: "hub-cdema-antigua", name: "CDEMA Sub-Regional Focal Point — Antigua and Barbuda", owner: "CDEMA", kind: "hub",
    lat: 17.1274, lon: -61.8468, municipality: "St. John's", countryCode: "ATG",
    note: "Sub-regional focal point" },
  { id: "hub-cdema-trinidad", name: "CDEMA Sub-Regional Focal Point — Trinidad and Tobago", owner: "CDEMA", kind: "hub",
    lat: 10.6549, lon: -61.5019, municipality: "Port of Spain", countryCode: "TTO",
    note: "Sub-regional focal point" },
];

// National Red Cross society HQs (§6.0 NGO layer). REAL societies; build-baseline
// places each at its country's capital (from the EOC coords) with a small offset,
// tagged "approx." Keyed by ISO-3 country code.
export const RED_CROSS_SOCIETIES: Record<string, string> = {
  MEX: "Cruz Roja Mexicana",
  GTM: "Cruz Roja Guatemalteca",
  BLZ: "Belize Red Cross",
  SLV: "Cruz Roja Salvadoreña",
  HND: "Cruz Roja Hondureña",
  NIC: "Cruz Roja Nicaragüense",
  CRI: "Cruz Roja Costarricense",
  PAN: "Cruz Roja Panameña",
  CUB: "Cruz Roja Cubana",
  JAM: "Jamaica Red Cross",
  HTI: "Croix-Rouge Haïtienne",
  DOM: "Cruz Roja Dominicana",
  BHS: "Bahamas Red Cross",
};
