import type { Meta, CountryDetail } from "./types";

export async function fetchMeta(): Promise<Meta> {
  const r = await fetch("/api/meta");
  if (!r.ok) throw new Error("meta load failed");
  return r.json();
}
export async function fetchSites(): Promise<GeoJSON.FeatureCollection> {
  const r = await fetch("/api/sites.geojson");
  if (!r.ok) throw new Error("sites load failed");
  return r.json();
}
let _sites: Promise<GeoJSON.FeatureCollection> | null = null;
export function sitesOnce(): Promise<GeoJSON.FeatureCollection> { return (_sites ??= fetchSites()); }
export async function fetchGeo(name: string): Promise<GeoJSON.FeatureCollection> {
  const r = await fetch(`/geo/${name}`);
  if (!r.ok) throw new Error(`geo ${name} failed`);
  return r.json();
}
export async function fetchCountry(code: string): Promise<CountryDetail> {
  const r = await fetch(`/api/country/${code}`);
  if (!r.ok) throw new Error("country load failed");
  return r.json();
}
export async function postAdminSite(pin: string, patch: Record<string, unknown>, author = "admin") {
  const r = await fetch("/api/admin/site", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-control-pin": pin },
    body: JSON.stringify({ patch, author }),
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(body.error || `HTTP ${r.status}`);
  return body as { ok: boolean; version: number };
}
