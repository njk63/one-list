<!-- One List spec · 03-map-ai-and-information-design.md · Section numbers (§) match the full spec; see CLAUDE.md for the index. -->

## 9. The AI Layer (Labeled Separately From the Pact Layer)

Every AI-produced element gets a small violet tag **“AI layer · better, faster information”**; every coordination element gets a slate tag **“Pact layer · coordination.”** Projector legend explains the split in one line each. This answers Ramirez directly. Never call simulated outputs “real AI forecasts.”

### 9.1 Impact Estimate by Municipality (AI Layer)

- Inputs: forecast track + intensity + wind radii (§5.5), population (§6.1), vulnerability index (§6.1).
- Model (deterministic, documented on `/about`): parametric wind field (simplified Holland-style radial profile from max wind and radius of max wind), wind at each municipality seat → damage ratio curve → `expected_affected = population × damage_ratio × (0.6 + 0.4 × vulnerability)`.
- Display: choropleth or bubble per municipality (`Low / Moderate / High / Severe`), with an uncertainty band from ±1 cone radius track shifts (3-member mini-ensemble: left, center, right).
- “Otis rule” callout: “Track confidence: high · Intensity confidence: low.” After inject 1, intensity confidence flips to “revised up sharply.”
- Label: “Simulated impact model for illustration. In practice: NHC/SMN forecasts + national risk atlas (CENAPRED).”

### 9.2 Needs List Draft (AI Layer → Approved by the EOC)

- At Blue and after every forecast change, the engine drafts per-shelter needs from §6.5 and posts them as **Draft** on the list with a “Approve” button for G1.
- Projector line: “AI drafts the list in seconds; the EOC decides.” Human-in-the-loop is the design, not a disclaimer.

### 9.3 Match Suggestions (AI Layer, Optional to Follow)

- For each uncovered need, suggest the nearest pledged or held stock by ETA, considering road status and waivers. Show at most 3 suggestions per role in their inbox: “Suggested: release 40 WAT from KOF-MEX-DC to CRM-CHI · arrives H-31 · covers ACA-01 + ACA-03.” One tap to accept.
- Greedy algorithm; deterministic; explain on `/about`.

### 9.4 EOC Briefing (P2, Online Only)

- Button on `/control`: generates a 5-line plain-language situation report from current state. If `ANTHROPIC_API_KEY` is set and online, call the API (model configurable); else fill a template. Never required for the game.

### 9.5 Conflicting Forecasts (Cason’s Question, Nov 19)

- A small toggle on `/projector`: “Company forecast feeds” shows two faint alternative tracks labeled “Firm A feed,” “Firm B feed.” Banner: “The pact follows one signal: the official SIAT-CT color.” This visualizes the team’s answer that the EOC issues the authoritative alert and everyone aligns to it.

### 9.6 Historical Response Learning (Narrative Only)

- On `/about` and in the pitch frame for Blue: one line noting that member response records (what was asked, sent, delivered, when) accumulate each season and can train better needs drafts. Do not simulate training.

---


## 10. Screen-by-Screen (Part 1: The Map)

### 10.0 `/` The Regional Map (Explore, Action, Review)

This is the product. Everything else reuses its map component.

- **Basemap:** MapLibre GL with a free, keyless live vector style (OpenFreeMap; dark variant to match §11). Offline fallback: a PMTiles extract of the coverage bbox to zoom 10, served locally, or the Natural Earth GeoJSON basemap if no extract exists. Switch automatically when tiles fail to load.
- **Layout:** full-screen map. Left: layer panel grouped by owner (Hazard · Government · NGOs · Companies · Pact), each layer with a toggle, an owner color, an access-tier lock icon, and its source/date. Top: search box (place, organization, site ID) and mode switch (Explore · Action · Review). Right: context panel (country annex, site detail, or area summary). Bottom (Action/Review only): color timeline and scrubber.
- **Interactions:**
  - Hover: tooltip with name, owner, one key number.
  - Click a site: detail panel: owner, type, capacity, holdings as range plus last confirmed value, access tier, source, as-of date, and links to related records (e.g., a warehouse lists the pledges that end there).
  - Click a country: zoom + country panel (§6.0).
  - Area summary: draw tool, “use forecast cone,” “use historical track,” or shift-click countries (§6.0).
  - Color-by selector for areas: population · risk/vulnerability · readiness tier · early-action money · expected impact (Action only).
  - Access-tier switch: Public · Member · EOC (hides or reveals fields and layers).
  - Shareable state in the URL (center, zoom, layers, selection) so a view can be bookmarked or screenshotted for slides.
- **Action mode on the same map:** load a scenario from a menu (Delta-26, Kilo-26). The forecast track and cone appear; the timeline shows the SIAT-CT colors; stepping forward runs the chain visibly: impact shading by area (AI layer) → draft needs pinned on shelters → pledges lighting up at their release color → trucks moving along roads → NGO last-mile arrows → delivery counters. Driven three ways: Step (presenter clicks Next), Auto-play (pitch), or Multiplayer (workshop; hands control to `/control` and `/play`).
- **Review mode:** pick a saved run; the timeline scrubber replays its events on the map; the side panel shows the four metrics at the scrubbed time.
- **Performance:** cluster point layers below zoom 7; vector-simplify polygons per zoom; target smooth panning across the full region on a 2020-era laptop.

### 10.0a Information Design: Everything Available, Nothing Overwhelming

Goal: any player understands their situation in 5 seconds, knows their next action in 15, and can reach the most granular number behind any figure in 2 clicks.

**1. Three depths, always in the same order**
- **Glance (headline strip on every screen):** current color and hours to landfall; the actor’s 3 key numbers (e.g., NGO: “Shelters you serve: 68% covered · 2 shortfalls · 1 inbound delayed”); one plain-language line: “2 items due before Orange; 95D closure delays 3 inbound trucks.” (Template-generated from state; AI-written where available, same review rules.)
- **Work (task list + map lens):** only what needs this actor now, sorted by deadline: due commitments, decisions waiting, AI lines to review, issues assigned, bulletins to acknowledge. Each item has one primary button.
- **Detail (drawer, on demand):** click any number, site, shipment, or task → a side drawer with the full breakdown: by commodity, site, shipment, and source; the record’s history and verification; linked records (the need it covers, the approval that enabled it). Every drawer has “View as table” (sortable, filterable, CSV export) for the most granular data.

**2. Show exceptions first.** Default views show what is due, late, short, disputed, stale, or unacknowledged. On-track items collapse into a count (“14 deliveries on track”) that expands on click.

**3. Role lenses.** Each actor opens to their own world: their sites, the sites they serve, inbound and outbound shipments, things addressed to them. Everything else is dimmed, not hidden. One toggle shows the full picture. The EOC lens shows everything at regional scale.

**4. Stage-aware emphasis.** The interface leads with the job of the current color, from the pact draft:

| Color | Leading Question in Every Lens |
|---|---|
| Blue | What do I need to confirm? |
| Green | What should be moving to staging? |
| Yellow | What must reach coastal warehouses and shelters? |
| Orange | What’s left to finish, and what holds outside? |
| Red | Is everyone sheltered? |
| After | What’s delivered, what’s short, what’s blocked? |

The task list shows the current color plus the next one; later colors are collapsed.

**5. One visual grammar, used everywhere (and a legend always one click away)**
- Saturated color means alert stage only.
- Owner color for actor type (government, NGOs, companies).
- Badge shape for verification level (§8.5b).
- Fill bars for “covered vs. need” on every need, site, and total.
- A range always draws as a band with its confirmed point marked.
- “Δ since last color” arrows next to key numbers, so players see change without comparing tables.

**6. Plain words, numbers with units.** “Cruz Roja Acapulco: 112 of 150 pallet spaces used,” not “CRM-ACA util 0.75.” Commodity codes appear only in tables; screens use words (water, food, hygiene kits).

**7. Interruptions are rare.** Only Bulletins interrupt (pinned banner). Everything else is a badge count on the task list. No pop-ups, sounds, or toasts beyond action confirmations.

**8. Same data, different altitude for different audiences**
- Actor screens: their slice, deep.
- EOC: everyone, summarized, with drill-down.
- Projector: narrative level only (color, map, four scores, open issues count, latest bulletin).
- Public tier: delivery record only.

**Acceptance check (add to §15 manual tests):** a first-time player in each role, with no explanation, answers within 15 seconds: “What color is it, what do you owe next, and what is at risk?” Then, within 2 clicks, finds the exact pallet count and source behind one of their headline numbers.


## 11. Visual Design

- **Mood:** emergency operations center at night: dark slate UI, calm, high contrast. Not a game aesthetic; it should look like a real tool a government could adopt.
- **Palette:**
  - Background `#0F172A`, panels `#1E293B`, text `#F1F5F9`, muted `#94A3B8`.
  - SIAT-CT colors are the only saturated colors and always appear with text labels (color-blind safe): Blue `#2563EB`, Green `#16A34A`, Yellow `#EAB308`, Orange `#EA580C`, Red `#DC2626`.
  - Actor colors (map icons, truck trails): Government `#E2E8F0` (white), NGOs `#22D3EE` (cyan), Companies `#F472B6` (pink). AI-layer tags only: `#8B5CF6` (violet); never use violet for anything else.
  - Status: open `#64748B`, slow `#F59E0B`, blocked `#EF4444`.
- **Type:** system font stack (no web fonts). Numbers tabular. Projector minimums per §2.
- **Motion:** truck movement and list-row slide-ins only; landfall animation once; no bouncing, no confetti.
- **Iconography:** simple inline SVGs: shelter (house), warehouse (box), store (storefront), hospital (cross), truck, cell tower, kitchen. No brand marks.
- **Copy voice:** short, plain, operational. “Cruz Roja received 120 pallets of water at Chilpancingo” not “Inventory event processed.”

---
