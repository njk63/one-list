<!-- One List spec · 05-scenario-delta26.md · Section numbers (§) match the full spec; see CLAUDE.md for the index. -->

## 5. The Scenario: Hurricane Delta-26 Hits Guerrero

### 5.1 Premise (From the Team’s Workshop Design)

A fictional Pacific storm, forecast as Category 1, is 70 hours from Acapulco. Each round is one SIAT-CT stage. Control opens every round with a forecast update and one inject. Modeled on Otis (2023), which went from a tropical storm to Category 5 in about a day and made landfall near Acapulco at about 0625 UTC on Oct 25, 2023, with 145 kt (165 mph) winds (NHC).

### 5.2 SIAT-CT Colors (Mexico’s Alert Scale; the Pact’s Single Signal)

| Color | Hours Before Tropical-Storm Winds | Pact Meaning (Team Draft) |
|---|---|---|
| Blue | 72+ | Get ready: confirm pledges; NGO readiness money; liaisons to EOC |
| Green | 72–24 | Move goods toward the zone, to staging sites outside it; first needs list |
| Yellow | 60–12 | Goods into NGO warehouses near the coast; waivers and crew passes issued |
| Orange | 36–6 | Finish shelter deliveries; waivers live; hold everything else outside |
| Red | Under 18 | Hold; everyone shelters; no entry above company wind limits |
| After | Hours → days → weeks | Water, food, power → debris → rebuild |

Bands overlap by design (SIAT-CT depends on intensity too). **Colors auto-trigger:** the color advances on its own when the official forecast (NHC with Mexico’s weather service) crosses the stage threshold, and pre-arranged commitments fire with it. Governments agree to this in the pre-season letter. The government’s reserved power is to **override**: advance a color early, hold it, or step it down, by bulletin. No confirmation is needed for the system to run.

### 5.3 Game Clock

- Game time is shown as **H-minus** relative to current forecast landfall (e.g., `H-58`), plus a fictional day/time (`Day 2 · 14:00`). Never show a real calendar date.
- During play, game time advances automatically at a configurable rate (default **3 game hours per real minute**). Control can pause, resume, jump, or set rate.
- Landfall time can move (inject 1 moves it 12 hours earlier). All H-minus labels recompute.

### 5.4 Round Structure (Real Time ≈ 37 Minutes)

| Block | Real Min | Game Time | Color Prompt | Inject (Team’s Design) | Trade-Off It Forces |
|---|---|---|---|---|---|
| Setup / Blue snapshot | 0–5 | H-76 (frozen) | Blue (triggered on the track forecast alone: the “Otis rule”) | none | Platform tour; pre-season pledges and receivers already loaded |
| Round 1 | 5–13 | Opens H-70 → after inject H-58 → ends H-40 | Green | **Rapid intensification:** now Category 4; landfall moved up 12 hours | Run Green and Yellow actions together, or wait for a waiver? |
| Round 2 | 13–21 | H-40 → H-20 | Yellow | **Highway 95D blocked by a landslide** (Chilpancingo–Tierra Colorada segment); **shelters in two towns report double the expected evacuees** (ACA-01 Ciudad Renacimiento, COY-01 Coyuca de Benítez) | Reroute trucks, or reassign goods already committed? |
| Round 3 | 21–29 | H-20 → H-8 | Orange | **A US Gulf storm pulls Home Depot inventory (capacity clause)**; **water prices spike in Acapulco** | Who covers the gap? Does PROFECO act? |
| Landfall | 29–31 | H-8 → H0 (Red, auto-advance, 90 s animation) | Red | none | Engine freezes movement, counts stranded trucks, reveals pre-landfall shelter score |
| Round 4 | 31–40 | H0 → H+48 | After Impact | **Cell network down for 6 hours** (platform freeze); **SEDENA orders all aid routed through the army** | Do NGOs and firms comply, work around it, or negotiate? |
| Final scores | 40–42 | — | — | — | Score reveal; today-vs-pact comparison |

Each round: 1 min Control briefing (forecast card + inject card on projector) → 6 min play → 1 min score reveal. Control can extend a round by +2 min or skip the score reveal.

Simplification to show on `/about`: real SIAT-CT Red starts under 18 hours; the game compresses Red into the final 8 hours and runs it as an automatic interstitial, so the team’s four-round design (Green, Yellow, Orange, After Impact) stays intact.

### 5.5 Forecast Track (Fictional; Otis-Like Approach From the South-Southeast)

Positions are the forecast *as of Round 1 after the inject*. Before the inject, the same track applies with landfall 12 hours later and Category 1 intensity.

| Point | Lat | Lon | Intensity (Post-Inject) | Hurricane-Force Radius | TS-Force Radius | Cone Radius (Track Uncertainty) |
|---|---|---|---|---|---|---|
| H-72 | 12.6 N | 97.3 W | TS 50 kt | — | 90 km | 190 km |
| H-48 | 13.9 N | 98.2 W | Cat 1 75 kt | 25 km | 110 km | 130 km |
| H-24 | 15.1 N | 99.1 W | Cat 3 105 kt | 30 km | 120 km | 75 km |
| H-12 | 15.8 N | 99.6 W | Cat 4 125 kt | 35 km | 130 km | 50 km |
| H0 landfall | 16.80 N | 99.92 W (just west of Acapulco Bay) | Cat 4 125 kt | 35 km | 130 km | 0 |
| H+12 | 17.6 N | 100.6 W | TS 50 kt (inland) | — | 80 km | — |

- All values illustrative. Cone radii loosely follow NHC Eastern Pacific cone sizes; label the cone “track uncertainty (illustrative).”
- **Impact zone** = union of the tropical-storm-force wind circles swept from H-6 to H+6. **Core zone** = hurricane-force swath over the same window.
- Optional Control inject “Track shifts 40 km west” moves landfall to Coyuca de Benítez (16.98 N, 100.10 W); everything recomputes.

### 5.6 Extra Inject Bank (Control Can Add Any; All From the Team’s Research)

| Inject | Effect in Engine | Lesson It Surfaces |
|---|---|---|
| Shelter ACA-05 Pie de la Cuesta floods; 400 people must move | Need moves to nearest open shelter; ACA-05 closes | Mid-alert priority changes are the EOC’s call |
| Looting reported near a Walmart store in Renacimiento | Company may refuse to move convoys there without SEDENA escort | Heather raised looting/unrest; security is a government job |
| Fuel shortage at Chilpancingo staging | Trucks dispatched from Chilpancingo +3 h delay | Pre-arranged standby contracts matter |
| Donated goods unsuitable (winter clothing) | 15 pallets arrive at Cruz Roja that count as 0 need | NGOs publish the needs list before pledges; reject + log |
| Activation lands on a weekend; banks closed | NGO cash actions disabled for 6 game h | Hurricane Julia (2022) lesson from Red Cross early action |
| Airport (ACA) closes early | Air slots cancelled from now | Melissa: UPS flew in before the airport closed |
| Track shifts 40 km west | Landfall moves to Coyuca; impact recomputed | Plans must follow the forecast, not the first guess |
| Company logs 40 pallets of water delivered to CRM-ACA; Cruz Roja logs 28 | Discrepancy issue opens (§8.5b) | Who resolves a mismatch, and does the plan wait for it? |
| Walmart’s Acapulco stock range never confirmed at Blue | Stale flag on that stock | Does anyone act on an unconfirmed number? |

---


## 6. Seed Data (Part 2: Delta-26 Detail)

### 6.1 Mexico Drill-Down: Guerrero Geography

- **Basemap and boundaries:** from the regional baseline (§6.0). Guerrero is the deepest drill-down: every site in §6.3 is a baseline record, visible in Explore mode at local zoom.
- **Municipalities in play:**

| Code | Municipality | Seat Lat, Lon (Approx.) | Population 2020 | Note |
|---|---|---|---|---|
| ACA | Acapulco de Juárez | 16.853, -99.823 | 779,566 (REAL, INEGI) | Landfall target |
| COY | Coyuca de Benítez | 17.008, -100.087 | 73,056 (REAL, INEGI) | West coast, Hwy 200 |
| CHI | Chilpancingo de los Bravo | 17.551, -99.501 | 283,354 (REAL, INEGI) | State capital; inland staging |
| SMA | San Marcos | 16.796, -99.387 | FETCH | East coast, Hwy 200 |
| BJZ | Benito Juárez (San Jerónimo) | 17.140, -100.470 | FETCH | West coast |
| TEC | Técpan de Galeana | 17.220, -100.630 | FETCH | West coast |
| JRE | Juan R. Escudero (Tierra Colorada) | 17.162, -99.528 | FETCH | On Hwy 95D, inland |
| ZIH | Zihuatanejo de Azueta | 17.641, -101.552 | FETCH | Far west; alternative entry |

- **Vulnerability index (NGO layer, ILLUSTRATIVE, 0–1):** ACA 0.62 (Renacimiento/La Sabana/Zapata districts drive it), COY 0.71, SMA 0.68, BJZ 0.66, TEC 0.64, JRE 0.58, CHI 0.40, ZIH 0.45. Tag: `Source: Cruz Roja Mexicana pre-season layer (illustrative)`.

### 6.2 Roads (Schematic Polylines; Label “Schematic Routes”)

| ID | Road | Waypoints (Lat, Lon) | Free-Flow Truck Time |
|---|---|---|---|
| R95D-N | Hwy 95D (Autopista del Sol), Mexico City → Chilpancingo | CDMX 19.43,-99.13 → Cuernavaca 18.92,-99.23 → Puente de Ixtla 18.61,-99.32 → Mezcala 17.93,-99.59 → Chilpancingo 17.55,-99.50 | 3.5 h |
| R95D-S | Hwy 95D, Chilpancingo → Acapulco | Chilpancingo → Tierra Colorada 17.16,-99.53 → Acapulco 16.86,-99.88 | 1.5 h |
| R95L-S | Federal 95 (free road), Chilpancingo → Acapulco | same corridor, parallel offset | 3.0 h (blocked with 95D in inject 2 unless Control chooses “partial”) |
| R200-W | Hwy 200 west, Acapulco → Coyuca → San Jerónimo → Técpan → Zihuatanejo | 16.86,-99.88 → 17.01,-100.09 → 17.14,-100.47 → 17.22,-100.63 → 17.64,-101.55 | 0.75 / 1.5 / 2.0 / 4.0 h cumulative |
| R200-E | Hwy 200 east, Acapulco → San Marcos | 16.86,-99.88 → 16.80,-99.39 | 1.25 h |
| R-ALT | Detour to Acapulco via Iguala → Altamirano → Zihuatanejo → Hwy 200 east | schematic | +6.0 h vs. 95D |
| R-ACA | Acapulco internal (any two Acapulco sites) | — | 0.5 h |

Engine uses a small graph (nodes = sites and junctions; edges = road segments with time and status `open | slow | blocked`). `slow` multiplies time by 1.8.

### 6.3 Sites

**Shelters (ILLUSTRATIVE facilities; neighborhoods and towns are REAL):**

| ID | Name on Map | Municipality | Capacity | Lat, Lon (Approx.) |
|---|---|---|---|---|
| ACA-01 | Shelter · Ciudad Renacimiento | ACA | 1,200 | 16.905, -99.835 |
| ACA-02 | Shelter · La Sabana | ACA | 900 | 16.910, -99.790 |
| ACA-03 | Shelter · Emiliano Zapata | ACA | 1,100 | 16.895, -99.815 |
| ACA-04 | Shelter · Llano Largo | ACA | 600 | 16.810, -99.800 |
| ACA-05 | Shelter · Pie de la Cuesta | ACA | 500 | 16.890, -99.990 |
| ACA-06 | Shelter · Centro | ACA | 800 | 16.855, -99.905 |
| COY-01 | Shelter · Coyuca de Benítez (town) | COY | 700 | 17.008, -100.087 |
| COY-02 | Shelter · Barra de Coyuca | COY | 400 | 16.950, -100.060 |
| SMA-01 | Shelter · San Marcos | SMA | 500 | 16.796, -99.387 |
| BJZ-01 | Shelter · San Jerónimo de Juárez | BJZ | 400 | 17.140, -100.470 |
| TEC-01 | Shelter · Técpan de Galeana | TEC | 500 | 17.220, -100.630 |
| JRE-01 | Shelter · Tierra Colorada | JRE | 300 | 17.162, -99.528 |

**Priority power sites (generator demand; ILLUSTRATIVE):** HOS-ACA “Acapulco general hospital” (needs 3 generators), HOS-COY “Coyuca clinic” (1), CELL-ACA “Cell sites, Acapulco cluster” (30; operator unnamed). The EOC sets the order; the pact draft says hospitals and shelters first, not the company.

**Company sites:**

| ID | Owner | Name | Lat, Lon | Real? |
|---|---|---|---|---|
| HD-ACA-1 | Home Depot Mexico | Store · Av. Cuauhtémoc, Acapulco | 16.865, -99.885 | REAL store (Av. Cuauhtémoc 1303, Hornos Insurgentes) |
| HD-ACA-2 | Home Depot Mexico | Store · Acapulco Diamante | 16.790, -99.800 | REAL store (Diamante, Las Palmas plaza) |
| HD-MEX-DC | Home Depot Mexico | Distribution center · Mexico City area | 19.60, -99.20 | ILLUSTRATIVE location |
| WM-ACA | Walmart de México | Stores · Acapulco (aggregate pin) | 16.870, -99.870 | ILLUSTRATIVE aggregate |
| WM-MEX-DC | Walmart de México | Distribution center · Mexico City area | 19.65, -99.18 | ILLUSTRATIVE location |
| KOF-ACA | Coca-Cola FEMSA | Plant · Acapulco (inside impact zone) | 16.900, -99.850 | REAL presence (plant and distribution centers hit by Otis); pin location ILLUSTRATIVE |
| KOF-MEX-DC | Coca-Cola FEMSA | Distribution center · Mexico City area | 19.55, -99.10 | ILLUSTRATIVE |
| CAR-MEX | Carrier (unnamed national carrier) | Hub · Mexico City | 19.43, -99.07 | ILLUSTRATIVE |
| CAR-CHI | Carrier | Yard · Chilpancingo | 17.540, -99.490 | ILLUSTRATIVE |

**NGO and staging sites (ILLUSTRATIVE locations):**

| ID | Owner | Name | Pallet Positions | In Impact Zone? |
|---|---|---|---|---|
| CRM-CHI | Cruz Roja Mexicana (lead receiver) | Staging warehouse · Chilpancingo | 400 | No |
| CRM-ACA | Cruz Roja Mexicana | Warehouse · Acapulco | 150 | Yes |
| BAMX-ACA | Red BAMX food bank (partner receiver) | Food bank · Acapulco | 120 (dry only) | Yes |
| CAR-ACA | Cáritas Acapulco (partner receiver) | Parish network hub · Acapulco | 40 | Yes |
| STG-JRE | Pact staging site | Staging · Tierra Colorada (outside core zone) | 300 | Edge (TS-force only) |
| SED-CC | SEDENA | Army collection center · Acapulco | 1,000 | Yes (used only after inject 4) |

### 6.4 Commodities and Planning Conversions

Planning assumptions; show them on `/about` and in tooltips. Water standard is REAL (Sphere ≥ 15 L/person/day); pallet sizes are ILLUSTRATIVE planning assumptions.

| Code | Commodity | Need per Person (72 h) | 1 Pallet = |
|---|---|---|---|
| WAT | Water | 45 L (15 L/day × 3) | 1,000 L |
| FOD | Food rations | 3 person-days | 400 person-days |
| HYG | Hygiene kits | 0.25 kit (1 per family of 4) | 100 kits |
| NFI | Mats, blankets, tarps | 1 set | 60 sets |
| GEN | Generators | per site rule | 1 unit = 0.5 pallet-equivalent |

Generator rule: 1 per shelter with capacity ≤ 600; 2 above 600; hospitals and cell sites per §6.3.
Truck = 20 pallet-equivalents. Purifier truck (Coca-Cola FEMSA) produces 15,000 L/day at a site with power.

### 6.5 Shelter Needs (Computed by Engine, Never Typed In)

`expected_occupancy = capacity × occupancy_factor(intensity, municipality_vulnerability)`

- Category 1 forecast: factor 0.40 (± vulnerability × 0.1).
- Category 3+: factor 0.90 (± vulnerability × 0.1), capped at 1.0.
- Inject 2 doubles expected occupancy at ACA-01 and COY-01; overflow above capacity spills to nearest open shelter in the same municipality.
- Needs per commodity = occupancy × per-person need, rounded up to whole pallets.
- Reference: ACA-01 at 90% → 1,080 people → WAT 49, FOD 9, HYG 3, NFI 18 pallets, GEN 2. Whole board at Cat 4 ≈ 7,100 people ≈ 520 pallets ≈ 26 truckloads. That scale is intentional: totals are coverable; timing, roads, and coordination decide the score.

### 6.6 Holdings (Storm-Season Estimates, Confirmed at Blue)

Pact data rule (team decision): every member shares locations plus typical storm-season **ranges**, refreshed each season, confirmed at Blue near the track; nobody tracks live inventory. Show the range and the Blue-confirmed point value side by side, e.g. `Generators 200–260 · confirmed 230 at Blue`.

| Holder | Site | Holdings (Range → Confirmed) |
|---|---|---|
| Home Depot Mexico | HD-ACA-1 | GEN 200–260 → 230; NFI (tarps) 30–45 → 40; chainsaws 40–80 → 60 |
| Home Depot Mexico | HD-ACA-2 | GEN 200–260 → 210; NFI 25–40 → 30 |
| Home Depot Mexico | HD-MEX-DC | GEN 500–700 → 600; NFI 150–250 → 200 |
| Walmart de México | WM-ACA | FOD 50–70 → 60; WAT 30–50 → 40; HYG 10–20 → 15 |
| Walmart de México | WM-MEX-DC | FOD 250–350 → 300; HYG 60–100 → 80 |
| Coca-Cola FEMSA | KOF-ACA | WAT 200–300 → 250 (inside zone) + 2 purifier trucks |
| Coca-Cola FEMSA | KOF-MEX-DC | WAT 300–500 → 400 |
| Cruz Roja Mexicana | CRM-CHI | HYG 20; NFI 15; volunteers 220 |
| Red BAMX | BAMX-ACA | FOD 40 |
| Cáritas Acapulco | CAR-ACA | 6 small trucks (5 pallets each); reaches Renacimiento and La Sabana |
| Carrier | CAR-MEX / CAR-CHI | 30 trucks / 8 trucks |
| Company fleets | own sites | Home Depot 6 trucks; Walmart 10; Coca-Cola FEMSA 12 |

Sponsor anchor (REAL, Nov 3 sponsor call): a Home Depot store normally holds about 10 generators but needs about 250 in a storm. That is why ranges, not live counts, are the useful planning number. Show this as a tooltip on Home Depot holdings.

### 6.7 Pre-Season Standing Pledges (Loaded at Game Start)

Each pledge: `{company, commodity, qty, from_site, release_color, receiver, to_site}`. When the color reaches `release_color` (auto-triggered or overridden early by the EOC), the engine auto-creates the shipment (truck auto-assigned from the owner’s fleet, else the carrier) unless the owner has put it on **Hold**.

| # | Company | Commodity · Qty | From | Release At | To (Receiver · Site) |
|---|---|---|---|---|---|
| P1 | Coca-Cola FEMSA | WAT 120 | KOF-MEX-DC | Green | Cruz Roja · CRM-CHI |
| P2 | Coca-Cola FEMSA | WAT 100 | KOF-ACA | Yellow | Cruz Roja · CRM-ACA |
| P3 | Walmart de México | FOD 30 | WM-MEX-DC | Green | Cruz Roja · CRM-CHI |
| P4 | Walmart de México | FOD 10 | WM-ACA | Yellow | Red BAMX · BAMX-ACA |
| P5 | Walmart de México | HYG 12 | WM-MEX-DC | Green | Cruz Roja · CRM-CHI |
| P6 | Home Depot Mexico | GEN 20 | HD-MEX-DC | Green | Cruz Roja · CRM-CHI |
| P7 | Home Depot Mexico | NFI 60 | HD-MEX-DC | Green | Cruz Roja · CRM-CHI |
| P8 | Home Depot Mexico | GEN 15 | HD-ACA-1 | Yellow | Cruz Roja · CRM-ACA |
| P9 | Home Depot Mexico | NFI 30 | HD-ACA-1 | Yellow | Cáritas · CAR-ACA |
| P10 | Carrier | 10 trucks on standby | CAR-MEX | Blue | Pact pool |
| P11 | Home Depot Mexico | chainsaws 60 | HD-ACA-1 | After | Cruz Roja · CRM-ACA |
| P12 | Coca-Cola FEMSA | 2 purifier trucks | KOF-ACA | After | EOC-assigned site |
| P13 | Walmart de México | FOD 30 | WM-MEX-DC | After | Cruz Roja · CRM-CHI |
| P14 | Coca-Cola FEMSA | WAT 80 | KOF-MEX-DC | After | Cruz Roja · CRM-CHI |

Pledged pre-landfall totals deliberately cover about 70% of the Category 4 need (before inject 2), commodity by commodity:

| Commodity | Cat 4 Need (≈ 7,100 People) | Pre-Landfall Pledges | Coverage |
|---|---|---|---|
| WAT | ≈ 320 pallets | 220 (P1 + P2) | ≈ 69% |
| FOD | ≈ 53 | 40 (P3 + P4) | ≈ 75% |
| HYG | ≈ 18 | 12 (P5) | ≈ 67% |
| NFI | ≈ 118 | 90 (P7 + P9) | ≈ 76% |
| GEN | ≈ 51 units (17 shelters + 4 hospital + 30 cell sites) | 35 (P6 + P8) | ≈ 69% |

The remaining ~30% must come from in-game decisions (extra releases, rerouting, early Yellow). That gap is what the war game is about. If §15 test 2 lands outside its range, tune these quantities, not the scoring code.

### 6.8 Pre-Season Named Receivers and Roles

- Government: CNPC national EOC (final arbiter; can override the auto-triggered color; owns the priority list) with Guerrero state civil protection and SEDENA.
- Convener: CENACED (keeps the pledge column); ANTAD reports store status (shown as a read-only “store status” layer).
- Lead receiver: Cruz Roja Mexicana (an authorized nonprofit, so company gifts stay tax-deductible).
- Partner receivers: Red BAMX food bank, Cáritas Acapulco. Specialist on request: World Central Kitchen (meals).
- Supply leads: Home Depot Mexico (power, tools, materials), Walmart de México (food, hygiene), Coca-Cola FEMSA (water). Transport: unnamed national carrier (use “National Carrier” to avoid implying any firm’s commitment).

---
