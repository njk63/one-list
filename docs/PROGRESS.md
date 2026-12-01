# One List — Build Progress

One milestone per session. Update this file before ending every session (see CLAUDE.md).

## Status

| # | Milestone | State |
|---|---|---|
| M1 | Regional baseline data | ✅ Done (+ gap fixes) |
| M2 | Explore map | ✅ Done (+ fixes) |
| M3 | Action engine + presenter + Review | ✅ Done |
| M4 | Team-run Control | ✅ Done |

**ALL M1–M4 DONE.** (M5–M8 optional per the lean plan.)

**Resume note (for a fresh session)**: M1+M2 done & pushed. M2 fix list (Nick's 2:55am msg, 8 items)
applied. Autopilot through M4: finish M2 fixes → M3 (lean plan + minimal AI layer §9.1/§9.2) → M4 (+/cards).
Process: log questions to `docs/QUESTIONS.md` (+`// Q<n>`), read `docs/REVIEW.md` after each commit and
fix OPEN items first, commit/push small+often, no loops/wakeups. M3 done = Vitest tests 2,3,4,6 pass +
bots finish a headless game with scores. M4 done = 4-round game from /control, no phones, all actions logged.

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
