<!-- One List spec · 08b-deploy-build-tests.md · Section numbers (§) match the full spec; see CLAUDE.md for the index. -->



## 13. Deployment and Day-Of Runbook

### 13.1 Hosting (Default: Option A With Option B Ready)

- **Option A (primary): hosted.** Deploy the single Node service to an always-on instance (Render paid Starter, Railway, or Fly.io; avoid free tiers that sleep). One public URL; QR codes point to it. Pre-warm at 8:15 am.
- **Option B (backup): local laptop + tunnel.** `npm start` on the Control laptop; expose with a quick tunnel (`cloudflared tunnel --url http://localhost:3000`); regenerate QR codes on `/cards` and the projector join screen (QR always reflects the current origin).
- **Option C (last resort): facilitator-only.** No guest phones. Projector + Control on one laptop; tables call out decisions; Control enters them with act-as-role. The game, scoring, and debrief all still work.

### 13.2 Day-Of Checklist (Print It)

- [ ] 8:15 Open hosted URL on two devices; confirm room code; run a 30-second bot smoke test from `/control`; reset.
- [ ] Projector at 1920×1080; browser full screen; zoom 100%; sleep disabled.
- [ ] Control laptop on power; second laptop has Option B ready (`npm start` tested).
- [ ] Printed role cards (2 sets) with QR codes; printed inject cards (backup).
- [ ] Phone hotspot available as network fallback.
- [ ] Pitch: exported `pitch.mp4` and frames already in the deck sent to faculty (decks are preloaded, no live loading).

### 13.3 Rehearsal Plan

- Wed Dec 2: internal play-through with 4 teammates + bots for empty seats; time each round.
- Thu Dec 3: full dry run with 8–10 friends on phones, on the conference-like network; fix only bugs after this.

---

## 14. Build Plan and Cut Order

### 14.1 Milestones (Commit After Each)

| # | Milestone | Scope | Done When |
|---|---|---|---|
| M1 | Regional baseline data | Fetch scripts (§6.0 plan, with timeboxes); `build-baseline.ts`; SQLite schema; sources table | `data/onelist.db` holds every layer with source and date |
| M2 | Explore map | `/` with live basemap + offline fallback, layer panel, clustering by zoom, click-for-detail, country panel, cross-border area summary, access tiers, URL state; `/admin` baseline editing with versions | A first-time user can find any country’s lead receiver, every Home Depot store in the cone of a historical track, and total population in a drawn area, in under a minute each |
| M3 | Action engine + presenter mode | Scenario JSON + zod; event log, reducer, clock, routing, shipments, standing pledges auto-fire, landfall, scoring, today-baseline; Step and Auto-play on `/`; Review mode | Delta-26 runs end to end on the map with one presenter clicking Next; bots finish a full game headless with scores |
| M4 | Control (team-run workshop) | `/control` full (clock, injects, freeze, act-as-role, editor, reset, export); `/projector`; coordination records, actor task lists, EOC board, Commitments Matrix (§8.5a); verification badges, two-party reconciliation, `/log` (§8.5b); actor reporting, commitment responses, offers, approval follow-through, reallocation, AI draft packets with per-owner review (§8.5c); Glance/Work/Detail layout and role lenses (§10.0a) | Team can run the full 4-round war game with no guest phones, and every action shows up as a logged, verified record |
| M5 | Phones (go/no-go) | `/play` join, card, act, inbox, map; queueing during freeze | 10 phones play a round on the hosted URL. **If this isn’t solid by the Wed Dec 2 internal test, the workshop runs team-operated (M4) and phones are dropped** |
| M6 | AI layer + debrief + poll | Impact model, needs draft + approve, suggestions, forecast-feeds toggle; debrief and poll modes; `/report` | Debrief screen auto-populates from a real run |
| M7 | Pitch + exports | `/pitch` storyboard, today-vs-pact split, reference run, frame/video export, `/cards` | `npm run export:frames` produces 6 PNGs + MP4 |
| M8 | Deploy + harden | Hosted deploy (from M2 onward, redeploy each milestone), tunnel script, load test, error boundaries, reconnect | Acceptance tests (§15) pass on the hosted URL |
| P1 | Kilo-26 cross-border scenario | Second scenario on the same engine (§6.0) | Runs in Step mode across four countries |

Deploy to the hosted URL starting at M2, so the team can explore the map and give feedback while the rest is built.

### 14.2 Cut Order If Time Runs Short (Cut From the Top)

1. EOC Briefing via API (§9.4)
2. Funder map (§8.5c)
3. Tamper-evident hash chain on the log (§8.5b)
4. Forecast-feeds toggle (§9.5)
5. Extra inject bank beyond the two verification injects
6. Municipality polygons outside Mexico (use admin-1 shading and point sites)
7. Per-line AI review → simplify to one “approve all / flag” per owner per packet
8. `/report` PDF (keep PNG)
9. Kilo-26 cross-border scenario
10. Review mode
11. Guest phones (stay team-run)

Never cut:
- The regional Explore map with all owner layers, country panels, and the cross-border area summary
- Persistent baseline
- Delta-26 in presenter step mode
- Team-run Control with: action menus, commitment responses, shortfalls and offers, two-party delivery checks, issues, verification badges, and degrade-don’t-block behavior
- The four scripted injects and four metrics with the today baseline
- The illustrative badge
- `/pitch` frames

## 15. Acceptance Tests

Automated (Vitest for engine; Playwright for UI):

1. **Schema:** scenario loads; a deliberately broken copy fails with readable errors.
2. **Reference run:** pact-ideal bots produce shelter-needs-met-before-landfall between 60% and 90%, stranded ≤ 3, pledges kept ≥ 80%; baseline produces 0% before landfall and first shelter delivery ≥ H+36. (If outside range, tune seed quantities, not the scoring code.)
3. **Determinism:** same event log → identical state and scores across two runs.
4. **Inject effects:** each scripted inject changes exactly what §5.4/§8 say (landfall −12 h and Cat 4; 95D blocked + occupancy ×2 at ACA-01/COY-01; Home Depot recall 40% + price-spike flag; freeze 6 h + routing order).
5. **Freeze:** actions during freeze queue client-side, post on unfreeze, and standing orders execute during freeze.
6. **Rules:** company `DISPATCH` to a site not on the approved list is rejected; a government action that moves private goods into government custody is rejected; zone entry at Yellow without waiver is rejected; dispatch into zone at Red is rejected.
7. **Duplicate warning** appears when expected; duplicate counter increments correctly.
8. **Load:** 30 simulated phones for 10 minutes; no dropped events; projector stays responsive.
9. **Offline:** with network disabled, `npm start` and every route render and play.
10. **Reset:** full reset in < 5 s; QR codes still valid.
11. **Exports:** frames are 1920×1080 PNG; video 30–45 s; report PNG renders all sections.

12a. **Baseline isolation:** running and resetting any scenario leaves every baseline table byte-identical.
12b. **Persistence:** restart the server; Explore shows the latest baseline version and Review lists all past runs.
12c. **Cross-border summary:** selecting the Julia 2022 track buffer returns totals from at least 4 countries; the numbers match a direct database query.
12d. **Regional performance:** all layers on at region zoom, panning stays smooth; no unclustered layer exceeds 2,000 rendered points.

Manual (rehearsal):

12. A guest who has never seen the app joins and takes a first action within 60 seconds.
13. Projector readable from the back row.
14. Facilitator-only mode completes a full 4-round game in ≤ 37 minutes.

---
