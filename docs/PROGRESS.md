# One List — Build Progress

One milestone per session. Update this file before ending every session (see CLAUDE.md).

## Status

| # | Milestone | State |
|---|---|---|
| M1 | Regional baseline data | ✅ Done (+ gap fixes) |
| M2 | Explore map | ✅ Done (+ fixes) |
| M3 | Action engine + presenter + Review | ✅ Done |
| M4 | Team-run Control | ✅ Done |

**ALL M1–M4 + Review rounds 2–11 (R3–R39, Q4) + DESIGN.md restyle DONE.** (M5–M8 optional.)
**R38**: no site codes in user-facing text — inject 2 text names the shelters (Ciudad Renacimiento,
Coyuca de Benítez); role cards name sites (Chilpancingo staging, Acapulco plant…); Control log renders
`fmtEvent`. **R39**: cross-border summary shows "n/a" not 0 for missing data — `pallets()`/population
return null (→ n/a) when no site in scope has a value; real counts stay counts. Both in UI, 41/41 Vitest.

**Resume note (for a fresh session)**: M4 + REVIEW.md rounds 2–10 (R3–R37) + Answer Q4 + the full
docs/DESIGN.md restyle + restyle-review polish done, committed one-per-item, pushed. 41/41 Vitest;
Playwright verify-m4/action/control/map all pass; screenshots in `docs/design/screenshots/`. Reference
run: 83% vs 0%, stranded 0, pledges 100%, recalled 0. **Pending**: re-run `npm run fetch:homedepot && npm
run build:baseline` for Home Depot Mexico stores (R24) once Overpass is responsive. Process: new notes land
in `docs/REVIEW.md` (fix OPEN first); commit/push small+often; keep PROGRESS under 150 lines.

---

## Restyle review — R27–R37 (2026-12-01)

Polish against DESIGN.md + the mockups, one commit each; all in the UI, no engine/test changes.
**R27/R34/R37**: projector list is a fixed region (rail = scores·list·legend stacked), 2 newest rows, each
sentence full-width ≤2 lines with badge·time·source **under** it, never overlapping legend/timeline
(verified Next round ×3, bots on). **R28**: AI impact as shaded admin-2 municipality polygons (4 violet
steps) via `map/impact.ts`, projector + Scenario; class from §9.1 `ratio` so n/a-pop munis still shade.
**R29**: projector framing (-100.25, 15.95, z6.75) + numbered track-point labels. **R36**: forecast cone
widens toward the future (shared `map/cone.ts`, projector + Scenario; past track dotted, no cone over it).
**R30**: natural list/ticker sentences, no arrows/dots. **R31**: Explore region framing, note in the
shade-by panel, Companies split by brand (DCs/plants Public). **R32/R35**: Control + rail in words/sentence
case — no codes/all-caps/emoji (issue text names commodity+destination, inject names in run of show,
"Category 4", "Signal is now Orange", "Pact members only", full role names). **R33**: WCAG-AA contrast.

## Restyle to DESIGN.md (2026-12-01) — condensed; see git 13b2b7f…82ac46d. 7-step build order: tokens+fonts · shared `components/design.tsx` · graphite `map/basemap.ts` · Explore floating rail/sheet/bottom bar + Explore/Scenario split · projector mockup · Control three columns.

---

## Review round 8 — R24–R26 (2026-12-01) — condensed; see git 52d1a0d…0e477ed

**R24** (0e477ed): `scripts/fetch-homedepot-mx.ts` — focused Overpass query for Home Depot Mexico (brand
Q864407), 60s timeout + endpoint fallback + dedup, wired into `fetch:all`; ~117 stores when Overpass is up
but it was overloaded → failed gracefully, baseline unchanged (re-run to populate, Pending). **R25**
(e388cf8): admin vulnerability → NULL (was the country INFORM value copied down); map shades vulnerability
at country level, municipalities n/a. **R26** (52d1a0d): held truck keeps its Confirmed badge (not Stale);
`shipmentStatusWords` reads "Held outside/in the zone, H-6".

---

## Workshop hosting (R22)

- **Primary**: free Render URL (auto-deploys from `main`). Open `/control` + `/projector` **~10 min before**
  to wake it; the keep-alive (GET `/api/health` every 5 min) holds it awake. **Never push to `main` during a
  live session** (a push redeploys/resets). **Backup (no network)**: `npm start` on the Control laptop, drag
  the `/projector` window onto the projector.

## Review rounds 6–7 — R21–R23 (2026-12-01) — condensed; see git d5d6830…081ae2d

**R21** (d5d6830): H0 stranding follows §8.3/§8.6(3) strictly — stranded only if (A) position OR destination
is in the **core** zone and not arrived (`shipmentPos`; removed plain inZone), or (B) stopped by a blocked
road in the TS-force zone. **R22** (1597deb): Render `plan: free` + GET `/api/health` keep-alive (hosting
runbook above). **R23** (081ae2d): a Red-rule truck stops in place as **held** at its H-6 position, not
stranded; the H0 sweep strands it only if that position is in the core zone (held→Stale badge later
reverted by R26). +8 tests across the three.

---

## Review round 5 — R19–R20 (2026-12-01) — condensed; see git abd97dc…57b60d6

**R19** (57b60d6): cap the capacity-clause choice at N — `doRecallChoice` trims the last pledge so the total
never exceeds `targetUnits`. **R20** (abd97dc): pact-ideal strands **0** (was 3) — bots hold trucks that
can't reach an in-zone destination before H-6, and the landfall sweep skips convoys departing at/after
landfall (the 3 were AFTER recovery pledges, a tie-timing artifact). 83% kept; `reference-run.json` regen.

## Review rounds 2–4 — R3–R18 + Q4 (2026-12-01) — condensed; see git 679f4c4…f058b44

**Round 2 (R3–R11, Q4)** built the full M4 coordination layer Q6 deferred: /projector live map, actor task
list, `COMMIT_RESPONSE`, Offers + `ALLOCATE_OFFER`, two-party `LOG_RECEIPT` + 40/28, engine typed issues +
map flags, EOC four columns, one badge vocabulary, G1-only OVERRIDE_COLOR; Q4 unsourced pops → null/n/a.
**Round 3 (R12–R16)**: `fmtH()` whole hours; plain-language ticker/List/commitments (`fmtEvent`/
`pledgeLabel`); "Landfall" label; R16 superseded by R17. **Round 4 (R17–R18)**: capacity clause scoped to
Home Depot GEN/NFI with a choice widget; pluralized unit words. Skipped: Commitments Matrix, funder map,
per-line AI review, hash chain.

---

## M4 — Team-run Control (2026-12-01) — condensed

- **Server-authoritative live game** (`server/src/game-room.ts` + Socket.IO): one room holds the shared
  `GameState`; real-time clock (1–6 gh/min, play/pause/step/jump/next-round), 4 injects, freeze/reset,
  bots-fill-seats. Every Control/act-as-role action goes through the engine → persisted log
  (`runs/<id>.jsonl`); PIN-gated. Surfaces: **`/control`** (clock, injects, act-as-role, scores, EOC board,
  log, export), **`/projector`** (§10.1 map + List + scores + ticker), **`/log`** (badged ledger),
  **`/cards`** (14 printable role cards). Done gate headless-verified (`scripts/verify-m4.mjs` +
  `verify-control.mjs`). The richer typed records deferred by Q6 were then built in review rounds 2–6.

## M3 — Action engine (2026-12-01) — condensed

- **M3a** `data/scenario-delta26.json` (full §5–6) + `shared/src/scenario.ts` (zod schema/loader, test 1).
- **M3b–d** deterministic engine `shared/src/game/` (seeded RNG, event queue): clock/colors, Dijkstra
  routing, §6.5 needs, §9.1 impact, standing-pledge auto-fire, last-mile, landfall losses/stranding,
  §8.6 four metrics, §8.7 today-baseline, §8.1 hard rules; policy + pact-ideal bots; headless runner +
  `reference-run.ts`. **Acceptance 1–4, 6 pass.**
- **M3e** web Action mode: `timeline.ts` deterministic playback; Explore/Action/Review switch;
  `web/src/action/` map overlays (impact bubbles, coverage pins, moving shipments, storm+track), bottom
  bar (timeline, Step/Auto-play/scrub, §9.2 needs AI-draft→EOC-approved, score strip pact-vs-today,
  injects, illustrative badge). Headless-verified (`verify-action.mjs`). (Q4/Q5 logged; Q4 → null+n/a.)

## M2 fixes (2026-12-01, autopilot) — condensed; see git c39cdde/debb145

All 8 items from the 2:55am list done & Playwright-verified (R1/R2 in REVIEW.md): (1) symbol-layer fonts
+ bundled glyph PBFs → clusters/tracks render online AND network-blocked; (2) partial-area pop = places
inside the shape [Q2]; (3) track buffer 150 km → cross-border summary [Q1]; (4) airports/ports scoped to
the 14 pact countries; (5) Pact toggle tier-gated; (6) MEX stores via brand query (OSM refill, degrade if
Overpass fails); (7) `render.yaml` plan starter; (8) no loops/wakeups.

---

## M2 — Explore map ✅ (2026-12-01) — condensed; see git 3b5ac9c + M2-fixes above

- **Server** (`server/`, Express + better-sqlite3, no runtime net): built web app + `/geo` static +
  read API (`/api/meta`, `/api/sites.geojson`, `/api/country/:code`, `/api/versions`) + PIN-gated
  versioned `POST /api/admin/site`. SPA fallback.
- **Web** (Vite + React 18 + MapLibre + Zustand, plain CSS): full-screen map, OpenFreeMap live basemap +
  6 s offline fallback; owner-grouped layer panel w/ tier locks; clustering <z7; site/country panels;
  cross-border summary (shift-click / polygon / track buffer + CSV); color-areas-by; access-tier switch;
  URL state; illustrative badge; `/about` + `/admin`.
- Deploy `render.yaml` (plan starter; `npm install --include=dev && npm run build` → `npm start`); `tsx`
  in runtime deps. Committed DB+geo → no fetch at deploy. Deviation: plain CSS not Tailwind (offline-first).
- Rendering verified headless (Playwright) online + network-blocked (see M2-fixes / R1).

## M1 (regional baseline) + gap fixes ✅ — condensed; see git fe853f7 / 091f6e3 / debb145

- **Baseline**: npm-workspace monorepo; fetch scripts (Natural Earth, geoBoundaries ADM2, HURDAT2, OSM
  Overpass, DataMéxico, INFORM) each timeboxed + source-tagged + falling back per §6.0; `optimize-geo`
  holds the ≤15 MB bundle; `build-baseline` writes `data/onelist.db` (countries, admin_areas, sites,
  holdings, pledges_baseline, roads, layers, sources, baseline_versions) v1, degrades with zero fetch.
  DB sites=6709, sources=17 (after OSM refill). All 5 historical tracks; country pop from NE (REAL).
- **Gap fixes**: incremental fetch-osm (hospitals 11 countries / stores 9; MEX stores still blocked by
  Overpass 502 — logged); store brand normalization (`\p{L}` boundaries, CEDIs→dc, false Paiz dropped);
  30 Guerrero §6.3 sites; Belize `CDEMA+CEPREDENAC`; 13 Red Cross HQs; airports/ports scoped to the 14
  pact countries (CDEMA Lesser-Antilles hubs → LCA_GROUP).
- **Fell back (labeled)**: DataMéxico admin-2 pop = n/a; INFORM → illustrative vulnerability.
- **Rebuild**: `npm install && npm run fetch:all && npx tsx scripts/optimize-geo.ts && npm run build:baseline`
  (network only at build time). Re-run `fetch-osm` to fill OSM gaps when Overpass recovers.
