# Puente — Build Progress

One milestone per session. Update this file before ending every session (see CLAUDE.md).

## Status

| # | Milestone | State |
|---|---|---|
| M1 | Regional baseline data | ✅ Done (+ gap fixes) |
| M2 | Explore map | ✅ Done (+ fixes) |
| M3 | Action engine + presenter + Review | ✅ Done |
| M4 | Team-run Control | ✅ Done |

**ALL M1–M4 + Review rounds 2–11 (R3–R39, Q4) + DESIGN.md restyle DONE.** (M5–M8 optional.)
41/41 Vitest; Playwright verify-m4/action/control/map pass. Reference run: 83% vs 0%, stranded 0,
pledges 100%, recalled 0. **Pending**: re-run `npm run fetch:homedepot && npm run build:baseline` for
Home Depot Mexico stores (R24) once Overpass is responsive.

## Merge to Puente (docs/MERGE-PLAN.md) — autopilot, in progress

Following MERGE-PLAN "Order of Work" steps 0–6, commit/push per step, screenshots at the step 2 and 4
checkpoints. Puente demo source extracted at ../puente-demo (read-only, for layout/copy).

- **Review items addressed**: R38, R39 verified already done (inject 2 names shelters; ContextPanel
  `pallets()`/population return null→"n/a") — REVIEW.md just not re-marked. **R40** (rename to Puente):
  wordmarks in Topbar (Explore), Projector (×2), Control bar (new `.ctrl-wm`), `web/index.html` title,
  PROGRESS title. Repo/package names + illustrative badge + "The list" feature name unchanged. **R41**
  (past-storm toggle off): `BottomBar` derives the active pill from the shared `summaryLabel`; re-clicking
  the selected pill calls `setSummaryPolygon(null)` (clears corridor + closes sheet); Escape handler in
  `Explore` clears selection+summary; × close already clears. New `scripts/verify-storms.mjs` (select →
  corridor+sheet present; deselect → both gone) PASSES. Step 0 done.
- **Step 1 — /join + seats + permissions + engine additions** (48/48 Vitest; `verify-join` passes).
  `shared/src/roles.ts` Puente role model (5 groups → 11 joinable entities; Big Screen→/projector; L1/L2
  bots-only) + `canActAs`. Server `GameRoom` seats (`claim`/`releaseSocket`/`playerAct` rejects acting as
  another entity; disconnect/reset free seats; sockets `join`/`leave`/`looked`/`playerAct`); snapshot adds
  seats/requests/needsReview/lastLooked. Bots gated on `st.claimedSeats` (inert headless → reference
  unchanged). Engine additions: Requests (`POST_REQUEST`/`ANSWER_REQUEST` + default-on-timeout; reallocation
  = a Request type), `REVIEW_NEEDS`, `HOLD_COLOR`/`RELEASE_HOLD` (G1-only; pauses auto-advance + catches up;
  frame `held`/`heldColor`), since-you-last-looked. Web `/join` + `/role` + gameStore `seat`/`join`/
  `playerAct` (sessionStorage re-claim).
- **Step 2 — demo light system on the Map + role-page shell** (48/48 Vitest; join/storm/map checks pass;
  **checkpoint screenshots in `docs/checkpoints/step-2/`**). *2a*: web `tokens.css` `:root` → demo light
  palette (land #F2F1EC, sea #DDE5EE, white panels, slate text); dark "room" look scoped to
  `body.projector`; Explore basemap → OpenFreeMap "positron"; map labels token-driven; `css()` reads
  `<body>` so projector overrides apply. Explore matches explore-mockup (light), projector stays dark.
  *2b*: role-page shell in the demo layout — `role/RoleShell.tsx` (dark header: Puente logo, alert chip,
  ES stub, notifications badge, role+entity; scenario bar with storm/round/advisory + Map button; grouped
  sidebar with per-module count badges; phone tab bar), `role/modules.ts` (7 visible modules grouped
  Situation/Coordination/Operations), `role/data.ts` (`roleView` pulls per-module counts from the snap),
  `role/icons.tsx`. RolePage routes `/role`=Home, `/role/<id>`=module; Home shows the alert band + "Needs
  your action" placeholder (filled step 3); modules are placeholders (step 4). Per-role accent/entity/
  blurb/badges verified (Government + NGO); matches role-government-mockup.
- **Step 3 — Home ("Now") per role** (64/64 Vitest incl. 16 new per-role; vitest config now includes
  `web/test`). `role/data.ts` `actionItems(snap,seat)` (pure, tested) is the single source for nav badges +
  Home "Needs your action": only the entity's OWN open records, only its role's allowed actions
  (government: approve needs / allocate offer / answer request; company: respond to commitment meet·exceed·
  partial·cannot + recall choice; retail assoc: propose reassignment; ngo: log receipt; all: answer
  requests to them). `role/Home.tsx` = one component for every role (Role Page Pattern 3–10): alert band
  (+ G1 hold/advance), since-you-last-looked (from `lastLooked`), needs-your-action (one engine action per
  row via `playerAct`), 4 KPIs (role-tailored, with "today"), one role-specific table, map link, live-from-
  partners, next-hours. Verified: Government Home matches role-government-mockup; Walmart "Respond…Meet"
  fires `COMMIT_RESPONSE`.
- **Step 4 — module pages** (64/64 Vitest; join/storm/map/control checks pass; **checkpoint screenshots in
  `docs/checkpoints/step-4/`**). `role/ModulePages.tsx` one component per module configured by role +
  shared `role/ActionRows.tsx` + `role/useRoleAction.tsx`. **Needs & Commitments** (needs, commitments
  mine/all, offers, post-offer/report), **Logistics & Delivery** (shipments w/ status words + verification
  badge, Move-goods DISPATCH), **Permits & Access** (waiver status, exception queue, request→POST_REQUEST
  to G4/G3), **Requests & Bulletins** (your requests, post-a-request, EOC bulletins — no free chat), **Key
  Contacts** (role titles only, fictional), + light **Forecast & Alerts**. Verified: dispatch ✓, post
  request P3→G1 (non-frozen), commitment responses; during a network freeze player actions correctly
  **queue** (§8.4). `verify-control.mjs` needs `CONTROL_PIN=1234`.
- **Step 5 — four-browser integration** (`scripts/verify-roles.mjs`, PASSES). Four browsers join one role
  each (Government/Company/NGO/Retail Assoc), a presenter advances two rounds, each acts from its own role
  page (approve needs · post offer · report shortfall · post request · dispatch); every action reaches the
  shared state and shows on **/log** and **/projector**, no console errors.

---

## Restyle review R27–R37 + DESIGN.md restyle (2026-12-01) — condensed; see git 13b2b7f…39392c4

Polish against DESIGN.md + mockups, one commit each, UI-only. Projector list fixed region (scores·list·
legend, 2 rows, meta under sentence, no overlap, verified ×3 bots); AI impact as 4-step admin-2 violet
polygons (`map/impact.ts`); projector framing + track labels; cone widens to the future (`map/cone.ts`);
natural sentences; Explore region framing, Companies split by brand (DCs/plants Public); Control/rail in
words/sentence case (no codes/all-caps/emoji); WCAG-AA contrast. The restyle itself (git 13b2b7f…82ac46d):
tokens+fonts · shared `components/design.tsx` · graphite `map/basemap.ts` · Explore floating rail/sheet/
bottom bar + Explore/Scenario split · projector mockup · Control three columns.

---

## Review round 8 — R24–R26 (2026-12-01) — condensed; see git 52d1a0d…0e477ed

**R24** (0e477ed): `scripts/fetch-homedepot-mx.ts` focused Overpass query for Home Depot Mexico (brand
Q864407, timeout+fallback+dedup, ~117 stores when up; failed gracefully → Pending re-run). **R25** (e388cf8):
admin vulnerability → NULL (was country INFORM copied down); map shades it at country level, munis n/a.
**R26** (52d1a0d): held truck keeps its Confirmed badge (not Stale); words "Held outside/in the zone, H-6".

## Workshop hosting (R22)

- **Primary**: free Render URL (auto-deploys from `main`). Open `/control` + `/projector` **~10 min before**
  to wake it; the keep-alive (GET `/api/health` every 5 min) holds it awake. **Never push to `main` during a
  live session** (a push redeploys/resets). **Backup (no network)**: `npm start` on the Control laptop, drag
  the `/projector` window onto the projector.

## Review rounds 5–7 — R19–R23 (2026-12-01) — condensed; see git abd97dc…081ae2d

**R19** cap the capacity-clause choice at N (`doRecallChoice` trims last pledge). **R20** pact-ideal strands
0 (bots hold trucks that can't reach in-zone before H-6; landfall sweep skips at/after-landfall convoys);
83% kept, `reference-run.json` regen. **R21** H0 stranding per §8.3/§8.6(3): only if position OR dest in the
**core** zone and not arrived, or stopped by a blocked road in the TS zone. **R22** Render `plan: free` +
`/api/health` keep-alive. **R23** Red-rule truck stops as **held**; H0 sweep strands only if in core. +8 tests.

## Review rounds 2–4 — R3–R18 + Q4 (2026-12-01) — condensed; see git 679f4c4…f058b44

**R3–R11, Q4** built the full M4 coordination layer Q6 deferred: /projector live map, actor task list,
`COMMIT_RESPONSE`, Offers + `ALLOCATE_OFFER`, two-party `LOG_RECEIPT` + 40/28, engine typed issues + map
flags, EOC four columns, one badge vocabulary, G1-only OVERRIDE_COLOR; Q4 pops → null/n/a. **R12–R16** whole
hours, plain-language ticker/List/commitments, "Landfall" label. **R17–R18** capacity clause scoped to Home
Depot GEN/NFI with a choice widget + pluralized units. Skipped: Commitments Matrix, funder map, hash chain.

## M4 — Team-run Control (2026-12-01) — condensed

- **Server-authoritative live game** (`server/src/game-room.ts` + Socket.IO): shared `GameState`; real-time
  clock, 4 injects, freeze/reset, bots-fill-seats; every action → engine → persisted `runs/<id>.jsonl`
  (PIN-gated). Surfaces **`/control`**, **`/projector`** (§10.1), **`/log`**, **`/cards`**. Headless-verified.

## M3 — Action engine (2026-12-01) — condensed

- **M3a–d** `scenario-delta26.json` (§5–6) + zod loader; deterministic engine `shared/src/game/` (seeded
  RNG, event queue): clock/colors, Dijkstra routing, §6.5 needs, §9.1 impact, pledge auto-fire, last-mile,
  landfall losses/stranding, §8.6 metrics, §8.7 today-baseline, §8.1 rules; policy + pact-ideal bots;
  headless runner. **Acceptance 1–4, 6 pass.**
- **M3e** web Action mode: `timeline.ts` playback; Explore/Action/Review switch; map overlays (impact,
  coverage, shipments, storm+track); bottom bar (scrub, §9.2 needs AI-draft→EOC-approved, score strip,
  injects). Headless-verified. (Q4/Q5 logged; Q4 → null+n/a.)

## M2 — Explore map ✅ (2026-12-01) — condensed; see git 3b5ac9c; + M2 fixes (8 items, R1/R2): symbol-layer
fonts + bundled glyph PBFs (render online AND network-blocked); partial-area pop [Q2]; track buffer [Q1];
airports/ports scoped to 14 pact countries; Pact tier-gated; MEX store brand query; `render.yaml`.

- **Server** (`server/`, Express + better-sqlite3, no runtime net): web app + `/geo` static + read API +
  PIN-gated versioned `POST /api/admin/site`; SPA fallback. **Web** (Vite + React 18 + MapLibre + Zustand,
  plain CSS): full-screen map, OpenFreeMap + 6 s offline fallback; owner-grouped layer rail w/ tier locks;
  clustering; site/country panels; cross-border summary (+CSV); color-areas-by; tier switch; URL state;
  `/about` + `/admin`. Deploy `render.yaml` (committed DB+geo → no fetch at deploy). Headless-verified.

## M1 (regional baseline) + gap fixes ✅ — condensed; see git fe853f7 / 091f6e3 / debb145

- **Baseline**: npm-workspace monorepo; timeboxed source-tagged fetch scripts (Natural Earth, geoBoundaries
  ADM2, HURDAT2, OSM Overpass, DataMéxico, INFORM) with §6.0 fallbacks; `optimize-geo` (≤15 MB bundle);
  `build-baseline` writes `data/onelist.db` v1 (sites=6709, sources=17), degrades with zero fetch. 5
  historical tracks; country pop from NE (REAL). Gap fixes: fetch-osm hospitals/stores (MEX stores blocked
  by Overpass 502), brand normalization, 30 Guerrero sites, Red Cross HQs, airports/ports scoped to 14 pact
  countries. Fell back (labeled): admin-2 pop n/a; INFORM → illustrative vulnerability.
- **Rebuild**: `npm install && npm run fetch:all && npx tsx scripts/optimize-geo.ts && npm run build:baseline`
  (network only at build time). Re-run `fetch-osm` to fill OSM gaps when Overpass recovers.
