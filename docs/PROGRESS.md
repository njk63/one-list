# One List — Build Progress

One milestone per session. Update this file before ending every session (see CLAUDE.md).

## Status

| # | Milestone | State |
|---|---|---|
| M1 | Regional baseline data | ✅ Done (+ gap fixes) |
| M2 | Explore map | ✅ Done (+ fixes) |
| M3 | Action engine + presenter + Review | ✅ Done |
| M4 | Team-run Control | ✅ Done |

**ALL M1–M4 DONE + Review rounds 2 (R3–R11, Q4), 3 (R12–R16), 4 (R17–R18), 5 (R19–R20) DONE.** (M5–M8 opt.)

**Resume note (for a fresh session)**: everything through M4 + REVIEW.md rounds 2–5 (R3–R20) + Answer Q4
are done, committed one-per-item, and pushed. 32/32 Vitest pass; Playwright verify-m4 / verify-action /
verify-control / verify-map all pass. Reference run: 83% vs 0%, stranded 0, pledges 100%, recalled 0.
Next review notes (if any) land in `docs/REVIEW.md`; fix OPEN items first. Process unchanged: questions →
`docs/QUESTIONS.md` (+`// Q<n>`), commit/push small+often, no loops/wakeups.

---

## Review round 5 — R19–R20 (2026-12-01)

- **R19** (57b60d6): cap the capacity-clause choice at N units — `doRecallChoice` trims the last selected
  pledge so the recalled total never exceeds `targetUnits` (cancelling more would break a pledge, which
  the score would mislabel as a recall). +1 test (picks totalling 80 → recalled exactly 50).
- **R20** (abd97dc): pact-ideal strands **0** trucks (was 3). Bots (`safeToDispatch`) hold any truck that
  can't reach an in-zone destination before H-6; and the landfall sweep (`doLandfall`) no longer strands
  convoys that depart at/after landfall — the 3 were the AFTER recovery pledges (P11/P13/P14) firing at
  H0 and caught by a tie-timing artifact. Shelter needs still 83% (60–90% kept); regenerated
  `reference-run.json`. +1 test; test 2 bounds unchanged.

## Review round 4 — R17–R18 (2026-12-01) — condensed; see git 766344e…f058b44

- **R17** (766344e): scoped the capacity clause (§8.1) to Home Depot's *undispatched* GEN/NFI pledges only
  (never chainsaws). INJ3 opens a `RecallDecision` (40% of the still-filed GEN/NFI pool); P1 chooses which
  units via a task-list widget (`RECALL_CHOICE`), else the engine auto-adopts proportionally. Unpledged
  store/DC 40% cut unchanged. Pact-ideal pool 0 → recalled 0, pledges 100%. +4 tests. Resolves R16.
- **R18** (f058b44): pluralized unit words via one helper (`itemWords`) — "1 pallet of water" /
  "11 pallets". Also wordified the EOC offer line.

## Review round 3 — R12–R16 (2026-12-01) — condensed; see git 27b2ab9…3c04f88

Projector polish, shared web formatter `web/src/format.ts`. **R12**: `fmtH()` rounds game time to whole
hours everywhere. **R13**: ticker → plain-language `fmtEvent()`; one REJECTED per (actor, reason, color);
bots stop retrying rejected dispatches. **R14**: The List / commitments / EOC / Offers in words
(`pledgeLabel`/`qtyItem`/`eventKind`). **R15**: RED round shows "Landfall". **R16**: superseded by R17.

---

## Review round 2 — R3–R11 + Q4 (2026-12-01) — condensed; see git 679f4c4…3af4a28

Built the full M4 coordination layer the reviewer required (Q6 had deferred it), one commit per item,
Vitest + Playwright green each. Engine coordination records in `shared/src/game/engine.ts`; Control
task-list UI in `RoleConsole.tsx`; projector map in `ProjectorMap.tsx`; badges in `verification.ts`.

- **Q4** (679f4c4): 5 unsourced FETCH municipality pops → `null`; §9.1 impact shows "n/a (population not
  fetched)". ACA/COY/CHI keep REAL census. **R3** (87f6184): /projector live map (track+cone+wind, AI
  impact shading, coverage fill, moving trucks, road status, legend). **R4** (ca8aac4): actor task list —
  Glance, pinned actions, Work list, grouped menus; engine issues/offers/bulletins/responses foundation.
- **R5** (9f9115c): `COMMIT_RESPONSE` meet/exceed(+Offer)/partial/cannot (+shortfall Issue). **R6**
  (031b363): Offers column + `POST_OFFER`/`ALLOCATE_OFFER` (G1). **R7** (00fdf7f): two-party `LOG_RECEIPT`
  → Corroborated/Discrepancy/Unverified; 40/28 button. **R8** (bb61649): engine-raised typed issues
  (blocked_road/duplicate/capacity_recall/overdue) + map flags.
- **R9** (70b3e85): EOC board = four spec columns, exceptions first. **R10** (22fb445): one badge
  vocabulary on /log, The List, popups. **R11** (3af4a28): only G1 may OVERRIDE_COLOR (engine + UI).

Skipped per REVIEW.md: Commitments Matrix, funder map, per-line AI review, hash chain.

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
