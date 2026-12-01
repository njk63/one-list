// Read/write access to the persistent baseline (data/onelist.db). Explore reads
// the latest baseline version; /admin edits mutate the live row and append a
// baseline_versions audit row (who/when/what) — §12.1. In-memory GeoJSON for
// sites is rebuilt on any edit.
import Database from "better-sqlite3";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(here, "..", "..");
const DB_PATH = join(ROOT, "data", "onelist.db");

export const db: Database.Database = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

export interface SiteRow {
  id: string; name: string; owner: string; actor: string; kind: string;
  lat: number; lon: number; municipality: string; country_code: string;
  capacity_pallets: number | null; capacity_people: number | null;
  in_impact_zone: number; real: number; source_tag: string; source_id: string; as_of: string;
}

export function currentVersion(): number {
  const r = db.prepare("SELECT MAX(id) v FROM baseline_versions").get() as { v: number | null };
  return r.v ?? 1;
}

// Everything Explore needs in one payload (cheap; the baseline is small).
export function getMeta() {
  return {
    version: currentVersion(),
    countries: db.prepare("SELECT * FROM countries ORDER BY name").all(),
    layers: db.prepare("SELECT * FROM layers").all(),
    sources: db.prepare("SELECT * FROM sources ORDER BY status, id").all(),
    adminAreas: db.prepare(
      "SELECT id, country_code, level, name, population, vulnerability FROM admin_areas",
    ).all(),
    siteCounts: db.prepare("SELECT kind, COUNT(*) c FROM sites GROUP BY kind").all(),
  };
}

// All sites as a GeoJSON FeatureCollection (point clustering happens client-side).
export function getSitesGeoJSON() {
  const rows = db.prepare("SELECT * FROM sites").all() as SiteRow[];
  return {
    type: "FeatureCollection",
    features: rows.map((s) => ({
      type: "Feature",
      id: s.id,
      properties: {
        id: s.id, name: s.name, owner: s.owner, actor: s.actor, kind: s.kind,
        municipality: s.municipality, country: s.country_code,
        capacityPallets: s.capacity_pallets, capacityPeople: s.capacity_people,
        inImpactZone: !!s.in_impact_zone, real: !!s.real,
        sourceTag: s.source_tag, sourceId: s.source_id, asOf: s.as_of,
      },
      geometry: { type: "Point", coordinates: [s.lon, s.lat] },
    })),
  };
}

export function getCountry(code: string) {
  const country = db.prepare("SELECT * FROM countries WHERE code = ?").get(code);
  if (!country) return null;
  const counts = db.prepare(
    "SELECT kind, actor, COUNT(*) c FROM sites WHERE country_code = ? GROUP BY kind, actor",
  ).all(code);
  const admin1 = db.prepare("SELECT COUNT(*) c FROM admin_areas WHERE country_code = ? AND level = 1").get(code) as { c: number };
  const admin2 = db.prepare("SELECT COUNT(*) c FROM admin_areas WHERE country_code = ? AND level = 2").get(code) as { c: number };
  return { country, counts, admin1Count: admin1.c, admin2Count: admin2.c };
}

// /admin: move/edit a site, then append a baseline version (audit).
export function upsertSite(patch: Partial<SiteRow> & { id: string }, author: string): number {
  const before = db.prepare("SELECT * FROM sites WHERE id = ?").get(patch.id) as SiteRow | undefined;
  const cols = ["name", "owner", "kind", "lat", "lon", "municipality", "capacity_pallets", "capacity_people", "in_impact_zone"] as const;
  if (before) {
    const sets: string[] = []; const vals: Record<string, unknown> = { id: patch.id };
    for (const c of cols) if (c in patch) { sets.push(`${c} = @${c}`); vals[c] = (patch as any)[c]; }
    if (sets.length) db.prepare(`UPDATE sites SET ${sets.join(", ")} WHERE id = @id`).run(vals);
  } else {
    db.prepare(`INSERT INTO sites
      (id,name,owner,actor,kind,lat,lon,municipality,country_code,capacity_pallets,capacity_people,in_impact_zone,real,source_tag,source_id,as_of)
      VALUES (@id,@name,@owner,@actor,@kind,@lat,@lon,@municipality,@country_code,@capacity_pallets,@capacity_people,0,0,@source_tag,'admin-edit',@as_of)`).run({
      id: patch.id, name: patch.name ?? patch.id, owner: patch.owner ?? "—", actor: patch.actor ?? "GOV",
      kind: patch.kind ?? "warehouse", lat: patch.lat ?? 0, lon: patch.lon ?? 0,
      municipality: patch.municipality ?? "", country_code: patch.country_code ?? "",
      capacity_pallets: patch.capacity_pallets ?? null, capacity_people: patch.capacity_people ?? null,
      source_tag: "Added via /admin", as_of: new Date().toISOString(),
    });
  }
  const next = currentVersion() + 1;
  const note = `${before ? "edit" : "add"} site ${patch.id}: ${JSON.stringify(patch)}`;
  db.prepare("INSERT INTO baseline_versions VALUES (?,?,?,?,?)").run(
    next, new Date().toISOString(), author, note, currentVersion(),
  );
  return next;
}

export function getVersions() {
  return db.prepare("SELECT * FROM baseline_versions ORDER BY id DESC LIMIT 50").all();
}
