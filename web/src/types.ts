// Client-side view of the baseline payload from /api/meta.
export interface CountryRow {
  code: string; name: string; eoc_agency: string; eoc_city: string; eoc_lat: number; eoc_lon: number;
  convener: string | null; lead_receiver: string; backup_receiver: string | null;
  business_seat_today: string; tier: string; regional_body: string | null;
  early_action_chf: number | null; early_action_source: string | null;
  population: number | null; risk_index: number | null; source_id: string; as_of: string;
}
export interface LayerRow { id: string; name: string; contents: string; owner_tier: string; source_id: string; as_of: string; }
export interface SourceRow { id: string; name: string; url: string | null; fetched_at: string; license: string | null; note: string | null; status: string; }
export interface AdminAreaRow { id: string; country_code: string; level: number; name: string; population: number | null; vulnerability: number | null; }
export interface Meta {
  version: number;
  countries: CountryRow[];
  layers: LayerRow[];
  sources: SourceRow[];
  adminAreas: AdminAreaRow[];
  siteCounts: { kind: string; c: number }[];
}
export interface CountryDetail {
  country: CountryRow;
  counts: { kind: string; actor: string; c: number }[];
  admin1Count: number; admin2Count: number;
}
