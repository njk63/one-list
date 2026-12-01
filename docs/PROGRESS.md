# One List — Build Progress

One milestone per session. Update this file before ending every session (see CLAUDE.md).

## Status

| # | Milestone | State |
|---|---|---|
| M1 | Regional baseline data | ✅ Done (+ gap fixes) |
| M2 | Explore map | ✅ Done (+ fixes) |
| M3 | Action engine + presenter + Review | ✅ Done |
| M4 | Team-run Control | 🔵 Next |

**Resume note (for a fresh session)**: M1+M2 done & pushed. M2 fix list (Nick's 2:55am msg, 8 items)
applied. Autopilot through M4: finish M2 fixes → M3 (lean plan + minimal AI layer §9.1/§9.2) → M4 (+/cards).
Process: log questions to `docs/QUESTIONS.md` (+`// Q<n>`), read `docs/REVIEW.md` after each commit and
fix OPEN items first, commit/push small+often, no loops/wakeups. M3 done = Vitest tests 2,3,4,6 pass +
bots finish a headless game with scores. M4 done = 4-round game from /control, no phones, all actions logged.

---

## M3 — Action engine (2026-12-01, in progress)

- **M3a ✅**: `data/scenario-delta26.json` (full §5–6: clock/rounds, forecast track, 8 municipalities,
  road graph, 30 sites, holdings, 13 pledges, conversions, 4 injects, roles). `shared/src/scenario.ts`
  (zod schema + loader with readable field errors + cross-ref checks). Vitest wired (`npm test`,
  `vitest.config.ts`). **Test 1 passes** (schema loads; broken copy + dangling refs fail readably).
- **M3b–d ✅ (engine)**: `shared/src/game/` — deterministic engine (seeded RNG, event queue, no
  Date.now/Math.random): clock/colors, road graph + Dijkstra routing (reroute on block), §6.5 needs,
  §9.1 impact, standing-pledge auto-fire → shipments, last-mile, landfall losses + stranding (§8.3),
  §8.6 four metrics, §8.7 today-baseline, §8.1 hard-rule checks. Policy + pact-ideal bots (§8.8).
  Headless runner + `scripts/reference-run.ts` → `data/reference-run.json`. **Reference run: pact 83% /
  today 0% before landfall, stranded 3, pledges kept 100%.** **Vitest: 14 tests pass — acceptance 1, 2,
  3, 4, 6.** (`npm test`)
- **M3e ✅ (web Action mode)**: `shared/src/game/timeline.ts` builds a deterministic playback timeline
  (the pact-ideal reference run) client-side from `/api/scenario/delta26`. Topbar Explore/Action/Review
  switch; `web/src/action/` (useAction controller + ActionBar). Map overlays update per frame:
  **§9.1 impact bubbles (AI-layer violet tag, toggleable)**, shelter coverage pins (red→green),
  moving shipment dots, storm position + forecast track. Bottom bar: color timeline, Step / Auto-play /
  scrub, **§9.2 needs AI-draft → EOC-approved** status, score strip (shelter needs met now + before
  landfall **pact vs today**, stranded, pledges, duplicates), inject banners, illustrative badge.
  Review loads the run paused at landfall. **Headless-verified (Playwright)**: impact/shelters/shipments/
  storm/track all render in Action mode (`scripts/verify-action.mjs`).
- **M3 done gate met**: acceptance tests 2,3,4,6 pass + bots finish a headless game with scores.
- Q4 (approx FETCH municipality pops), Q5 (reference-run target coverage 82%) logged.

**Review items addressed**: R1 (8 M2 fixes + Playwright verify) — c39cdde; R2 (commit now) — c39cdde/debb145.

**Resume note**: M1–M3 done & pushed. Next = **M4** (team-run Control, no phones): `/control` (clock,
injects, freeze, act-as-role, editor, reset, export), `/projector`, coordination records + verification
badges + `/log`, actor task lists, EOC board, + the printable `/cards` (lean plan). Engine + scenario +
timeline already exist in `shared/src/game`. M4 done = full 4-round game from /control, no phones, every
action logged.

## M2 fixes (2026-12-01, autopilot)

Addresses all 8 items from the 2:55am list:
1. **Fonts/rendering** — symbol layers (`cluster-count`, `tracks-label`) now set `text-font: ["Noto Sans
   Regular"]`; glyph PBFs bundled in `web/public/fonts`, offline style points there. **Verified headless
   (Playwright, `scripts/verify-map.mjs`) online AND network-blocked**: clusters=19, cluster labels=19,
   all 5 track lines + labels render. Fixes the missing sites/tracks the reviewer saw in 3b5ac9c.
2. **Partial-area population** — drawn/buffer summary sums populated places inside the shape (pact
   countries), + known admin-2 census pop; whole-country totals only for whole-country select. Basis labeled. [Q2]
3. **Historical-track buffer** — pick a track in the layer panel → turf buffer (150 km) → cross-border
   summary; Julia 2022 → 5 CA pact countries, ~633 admin-2 (verified via tsx). [Q1]
4. **Scope** — airports/ports get a pact country code via point-in-country; 50 airports + 84 ports
   outside the 14 dropped; Lesser-Antilles CDEMA hubs mapped to `LCA_GROUP`.
5. **Pact toggle** hides regional-body outlines (gated by tier); labels fixed ("Early-action CHF", "EOC").
6. **Mexico stores** — `fetch-osm` queries MEX by `brand` (Home Depot/Walmart/Bodega Aurrera/Sam's Club)
   to beat the timeout. Re-run in progress; result folds into a follow-up data commit (if Overpass fails
   again it's logged, per the degrade rule).
7. **render.yaml** `plan: starter`.
8. No loops/scheduled wakeups (confirmed none active).

**Review items addressed**: R1 (finish 8 fixes + Playwright verify online/blocked) — done & verified in
this commit; item 6 data lands in the follow-up. R2 (commit now) — done. (hashes in the commit log)

---

## M2 — Explore map ✅ (2026-12-01)

**Server** (`server/`, Express + better-sqlite3, no runtime network): serves the built web app,
`/geo/*` static, and a read API — `GET /api/meta` (countries, layers, sources, admin areas),
`/api/sites.geojson` (5152 sites), `/api/country/:code` (annex + counts), `/api/versions`, and
PIN-protected `POST /api/admin/site` which mutates the live row **and appends a baseline version**
(audit: who/when/what). SPA fallback for client routes.

**Web** (`web/`, Vite + React 18 + MapLibre GL + Zustand; plain CSS, see deviation):
- Full-screen MapLibre map. Basemap = OpenFreeMap dark (live); **offline fallback**: if the style
  doesn't load in 6 s it re-inits with a local background style, and the admin-0 land fill + all data
  layers render regardless, so the map works with no network (non-negotiable #1).
- Left **layer panel** grouped by owner (Hazard · Government · NGOs · Companies · Pact) with toggles,
  owner color, source id, and a **tier lock** on Member layers. Color-areas-by (population · risk ·
  readiness tier · early-action; last two gated to Member). Admin-2-by-vulnerability toggle (lazy-loaded).
- **Point clustering** below z7 (all sites in one clustered source; unclustered points colored by actor,
  red ring = in impact zone). Hover tooltip; click site → **detail panel**; click country → **country
  panel** (annex + per-kind counts + sources) that flies/zooms in.
- **Cross-border summary**: shift-click countries or **draw a polygon** (turf point-in-polygon) → totals
  (countries, admin-2 count, population, lead receivers, warehouse pallets, early-action plans N-of-M,
  exception-lane) + per-kind site counts + CSV export.
- **Access-tier switch** (Public/Member/EOC) hides Pact fields + locks Member layers/color-bys.
- **URL state** (center/zoom/layers-off/tier/colorBy/selection) via the hash, so a view is shareable.
- Persistent **illustrative badge**; regional-body outline (CDEMA/CEPREDENAC/both) under the Pact layer.
- `/about` (what's real vs illustrative + full sources & layers tables) and `/admin` (PIN, edit/move a
  site → new version, version-history table).

**Deploy**: `render.yaml` (auto-deploy from main; `npm install --include=dev && npm run build` → `npm start`).
`tsx` moved to runtime deps so `npm start` runs the TS server after Render prunes. Committed DB + geo =
no fetch at deploy.

**Verified**: typecheck (shared/scripts/server/web) + `vite build` clean; server API smoke-tested
(meta, sites, country, geo static, SPA fallback, admin 401/200 + versioning + persistence). **Not
verified**: live map *rendering* — no browser automation in this environment (Kapture extension absent).
Confirm visually with `npm run dev:server` + `npm run dev:web` (or the hosted URL).

**Deviations / shortcuts**
- **Plain CSS instead of Tailwind** (§12.1 lists Tailwind): avoids a build-plugin dependency so the app
  builds/runs offline first-try; palette matches §11 exactly. Revisit if Tailwind is wanted.
- Area summary supports polygon + multi-country select; **forecast-cone / historical-track buffer**
  selection deferred to M3 (cone is Action-mode). Polygon population uses country totals of touched
  countries (sites have no admin-2 join client-side).
- `/admin` edits mutate the live row + record a version (audit); **viewing an earlier version's rows**
  (full row-level time-travel) is not implemented — noted for later.
- Web bundle 991 KB (278 KB gz), mostly MapLibre — fine for laptop/projector; phone budget is M5.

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

- Monorepo scaffold (npm workspaces `shared`, `scripts`), `shared/src/types.ts` (core §12.3 enums +
  baseline-table types), `.env.example`.
- Fetch scripts (`scripts/`, each timeboxed, records a `sources` row, falls back per §6.0): `fetch-geodata`
  (Natural Earth 10m admin0/1 + places/airports/ports/roads, clipped; geoBoundaries ADM2 ×13; emits
  geometry-free sidecars so build never parses big geometry), `fetch-hurdat` (latest files auto-discovered;
  named storms only), `fetch-osm`, `fetch-populations`, `fetch-risk`, `optimize-geo` (simplify + 0.001
  precision → ≤15 MB bundle; admin-2 28 MB→2.1 MB).
- `build-baseline` creates the full schema (countries, admin_areas, sites, holdings, pledges_baseline,
  roads, layers, sources, baseline_versions), seeds the §6.0 Country Readiness table + hubs, writes
  **version 1**, degrades to a valid DB with zero fetched data.

**Where it lives**: `data/onelist.db` + `data/geo/*.geojson` (committed, ~7 MB total); raw cache in
`data/raw/` (gitignored). **All 5 historical tracks found**; country population from NE POP_EST (REAL).

**Fell back / failed** (recorded in `sources`): `datamexico-pop` → fallback (admin-2 pop = n/a; country
totals from NE); `inform-risk` → labeled illustrative vulnerability (needs illustrative badge in UI).
OSM coverage/partials: see the gap-fix section above (now 9 hospital + 8 store countries).

**Known quirks**: `roads`/`holdings`/`pledges_baseline` tables empty until M3/M4 (NE roads are the
`data/geo/roads.geojson` layer only); geoBoundaries JAM ADM2 = 827 electoral units (source quirk, MEX=2457
correct); Lesser Antilles = one grouped row `LCA_GROUP`; EOC/hub coords are "approx." capitals.

**Rebuild**: `npm install && npm run fetch:all && npx tsx scripts/optimize-geo.ts && npm run build:baseline`
(network only at build time; never at runtime except basemap tiles).
Fill the `osm-stores`/`osm-hospitals` gaps by re-running `fetch-osm` when Overpass is up.
