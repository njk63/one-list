# Friday-Ready Checklist

"Done" means every line passes. A failing line is an OPEN item until fixed. Checked by the reviewer (automated or rendered) and by Nick (hands-on). Status: ☐ not checked · ✅ pass · ❌ fail (link the R item). Reviewer run: 2026-12-01 16:00 ET on 2bf9402.

## Workshop Game (Team-Run, No Phones)
- ✅ A full 4-round game runs from /control with Next round: each round fires its inject, colors advance on their own, landfall runs, final scores show.
- ✅ (all 14 tabs load with task lists; Nick: try each role's actions) Acting as any role works: each of the 14 roles has its task list and its actions succeed or are rejected with a plain reason.
- ✅ The 4 injects do what the round script says (Cat 4 and landfall 12 h sooner; 95D blocked and two shelters doubled; Home Depot recall and water price spike; network down and SEDENA routing order with Accept, Negotiate, Reject).
- ✅ (about 1 s) Reset returns to the start in under 5 seconds and a second game runs clean.
- ☐ Nick · Control and /projector stay in sync on two separate laptops (hosted URL) and on one laptop (local backup).

## Projector (What the Room Sees)
- ✅ (checked at start, each round, landfall, after) Nothing overlaps or gets cut off at 1920×1080 at any point in a played game (start, each round, landfall, after).
- ✅ The forecast cone widens from the storm's current position toward the future; past track is a dotted line.
- ❌ R38 · Every on-screen sentence is in words: no IDs, codes, arrows, decimals in time, or raw data.
- ☐ Nick (back of room) · Text is readable from the back of the room (body ≥ 24 px; contrast meets DESIGN.md).
- ✅ The illustrative badge is visible at all times.

## Explore (No Scenario)
- ✅ Opens on the region with all owner layers; no stage, timeline, or scores visible.
- ☐ Nick · Clicking a country opens its panel with lead receiver, EOC, tier, and regional body.
- ✅ (5 countries, 633 municipalities, 544 hospitals match the data) Selecting Julia 2022 shows its corridor and a cross-border summary whose numbers match the data.
- ✅ Public, Member, and EOC tiers show and hide what DESIGN.md says.
- ✅ Starting a scenario adds the storm on top; leaving it returns to Explore unchanged.

## Data Honesty
- ❌ R39 · No invented real-looking values anywhere: failed fetches show n/a; illustrative values are labeled.
- ✅ Sources are listed on /about and in site popups.
- ✅ (labeled incomplete) Home Depot Mexico store count is either the fetched OSM result or labeled incomplete.

## Pitch
- ✅ Reference numbers are stable across runs: 83% vs 0% shelter needs met before landfall; 0 trucks stranded; pledges kept 100%; first shelter delivery H-68 vs H+36.
- ☐ Nick · Clean screenshots (or a short screen recording) of Explore, a mid-game projector, and the final scores are saved for the deck.

## Role Pages (Merge, docs/MERGE-PLAN.md)
- ☐ A player can join from a phone, pick a role and entity, and act; the action shows on the projector within 2 seconds.
- ☐ A player cannot change another entity’s data (the server rejects it).
- ☐ Every role page has Home (“Now”), its modules from the plan, and a working Map link.
- ☐ If a player leaves, Control can act for that entity.
- ☐ Switching to ES on a role page translates every visible string; the projector keeps its own language.
- ☐ The light theme holds contrast everywhere (DESIGN.md, Contrast), and every screen matches its mockup in docs/design/.

## Hosting and Backup
- ☐ Nick · The free Render URL loads all routes; keep-alive holds it awake during a 30-minute session.
- ✅ (projector and map render with outside network blocked; Nick: confirm on the laptop) Local backup (`npm start`) runs every route with Wi-Fi off.
- ✅ (41/41 Vitest; Playwright checks pass) Tests pass (Vitest and the four Playwright checks).
