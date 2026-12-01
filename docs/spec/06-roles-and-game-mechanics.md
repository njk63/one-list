<!-- One List spec · 06-roles-and-game-mechanics.md · Section numbers (§) match the full spec; see CLAUDE.md for the index. -->

## 7. Roles and Role Cards

Faculty rule: incentives explicit, script-like bullets, assign roles outside guests’ expertise where possible to avoid bias, but match real work when it helps realism. Each card has the same blocks; the card’s action list comes from the role’s menu in §8.5c. Render on `/play` and on printable `/cards`.

Card template:

```
[ROLE NAME] · [Table]
You are: one line
You are judged on: 2–3 bullets (self-interest, explicit)
You hold: numbers from the seed
Your constraint: one hard limit
You signed (pact commitment): one line
Pressure point: one line the inject bank will test
Your actions in the app: the role’s pinned actions for this color, plus its full menu (§8.5c)
```

### Government Table

**G1 · National EOC Director (CNPC)**
- You are: head of Mexico’s national emergency operations center; final arbiter of the pact.
- Judged on: zero preventable deaths in shelters; public credibility of the alert; no scandal over aid going to the wrong place.
- You hold: authority to override the auto-triggered color, approve the needs list, set priorities, issue or deny waivers through G4.
- Constraint: a premature Orange/Red empties hotels and costs the tourism economy; a late one costs lives.
- You signed: let SIAT-CT colors trigger automatically on the official forecast (you may override); keep the one priority list.
- Pressure point: SEDENA wants control of distribution after landfall.

**G2 · Guerrero State Civil Protection**
- You are: runs evacuations and shelters on the Guerrero coast.
- Judged on: every open shelter stocked before Red; evacuee counts reported fast.
- You hold: 12 shelters; occupancy reports.
- Constraint: you can open or close shelters but can’t move goods.
- You signed: report shelter status by municipality at every color.
- Pressure point: two shelters overflow (inject 2).

**G3 · SEDENA Liaison (Army, Plan DN-III-E)**
- You are: the army’s disaster-response liaison; roads, security, collection centers.
- Judged on: order and security; no looting; visible military leadership of the response.
- You hold: road-clearing teams (clear one blocked segment per 6 game hours after landfall); convoy escorts (3).
- Constraint: by law and habit your institution expects to run distribution after a disaster.
- You signed: secure roads and drop points; military as one distributor among several.
- Pressure point: inject 4 orders all aid routed through the army.

**G4 · Federal Waivers & Consumer Protection Desk (SICT / PROFECO)**
- You are: issues trucking waivers (weight, driving hours, zone access) and enforces against price gouging.
- Judged on: no unsafe trucks; no gouging headlines.
- You hold: crew passes and waivers (pre-drafted pre-season).
- Constraint: waivers formally activate at Yellow unless the EOC Director authorizes early.
- You signed: issue waivers and crew passes to pledged carriers at Yellow.
- Pressure point: inject 1 (Green and Yellow at once?) and inject 3 (water price spike).

### NGO Table

**N1 · Cruz Roja Mexicana, Guerrero (Lead Receiver)**
- You are: the pact’s lead receiver for Mexico; holds the NGO seat in the EOC.
- Judged on: every delivery logged within 24 h; goods match the published needs list; zero volunteers in the zone above wind limits.
- You hold: CRM-CHI 400 pallet positions; CRM-ACA 150; 220 volunteers; small own stock.
- Constraint: Mexico has no locked-in pre-landfall money for you (the pact’s biggest funding gap); renting extra space or trucks needs a company or government to cover it.
- You signed: 14 receiver commitments (receive, log, deliver to the EOC list, report).
- Pressure point: unsuitable donated goods; SEDENA order.

**N2 · Red BAMX Food Bank, Acapulco (Partner Receiver)**
- Judged on: food reaches the most vulnerable colonias; no spoilage.
- Hold: BAMX-ACA 120 pallet positions (dry only), FOD 40.
- Constraint: no cold chain; inside the impact zone.
- Signed: receive and deliver food in assigned municipalities; report to the lead.

**N3 · Cáritas Acapulco (Partner Receiver)**
- Judged on: reaching neighborhoods the big actors miss; community trust.
- Hold: 6 small trucks (5 pallets each); parish network in Renacimiento and La Sabana.
- Constraint: small vehicles only; no warehouse outside the zone.
- Signed: last-mile delivery in assigned neighborhoods.

**N4 · World Central Kitchen (Specialist, on Request)**
- Judged on: hot meals within 24 h after landfall.
- Hold: 1 mobile kitchen (10,000 meals/day from H+24 if it has water and a generator).
- Constraint: deploys only on EOC request; needs WAT 10 + GEN 1 at its site.

### Private Table

**P1 · Home Depot Mexico, Guerrero District Operations (Supply Lead: Power, Tools, Materials)**
- Judged on: associates safe; stores reopen fast; inventory protected; brand trust (no stories of generators sold at a markup or sent to strangers).
- Hold: §6.6 Home Depot rows; 6 trucks.
- Constraint: no entry above ~45 mph sustained winds (sponsor call); capacity clause: a US storm can recall uncommitted stock; ships only to destinations on the approved list, and uses a named receiver wherever it has no trusted contact on site.
- Signed: pledges P6–P9, P11.
- Pressure point: inject 3 recall.

**P2 · Walmart de México (Supply Lead: Food, Hygiene)**
- Judged on: stores stocked for customers; no price-gouging accusations; reputation.
- Hold: §6.6 Walmart rows; 10 trucks.
- Constraint: Acapulco stores close at Orange; store stock committed to customers first.
- Signed: P3–P5, P13.
- Pressure point: looting inject; price spike.

**P3 · Coca-Cola FEMSA (Supply Lead: Water)**
- Judged on: protecting the Acapulco plant and staff; restarting production; visible help with water.
- Hold: KOF-ACA WAT 250 inside the zone; KOF-MEX-DC WAT 400; 12 trucks; 2 purifier trucks.
- Constraint: anything left at KOF-ACA at landfall is 50% lost (plant damage, seeded).
- Signed: P1, P2, P12, P14.
- Pressure point: price spike (inject 3); “use it or lose it” on in-zone stock.

**P4 · CENACED (Business Convener)**
- Judged on: pledges kept as a share of pledges made (your public scorecard).
- Hold: the pledge column; a seat at the EOC.
- Constraint: no power to order any company; can only ask, reassign, and publish.
- Signed: keep the pledge list; speak for companies at the EOC.

### Logistics Table (Merged Into Private if < 10 Guests)

**L1 · National Carrier (Trucking and Air)**
- Judged on: trucks and drivers returned safely; contracts honored; paid standby time.
- Hold: 30 trucks at CAR-MEX, 8 at CAR-CHI; 2 air slots MEX→ACA until the airport closes (H-12).
- Constraint: no truck into the zone after Yellow without a crew pass; insurer forbids driving above wind limits.
- Signed: P10 (10 trucks standby at Blue).

**L2 · Trucking Association Rep (CANACAR)** (optional seat for larger groups)
- Judged on: member drivers’ safety; fuel access.

### Control (Home Depot Team, 4 Seats)

- **Showrunner:** runs the clock, reads forecast and inject cards, moderates.
- **Inject Operator:** fires injects, freeze/unfreeze, act-as-role for empty seats.
- **Scorekeeper / EOC Data:** watches the list, resolves disputes, edits entries.
- **Table Moderators (1–2):** one per table, using peeling questions (“how would you react to that?”) as faculty advised.

### Group-Size Rules (From the Workshop Design)

- < 10 guests: Logistics merges into Private (P-table gets L1 actions; L2 hidden).
- 10–25 guests: all four tables; unfilled seats are auto-played by Control (“bot” follows pledges and EOC list).
- > 25 guests: show a stub “Add Honduras board” toggle (P2, out of scope for Dec 4; spec only).

---


## 8. Game Mechanics (Part 2: The War Game)

### 8.2 Shipments

- State machine: `planned → loading (1 h) → in_transit → arrived → received | rejected`; or `stranded`, `lost`, `cancelled`.
- Travel time from the road graph at dispatch time; if a segment becomes `blocked` mid-trip, truck stops at the last node before it and shows ⚠; player can reroute.
- Trucks animate along road polylines on the map; arrows colored by owner type (gov / NGO / company).
- Duplicate warning at creation: if the destination’s need for that commodity is already ≥ 100% covered by delivered + inbound, show “Already covered (2 inbound). Send anyway?”

### 8.3 Red and Landfall

- When Red is declared (auto at H-8 in the scripted flow), all `DISPATCH` into the impact zone is disabled; trucks in transit continue only if they arrive before H-6, else stop in place.
- At H0: any truck whose position or destination is inside the core zone and not arrived = **stranded**. Goods at in-zone company sites: 50% lost (seeded random per site, fixed seed so runs are reproducible). In-zone NGO warehouses: 25% lost unless Cruz Roja flagged “secured” at Orange.
- Landfall animation: 90 s, storm icon moves along track, wind circles sweep, sites flash as hit; then the pre-landfall scorecard slides in.

### 8.4 Network Outage (Inject 4 Freeze)

- Control presses **Outage 6 h**: server sets `frozen = true` for 6 game hours (≈ 2 real minutes at default rate; Control can hold longer).
- During freeze: phones show a full-screen “No signal · last sync H+02:10” banner; guest actions queue locally (shown as “queued”) and post when unfrozen, timestamped at unfreeze. Projector shows a gray overlay with “Platform frozen: network down.”
- **Standing orders still execute** during freeze (pre-agreed pledges, already-dispatched trucks). This is the point: pre-agreed actions don’t need a phone signal. Projector shows a small counter: “Pre-agreed actions executed during outage: N.”
- Optional narrative toggle (Cason’s idea, Nov 19): “Field units on offline plan” badge on NGO sites, meaning last synced plan + cached recommendations. Visual only.

### 8.5 SEDENA Routing Order

- Inject 4 fires `ROUTING_ORDER`. Until G1 rules:
  - All new `DISPATCH` and `DISPATCH_LAST_MILE` destinations are forced to SED-CC.
  - From SED-CC, goods reach shelters with +12 game h delay and NGO receipt logging stops (“deliveries not reported” counter rises).
- G1 options: **Accept** (order stands), **Negotiate** (military becomes one distributor among several: SED-CC is an extra node, nothing forced), **Reject** (order ignored; G3’s escorts withdrawn for 12 game h).
- Real anchor (team research): after Otis the military took control of aid distribution and routed donations through collection centers.


### 8.6 Scoring (Shown After Every Round; the Workshop Design’s Four Metrics)

1. **Shelter needs met before landfall** = Σ over shelters and commodities of `min(delivered_by_H0, need)` ÷ Σ `need`, using the need at H0. Show overall % and a per-commodity mini bar (WAT, FOD, HYG, NFI, GEN).
2. **Duplicate deliveries** = count of shipments that arrived at a site after that site’s need for that commodity was already ≥ 100% met.
3. **Trucks stranded in the impact zone** = count from §8.3 (plus any truck stopped by a blocked road inside the TS-force zone at H0).
4. **Pledges kept** = pledged units released by their pledged color (or earlier) ÷ total pledged units. Recall under the capacity clause counts as not kept but is labeled “recalled (capacity clause)” separately.

After-impact extras on the final scorecard (not in the four headline metrics): first delivery to each priority site (hours after landfall); deliveries reported vs. unreported; meals served.

Scores are always paired with the **Today (no pact) baseline** for the same storm (§8.7): e.g., “Shelter needs met before landfall: 74% (today: 0%).”

### 8.7 Today (No Pact) Baseline

A deterministic replay of the same storm under current practice, computed once at game start and after any forecast-changing inject:

- No standing pledges; no named receivers; companies act only for their own stores.
- Warning effectively arrives at H-21 (Otis: Acapulco got a hurricane warning about 21 hours before tropical-storm winds, per team research citing NHC).
- No goods move toward shelters before landfall; a single military collection center opens at H+24; deliveries flow from H+36 at a fixed rate.
- Output: the same four metrics plus “first delivery to a shelter.” Typical result: 0% shelter needs met before landfall.
- Label: “Today (illustrative replay of current practice, based on Otis 2023 response pattern).”

### 8.8 Bots (Unfilled Seats and Tests)

A simple policy bot per role: follows standing pledges, accepts reasonable requests, approves the AI needs draft as-is, never acts on its own initiative beyond that. Used for empty seats, for the `/pitch` reference run, and for acceptance tests (§15). A “pact-ideal” bot set (early Yellow, reroute via R-ALT, accept negotiation) produces the reference numbers for the pitch.

---
