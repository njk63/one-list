# One List — Build Progress

One milestone per session. Update this file before ending every session (see CLAUDE.md).

## Status

| # | Milestone | State |
|---|---|---|
| M1 | Regional baseline data | ✅ Done (+ gap fixes) |
| M2 | Explore map | ✅ Done (+ fixes) |
| M3 | Action engine + presenter + Review | ✅ Done |
| M4 | Team-run Control | ✅ Done |

**ALL M1–M4 + Review rounds 2–8 (R3–R26, Q4) DONE — lean-plan build complete.** (M5–M8 optional.)

**Resume note (for a fresh session)**: M4 + REVIEW.md rounds 2–8 (R3–R26) + Answer Q4 done, committed
one-per-item, pushed. 41/41 Vitest; Playwright verify-m4/action/control/map all pass. Reference run: 83%
vs 0%, stranded 0, pledges 100%, recalled 0. **Pending**: re-run `npm run fetch:homedepot && npm run
build:baseline` to pull Home Depot Mexico stores (R24) once Overpass is responsive — it was overloaded at
build time. Next are design/visual/usability changes from `docs/DESIGN.md` (Nick; freeze Thu Dec 3 after
the 8 pm dry run). Process: new notes land in `docs/REVIEW.md` (fix OPEN first); commit/push small+often.

---

## Review round 8 — R24–R26 (2026-12-01)

- **R24** (0e477ed): `scripts/fetch-homedepot-mx.ts` — one focused Overpass query for Home Depot Mexico by
  brand tag (wikidata Q864407 + fallback), 60s timeout + endpoint fallback + dedup; normalized/labeled at
  ingest; wired into `fetch:all`. Returns ~117 stores when Overpass is up, but it was overloaded at build
  time → script failed gracefully, baseline unchanged (never invents points). Re-run to populate (Pending).
- **R25** (e388cf8): admin-1/admin-2 vulnerability → NULL (was the country INFORM value copied down, painting
  every municipality the same). DB rebuilt (0 non-null/5168); country `risk_index` kept. Map: Risk→
  Vulnerability + "country level, illustrative"; admin-2 n/a; §6.1 Guerrero values untouched.
- **R26** (52d1a0d): held truck keeps its real badge (Confirmed), not "Stale"; `shipmentStatusWords` renders
  "Held outside/in the zone, H-6" (snapshot `shipments[].statusWords`). +1 test.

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

## Review round 4 — R17–R18 (2026-12-01) — condensed; see git 766344e…f058b44

**R17** (766344e): scoped the capacity clause (§8.1) to Home Depot's undispatched GEN/NFI pledges only
(never chainsaws). INJ3 opens a `RecallDecision` (40% of the still-filed pool); P1 chooses via a task-list
widget (`RECALL_CHOICE`) else the engine auto-adopts. Pact-ideal pool 0 → recalled 0. +4 tests. Resolves
R16. **R18** (f058b44): pluralized unit words via one `itemWords` helper ("1 pallet" / "11 pallets").

## Review round 3 — R12–R16 (2026-12-01) — condensed; see git 27b2ab9…3c04f88

Projector polish, shared web formatter `web/src/format.ts`. **R12**: `fmtH()` rounds game time to whole
hours everywhere. **R13**: ticker → plain-language `fmtEvent()`; one REJECTED per (actor, reason, color);
bots stop retrying rejected dispatches. **R14**: The List / commitments / EOC / Offers in words
(`pledgeLabel`/`qtyItem`/`eventKind`). **R15**: RED round shows "Landfall". **R16**: superseded by R17.

---

## Review round 2 — R3–R11 + Q4 (2026-12-01) — condensed; see git 679f4c4…3af4a28

Full M4 coordination layer (Q6 had deferred it), one commit per item. **Q4** (679f4c4): 5 unsourced
municipality pops → `null` / "n/a". **R3** (87f6184): /projector live map. **R4** (ca8aac4): actor task
list (Glance/pinned/Work list/menus) + engine issues/offers/bulletins/responses. **R5** (9f9115c):
`COMMIT_RESPONSE`. **R6** (031b363): Offers + `ALLOCATE_OFFER`. **R7** (00fdf7f): two-party `LOG_RECEIPT`
+ 40/28 button. **R8** (bb61649): engine-raised typed issues + map flags. **R9** (70b3e85): EOC four
columns. **R10** (22fb445): one badge vocabulary. **R11** (3af4a28): only G1 OVERRIDE_COLOR. Skipped:
Commitments Matrix, funder map, per-line AI review, hash chain.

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
