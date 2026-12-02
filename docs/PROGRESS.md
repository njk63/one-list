# Puente — Build Progress

One milestone per session. Update this file before ending every session (see CLAUDE.md).

## Status

| # | Milestone | State |
|---|---|---|
| M1 | Regional baseline data | ✅ Done (+ gap fixes) |
| M2 | Explore map | ✅ Done (+ fixes) |
| M3 | Action engine + presenter + Review | ✅ Done |
| M4 | Team-run Control | ✅ Done |

**ALL M1–M4 + Review R3–R54 + DESIGN restyle + Puente merge (steps 0–6) DONE.** 72/72 Vitest; 6 Playwright
checks (join/storms/map/control/roles/lang). Reference run: 83% vs 0%, stranded 0, pledges 100%, recalled 0.
**Pending**: re-run `npm run fetch:homedepot && npm run build:baseline` for Home Depot Mexico stores (R24).

## Merge to Puente (docs/MERGE-PLAN.md) — autopilot

Steps 0–6 done, then Merge Checkpoint Review R42–R48 done. Final screenshots in
`docs/checkpoints/final/` (match the three mockups). Demo source at ../puente-demo (read-only).

### Final Checkpoint Review R49–R54 (2026-12-02) — one commit each, pushed; final screenshots re-shot

- **R49** projector illustrative badge is a one-line glass pill (nowrap, no spill into map labels). **R50**
  timeline clock pill white text on the dark bubble. **R51** projector track draws (dark dotted) — `line-cap`
  was in `paint` (ignored → butt cap hid the `[0, 2.2]` dots); moved to `layout`. **R52** shelters coverage
  bar fills red below 50% / dark ink otherwise (was the role accent = violet). **R53** every open issue an
  entity owns is now a "Needs your action" item (role-appropriate button) so the "open issues" KPI equals
  the issue rows (+test). **R54** deadlines show the real time (approve-needs "auto-adopt at H-8", requests/
  commitments/recall via game-time→H-minus) instead of "at their deadline". 72/72 Vitest; 6 Playwright checks.

### Merge Checkpoint Review R42–R48 (2026-12-02) — one commit each, pushed

- **R42** projector uses the light system: removed `body.projector` dark scope; positron map, gray cone
  (no edge), dark dotted track, dark storm dot/white ring, shelters white+dark ring, dark trucks, gray
  impact everywhere (`impact.ts` + tokens), light ticker, Puente bridge logo (`components/BridgeLogo.tsx`)
  in the brand panel. **R43** `--font-ui`/`--font-num` = the demo's system stack; dropped bundled Archivo.
  **R44** Government Home matches its mockup (shared → all roles): two columns (main + right rail), live
  role-lens mini map (`RoleMiniMap`; snapshot sites carry lat/lon), one dark primary button/row + source/
  deadline tags, shelters coverage bar + "Short of" (frame computes most-short commodity), partners rows
  with badge/time/source + no owner-name repeat, round sidebar badges (label span no longer stretches them),
  scenario bar "… (fictional) · Advisory 9 · Round 3 of 4 · Day 3, HH:00", bridge-mark header, full-width
  illustrative banner, alert-band next-color line. **R45** `nextHours` non-empty for every role (open items
  due + what the next color triggers; +2 test). **R46** Explore contrast: shade-by chip + Start button
  white-on-dark, track line/labels dark+white halo, visible rail swatches + actor marks, Puente brand pill
  with the logo (no cluster collision). **R47** per-role test asserts expected non-empty items per role +
  no cross-entity leak across all 11 entities (+5 test). **R48** verify scripts read `CONTROL_PIN` from env,
  default `0000` (run against `npm start`, no setup). 71/71 Vitest; join/storms/map/control/roles/lang pass.

### Steps 0–6 (2026-12-01) — condensed; see git 2b2cfc4…6e10dca + the R42–R48 round above

- **0** R40 rename One List→Puente (repo/pkg names + illustrative badge + "The list" kept); R41 past-storm
  toggle off (`BottomBar` from `summaryLabel`, Escape/× clear). R38/R39 already done.
- **1** `shared/src/roles.ts` (5 groups → 11 joinable entities) + `canActAs`. Server `GameRoom` seats
  (`claim`/`releaseSocket`/`playerAct` rejects acting as another entity; disconnect/reset free seats; sockets
  `join`/`leave`/`looked`/`playerAct`); snapshot adds seats/requests/needsReview/lastLooked. Bots gated on
  `st.claimedSeats` (inert headless). Engine: Requests (`POST_REQUEST`/`ANSWER_REQUEST`+default-on-timeout),
  `REVIEW_NEEDS`, `HOLD_COLOR`/`RELEASE_HOLD` (G1-only), since-you-last-looked. Web `/join` + `/role`.
- **2** demo light system on the Map + role shell (`role/RoleShell`, `modules.ts`, `data.ts`, `icons`).
- **3** Home per role: `data.ts` `actionItems(snap,seat)` (pure, tested) drives nav badges + "Needs your
  action" (only own records, only allowed actions); `role/Home.tsx` one component (Pattern 3–10).
- **4** module pages (`ModulePages.tsx` + `ActionRows`/`useRoleAction`): Needs & Commitments, Logistics &
  Delivery, Permits & Access, Requests & Bulletins (no free chat), Key Contacts, light Forecast. Freeze →
  player actions queue (§8.4).
- **5** `verify-roles.mjs` — four browsers, one role each, two rounds, every action on /log + /projector.
- **6** `web/src/i18n.ts` per-device EN/ES toggle (`useT()`, dict keyed by the English string); role pages
  translate, persist on reload, projector keeps its own language.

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
