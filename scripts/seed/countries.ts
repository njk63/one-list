// Country Readiness table (§6.0), transcribed from the team's REAL, already-sourced
// Country Readiness table + NGO Stakeholder Map. EOC coordinates are the capital /
// known agency site, marked "approx." Early-action CHF is the money locked in.
// regionalBody is the default support body per §8.5d (CDEMA / CEPREDENAC / none).
import type { ReadinessTier, RegionalBody } from "@one-list/shared";

export interface CountrySeed {
  code: string;
  name: string;
  eocAgency: string;
  eocCity: string;
  eocLat: number; // approx.
  eocLon: number; // approx.
  convener: string | null;
  leadReceiver: string;
  backupReceiver: string | null;
  businessSeatToday: string;
  tier: ReadinessTier;
  regionalBody: RegionalBody;
  earlyActionChf: number | null;
  earlyActionSource: string | null;
}

export const COUNTRY_SEED: CountrySeed[] = [
  { code: "MEX", name: "Mexico", eocAgency: "CNPC", eocCity: "Mexico City", eocLat: 19.4326, eocLon: -99.1332,
    convener: "CENACED", leadReceiver: "Cruz Roja Mexicana", backupReceiver: null,
    businessSeatToday: "No", tier: "Add a business seat", regionalBody: null, earlyActionChf: null, earlyActionSource: null },
  { code: "GTM", name: "Guatemala", eocAgency: "CONRED", eocCity: "Guatemala City", eocLat: 14.6349, eocLon: -90.5069,
    convener: null, leadReceiver: "Guatemalan Red Cross", backupReceiver: null,
    businessSeatToday: "Not found", tier: "Add a business seat", regionalBody: "CEPREDENAC", earlyActionChf: 547206, earlyActionSource: "IFRC early-action plan (CHF)" },
  { code: "BLZ", name: "Belize", eocAgency: "NEMO", eocCity: "Belmopan", eocLat: 17.2514, eocLon: -88.7705,
    convener: "Chamber (NEMO MOU, 2023)", leadReceiver: "Belize Red Cross", backupReceiver: null,
    businessSeatToday: "Partial (Chamber–NEMO MOU, 2023)", tier: "Ready", regionalBody: "CDEMA+CEPREDENAC", earlyActionChf: null, earlyActionSource: null },
  { code: "SLV", name: "El Salvador", eocAgency: "Civil Protection", eocCity: "San Salvador", eocLat: 13.6929, eocLon: -89.2182,
    convener: null, leadReceiver: "Salvadoran Red Cross", backupReceiver: "Comandos de Salvamento",
    businessSeatToday: "Not found", tier: "Add a business seat", regionalBody: "CEPREDENAC", earlyActionChf: 219174, earlyActionSource: "IFRC early-action plan (CHF)" },
  { code: "HND", name: "Honduras", eocAgency: "COPECO", eocCity: "Tegucigalpa", eocLat: 14.0723, eocLon: -87.1921,
    convener: "COHEP (likely)", leadReceiver: "Honduran Red Cross", backupReceiver: "Food for the Poor",
    businessSeatToday: "Not confirmed (COHEP likely)", tier: "Add a business seat", regionalBody: "CEPREDENAC", earlyActionChf: 917330, earlyActionSource: "IFRC early-action plan (CHF); Honduras pilot country" },
  { code: "NIC", name: "Nicaragua", eocAgency: "SINAPRED", eocCity: "Managua", eocLat: 12.1150, eocLon: -86.2362,
    convener: null, leadReceiver: "WFP", backupReceiver: "Church networks",
    businessSeatToday: "Blocked", tier: "Exception lane", regionalBody: "CEPREDENAC", earlyActionChf: null, earlyActionSource: null },
  { code: "CRI", name: "Costa Rica", eocAgency: "CNE", eocCity: "San José", eocLat: 9.9281, eocLon: -84.0907,
    convener: null, leadReceiver: "Costa Rican Red Cross", backupReceiver: null,
    businessSeatToday: "Not found", tier: "Add a business seat", regionalBody: "CEPREDENAC", earlyActionChf: null, earlyActionSource: null },
  { code: "PAN", name: "Panama", eocAgency: "SINAPROC", eocCity: "Panama City", eocLat: 8.9824, eocLon: -79.5199,
    convener: null, leadReceiver: "Panama Red Cross", backupReceiver: null,
    businessSeatToday: "Not found", tier: "Add a business seat", regionalBody: "CEPREDENAC", earlyActionChf: null, earlyActionSource: "CLRAH regional hub located here" },
  { code: "CUB", name: "Cuba", eocAgency: "Civil Defense", eocCity: "Havana", eocLat: 23.1136, eocLon: -82.3666,
    convener: null, leadReceiver: "Cuban Red Cross", backupReceiver: "Caritas Cuba (for US goods)",
    businessSeatToday: "No", tier: "Exception lane", regionalBody: null, earlyActionChf: null, earlyActionSource: null },
  { code: "JAM", name: "Jamaica", eocAgency: "ODPEM", eocCity: "Kingston", eocLat: 17.9712, eocLon: -76.7920,
    convener: "Post-Melissa business committee", leadReceiver: "Food for the Poor", backupReceiver: "Jamaica Red Cross",
    businessSeatToday: "Yes (post-Melissa committee)", tier: "Ready", regionalBody: "CDEMA", earlyActionChf: null, earlyActionSource: null },
  { code: "HTI", name: "Haiti", eocAgency: "DGPC / COUN", eocCity: "Port-au-Prince", eocLat: 18.5944, eocLon: -72.3074,
    convener: "AGERCA", leadReceiver: "WFP", backupReceiver: "Haitian Red Cross",
    businessSeatToday: "Yes, on paper (AGERCA)", tier: "Ready", regionalBody: "CDEMA", earlyActionChf: null, earlyActionSource: null },
  { code: "DOM", name: "Dominican Republic", eocAgency: "COE", eocCity: "Santo Domingo", eocLat: 18.4861, eocLon: -69.9312,
    convener: null, leadReceiver: "Dominican Red Cross", backupReceiver: null,
    businessSeatToday: "Yes", tier: "Ready", regionalBody: "CEPREDENAC", earlyActionChf: null, earlyActionSource: "IFRC regional stock in Santo Domingo" },
  { code: "BHS", name: "Bahamas", eocAgency: "DRM Authority", eocCity: "Nassau", eocLat: 25.0443, eocLon: -77.3504,
    convener: null, leadReceiver: "Bahamas Red Cross", backupReceiver: null,
    businessSeatToday: "Not found", tier: "Add a business seat", regionalBody: "CDEMA", earlyActionChf: null, earlyActionSource: null },
  // Lesser Antilles independent states, grouped in summaries (§6.0). EOC anchor = CDEMA CU, Barbados.
  { code: "LCA_GROUP", name: "Lesser Antilles (grouped)", eocAgency: "Each island's office; CDEMA CU", eocCity: "Bridgetown (CDEMA CU)", eocLat: 13.0969, eocLon: -59.6145,
    convener: null, leadReceiver: "CDEMA + island Red Cross societies", backupReceiver: null,
    businessSeatToday: "Varies", tier: "Ready", regionalBody: "CDEMA", earlyActionChf: null, earlyActionSource: null },
];
