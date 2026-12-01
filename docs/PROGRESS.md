# One List — Build Progress

One milestone per session. Update this file before ending every session (see CLAUDE.md).

## Status

| # | Milestone | State |
|---|---|---|
| M1 | Regional baseline data | ✅ Done (+ gap fixes) |
| M2 | Explore map | 🔵 In progress |
| M3 | Action engine + presenter + Review | ⬜ |
| M4 | Team-run Control | ⬜ |

---

## M1 gap fixes (2026-12-01, committed separately before M2)

1. **Incremental fetch-osm** (`fetch-osm.ts`): now merges with the cache and never re-queries a country
   that already has data. Re-ran for the gaps. Overpass was heavily 502-ing again but coverage grew to
   hospitals=4354 (9 countries: MEX,GTM,SLV,HND,CRI,BLZ,NIC,CUB,JAM) and stores=505 (8 countries). **Still
   missing** — hospitals: PAN,HTI,DOM,BHS; stores: MEX,GTM,HTI,DOM,BHS. Re-run `fetch-osm` to fill (it skips
   what's cached). Raw cache stays raw; normalization happens at ingest.
2. **Store brand normalization** (`scripts/lib/brands.ts`, applied in build-baseline): owner → canonical
   brand+banner (`Home Depot Mexico`; `Walmart de México y Centroamérica · <banner>`); CEDIs → `kind=dc`;
   false matches dropped. 497/505 kept, 8 dropped (Paiz-surname businesses + substring hits like
   "municiPALIdad"/"Dipali"). NB: `\b` fails on the accented "í" — classifier uses `\p{L}` letter
   boundaries with the `u` flag.
3. **Guerrero sites** (`scripts/seed/guerrero.ts`): 30 §6.3 sites seeded as baseline (12 shelters, Home Depot
   Acapulco stores [REAL], WM/KOF/Carrier sites, NGO/staging, priority power). Holdings (§6.6) + pledges
   (§6.7) stay for M3. source_id `seed-guerrero`.
4. **Belize dual regional body**: `regionalBody = "CDEMA+CEPREDENAC"` (type widened in shared).
5. **National Red Cross HQs**: 13 `office` sites at each capital (EOC coords + small offset), tagged
   "approx.", source_id `seed-redcross`.

DB now: sites=5152 (was 4276), sources=17. Rebuild unchanged commands (`fetch:osm` is now incremental).

---

## M1 — Regional baseline data ✅ (2026-12-01)

**What was built**

- **Monorepo scaffold** (npm workspaces): root `package.json`, `tsconfig.base.json`, `.env.example`
  (PORT/CONTROL_PIN/ROOM_CODE/GAME_RATE/ANTHROPIC_API_KEY placeholders), `.gitignore` updated for
  SQLite sidecars. Workspaces: `shared`, `scripts` (server/web land in M2).
- **`shared/src/types.ts`** — core enums (§12.3) + baseline-table types (Country, AdminArea, Site,
  Holding, PledgeBaseline, Road, LayerRow, Source, BaselineVersion).
- **Fetch scripts** (`scripts/`, each timeboxed, each records a `sources` row, each falls back per §6.0):
  - `fetch-geodata.ts` — Natural Earth 10m (admin0/1, places, airports, ports, roads) clipped to the
    region + geoBoundaries gbOpen ADM2 for all 13 MAIN countries. Emits GeoJSON to `data/geo/` plus
    geometry-free sidecar tables (`data/raw/admin1-areas.json`, `admin2-areas.json`) so build-baseline
    never parses big geometry.
  - `fetch-hurdat.ts` — NHC HURDAT2 (discovers the latest Atlantic + NE-Pacific files dynamically),
    keeps the named storms only.
  - `fetch-osm.ts` — Overpass hospitals + brand stores, per-country timeout, endpoint fallback, skip on fail.
  - `fetch-populations.ts` — DataMéxico/INEGI municipal population (timebox 30 min, null on fail).
  - `fetch-risk.ts` — INFORM country-level risk → illustrative fallback (labeled).
  - `optimize-geo.ts` — re-simplifies + quantizes coordinates (~100 m) to hold the ≤15 MB bundle target.
- **`build-baseline.ts`** — creates the full SQLite schema (countries, admin_areas, sites, holdings,
  pledges_baseline, roads, layers, sources, baseline_versions), seeds the §6.0 Country Readiness table
  (`scripts/seed/countries.ts`, incl. `regionalBody` + early-action CHF) and regional hubs
  (`scripts/seed/hubs.ts`), ingests all fetched data, writes **baseline version 1**. Degrades: runs
  and produces a valid DB even with zero fetched data (every raw read guarded).

**Where it lives**: `data/onelist.db` (1.9 MB, committed), `data/geo/*.geojson` (5.1 MB total, committed),
raw downloads cached in `data/raw/` (gitignored).

**Build result (this run)**
- countries=14, admin_areas=5168 (231 admin-1 + 4937 admin-2), sites=4276
  (14 EOC, 6 regional hubs, 3850 hospitals, 168 stores, 115 airports, 123 ports), layers=5, sources=15.
- Historical tracks: Otis 2023, Melissa 2025, Julia 2022, Eta 2020, Iota 2020 — all 5 found.
- Country population from Natural Earth POP_EST (REAL); risk index per country.

**Data sources that fell back / failed**
- `datamexico-pop` → **fallback**: DataMéxico API unreachable (endpoint shape uncertain). Admin-2
  population left null → renders "n/a"; country totals come from Natural Earth. Revisit with a confirmed
  DataMéxico cube/measure, or Kontur (HDX) per §6.0.
- `inform-risk` → **illustrative**: INFORM API returned nothing usable; vulnerability is a labeled
  illustrative index for all 13 countries (spec-sanctioned fallback). Must carry the illustrative badge in UI.
- `osm-stores` → **partial**: Overpass was heavily 502/rate-limiting today. Stores fetched for BLZ, SLV, NIC
  only (168). `osm-hospitals` partial too: MEX, GTM, SLV, HND, CRI (3850). Re-run `fetch-osm` when
  Overpass is healthier to fill the rest; source rows mark these "may be incomplete".

**Deviations / shortcuts / known quirks**
- `roads`, `holdings`, `pledges_baseline` tables are created but empty — populated from the scenario in M3/M4.
  Natural Earth roads exist only as the `data/geo/roads.geojson` map layer for now.
- geoBoundaries Jamaica ADM2 returns 827 units (electoral divisions, not the 14 parishes) — a source quirk,
  accepted as-is. MEX=2457 municipios is correct.
- Belize's `regionalBody` is listed under BOTH CDEMA and CEPREDENAC in §6.0; stored as **CDEMA** (full CDEMA
  Participating State), single-valued. Revisit if the panel needs to show both.
- `admin2.geojson` was 28 MB raw-simplified; `optimize-geo` (5% + 0.001 precision) cut it to 2.1 MB.
- Lesser Antilles are one grouped country row (`LCA_GROUP`) per §6.0; EOC anchored at CDEMA CU, Barbados.
- EOC/hub coordinates are capital/known-site approximations, tagged "approx." in `source_tag`.

**Rebuild commands**
```
npm install
npm run fetch:all      # or individually: fetch:geodata / fetch:hurdat / fetch:populations / fetch:risk / fetch:osm
npx tsx scripts/optimize-geo.ts
npm run build:baseline
```
(Fetches hit the network once at build time; the app never fetches at runtime except basemap tiles.)

**Next steps (M2 — Explore map)**: read specs 01, 03, 02. Stand up server (Express + SQLite read) + web
(Vite/React/MapLibre). Render the layers from `data/geo/` + DB; clustering; country panel (opens over the
map) seeded from `countries`; cross-border area summary; access tiers; URL state; `/admin` (each edit →
new baseline version); `/about` showing the `sources` table. Deploy to the hosted URL from M2 onward.
Fill the `osm-stores`/`osm-hospitals` gaps by re-running `fetch-osm` when Overpass is up.
