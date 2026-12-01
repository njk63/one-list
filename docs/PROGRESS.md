# One List — Build Progress

One milestone per session. Update this file before ending every session (see CLAUDE.md).

## Status

| # | Milestone | State |
|---|---|---|
| M1 | Regional baseline data | ✅ Done (+ gap fixes) |
| M2 | Explore map | ✅ Done (+ fixes) |
| M3 | Action engine + presenter + Review | ✅ Done |
| M4 | Team-run Control | ✅ Done |

**ALL M1–M4 DONE + Review round 2 (R3–R11, Q4) DONE.** (M5–M8 optional per the lean plan.)

**Resume note (for a fresh session)**: everything through M4 + the reviewer's REVIEW.md round-2 items
(R3–R11) and Answer Q4 are done, committed one-per-item, and pushed. 25/25 Vitest pass; Playwright
verify-m4 / verify-action / verify-control / verify-map all pass. Next review notes (if any) land in
`docs/REVIEW.md`; fix OPEN items first. Process unchanged: questions → `docs/QUESTIONS.md` (+`// Q<n>`),
commit/push small+often, no loops/wakeups.

---

## Review round 2 — R3–R11 + Q4 (2026-12-01, autopilot)

Built the full M4 coordination layer the reviewer required (Q6 had deferred it). One commit per item,
each with Vitest + Playwright green before pushing. Engine coordination records live in `shared/src/game/
engine.ts`; the Control task-list UI in `web/src/routes/RoleConsole.tsx`; the projector map in
`web/src/map/ProjectorMap.tsx`; badge vocabulary in `web/src/verification.ts`.

- **Q4** (679f4c4): the 5 unsourced FETCH municipality populations → `null` (schema nullable); §9.1
  `computeImpact` returns `affected:null` + band "n/a" + `popMissing`; impact popups show
  "n/a (population not fetched)". ACA/COY/CHI keep REAL census. Shelter scoring (capacity) unaffected.
- **R3** (87f6184): `/projector` map on the left (§10.1) driven by the LIVE game frame — storm track +
  cone + wind circle, AI-layer impact shading, shelter coverage fill, moving trucks, live road status,
  sites by actor, corner legend toggles, AI/Pact one-line legend. Added live `roadStatus` to the Frame.
- **R4** (ca8aac4): Actor task list (RoleConsole) — Glance strip, 2–3 pinned actions per color, Work list
  (commitments due this/next color, issues assigned, bulletins), grouped Respond/Update/Report/Log
  (§8.5c). Engine foundation: `issues[]/offers[]/bulletins[]/commitmentResponses`, `raiseIssue`/
  `addBulletin`/`addOffer`, COLOR bulletins, uncovered-at-Orange issue, generic `RECORD` action,
  "no response: fired as signed" flag.
- **R5** (9f9115c): `COMMIT_RESPONSE` — meet / exceed(+Offer) / partial(reduced + shortfall Issue to
  P4+G1) / cannot(shortfall Issue). +3 tests.
- **R6** (031b363): Offers column beside Pledges on The List; `POST_OFFER` + `ALLOCATE_OFFER` (G1-only)
  creates the shipment. +2 tests.
- **R7** (00fdf7f): two-party handoff `LOG_RECEIPT` → Corroborated / Discrepancy(to P4+N1) / grace →
  Unverified; `shipmentVerification`; extra-bank "40/28" Control button (`seedDiscrepancyDemo`). +2 tests.
- **R8** (bb61649): engine-raised typed issues complete — blocked_road (strand), duplicate,
  capacity_recall (INJ3), overdue (refused commitment past its color); issue flags on the projector map.
  +3 tests. Reference-run.json regenerated (83% / 0% / stranded 3 / pledges 100%).
- **R9** (70b3e85): EOC board = the four spec columns (Needs uncovered · Requests pending · Issues open ·
  Commitments late), exceptions first, on-track collapses to a count. Added waiver/routing to the Frame.
- **R10** (22fb445): one badge vocabulary (Estimated·Confirmed·Corroborated·AI draft·Disputed·Stale·
  Unverified·Auto-adopted) via `verification.ts`, applied to /log, The List rows, and site popups.
- **R11** (3af4a28): engine rejects `OVERRIDE_COLOR` from non-G1 (logged); UI offers override only to G1.
  +1 rules test.

Skipped per REVIEW.md: Commitments Matrix, funder map, per-line AI review, hash chain.
`scripts/verify-m4.mjs` now also asserts: projector map + legend + issue flags, role console
(glance/worklist/menus), offer post+allocate, 40/28 discrepancy, EOC four columns, /log vocabulary,
non-G1 override hidden.

---

## M4 — Team-run Control (2026-12-01)

- **Server-authoritative live game** (`server/src/game-room.ts` + Socket.IO in `index.ts`): one room holds
  the shared-engine `GameState`; real-time clock (rate 1–6 gh/min, play/pause/step/jump/next-round), the 4
  injects, freeze/unfreeze, reset, bots-fill-empty-seats. Every Control + act-as-role action goes through
  the engine and is appended to the persisted event log (`runs/<id>.jsonl`). PIN-gated `control` socket msg.
- **`/control`**: clock panel, inject buttons + freeze, **act-as-role** (dispatch, approve needs, override
  color, issue waiver, routing decision — all logged incl. rejections), score strip (pact vs today), EOC
  board (needs uncovered / pledges / issues / injects), live event log, export (`.jsonl` events, `.csv`
  scores).
- **`/projector`** (projector-legible, §10.1/§2: numbers ≥48px): giant color chip + H-minus, four big
  scores with today baseline, The List (live), ticker, inject card, frozen banner.
- **`/log`**: append-only ledger with §8.5b verification badges.
- **`/cards`** (§10.4, lean plan): 14 printable role cards (§7 content), table color chip, print CSS.
- **Done gate met + headless-verified** (`scripts/verify-m4.mjs`): drive the full 4-round game from
  /control (color→AFTER, 4 injects, 182 logged events, 83% before landfall); UI act-as-role dispatch logs;
  projector/cards/log render. `scripts/verify-control.mjs` drives it over sockets.
- Q6 logs the deferred richer typed records (Offer/CommitmentResponse/Reallocation/DraftPacket per-line
  review, Commitments Matrix, auto two-party reconciliation) — beyond the user's gate; flagged for review.

## M3 — Action engine (2026-12-01)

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
  (Q4/Q5 logged; Q4 later resolved to null+n/a per the reviewer — see Review round 2.)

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
