# Puente Design System

> Current as of Dec 1 (final look). Read with docs/MERGE-PLAN.md, which is binding for the merge; the two agree.

The look and layout rules for every screen. Values live in `docs/design/tokens.css`; this file says how to use them. References: `docs/design/explore-mockup.html` (no scenario running) and `docs/design/projector-mockup.html` (scenario running), each with a `.png` picture. Edit this file directly; the Coder treats it as binding.

## One Platform, Two States

Puente is a standing platform first and a simulation second. The same map has two states:

- **Explore (default, no scenario).** The pre-season baseline: every actor’s layers across the region, country and site detail, cross-border area summaries, past storms. No stage block, no timeline, no rounds, no scores. This is what anyone sees when they open the app.
- **Scenario (added on top).** “Run a scenario” loads a storm onto the same map and adds only what the storm needs: forecast cone and track, coast alert strip, AI impact shading, the stage block, the stage timeline, inject cards, scores, and the ticker. Leaving the scenario removes them and returns to Explore with the baseline unchanged.

Rule: nothing scenario-specific (stage colors, H-minus, rounds, injects, scores) appears in Explore. Explore’s layers stay available during a scenario through the same rail.

## Look (Final, Dec 1)

**The Map keeps its full-screen interactive layout; colors, font, corners, and map style come from the Puente demo.** Role pages use the demo’s layout (see docs/MERGE-PLAN.md). References: `docs/design/explore-mockup.html`, `projector-mockup.html`, `role-government-mockup.html`.

What we keep from the original references: Windy’s layout (map fills the screen, controls float on it, layers switch from a rail, a timeline runs along the bottom) and the NHC’s storm semantics (cone, track points with times, alert strips along the coast).

## Principles

1. **The map is the dashboard.** On Explore, Scenario, and the projector it fills the screen. Panels float over it; nothing frames it in a window.
2. **Color means alert stage.** The alert colors are the only saturated colors in the chrome (stage block, timeline, coast strip, event-card edge). Everything else is light gray, white, slate text, and small actor dots.
3. **Storm graphics are gray and dark** (the demo’s map style), so they never compete with the alert color.
4. **AI is labeled, not colored.** Expected-impact shading is gray steps (“darker = higher”) labeled “AI layer”; small “AI layer” tags in text may use violet (`--ai`).
5. **One hero per screen.** Projector: the stage block. Explore: the map. Role pages: the alert band and “Needs your action.” Control: Next round.
6. **Exceptions first.** Show what’s late, short, disputed, or due. Things on track collapse into a count.
7. **Plain words, whole numbers.** “Cruz Roja logged 28 of 40 pallets of water,” not IDs or codes. Time is whole hours (H-19) plus the fictional clock (Day 3, 15:00).

## Type

- The demo’s system font stack for everything (`--font-ui` in tokens.css). Bold for headings and numbers, tabular figures for numbers.
- Sentence case. Small uppercase eyebrows only where the demo uses them (the forecast band, sidebar group labels, event card label); no other all-caps.
- Projector: body 20–26 px, score numbers 48 px, stage name and hours 60 px. Laptop and phone: body 14–16 px, numbers up to 24 px (alert band name up to 30 px).

## Color

See `tokens.css`: canvas `--canvas`, panels `--surface`/`--glass` (white), text `--ink` and `--haze`, borders `--glass-edge`, alert colors `--stage-*` (the demo’s), map `--ground` (#F2F1EC) and `--sea` (#DDE5EE), actors `--ngo` (cyan) and `--company` (pink) for small marks only, shelters white with a dark ring. Never place alert orange and Home Depot orange (#F96302) together; Home Depot orange stays in the slide deck only.

## Contrast

- All text meets WCAG AA (4.5:1) against what it sits on; large numbers at least 3:1. Text drawn on the map is dark (`--map-text`) with a white halo.
- Secondary text uses `--haze`, never reduced opacity.
- Floating panels are 94% white so map detail never fights the text.

## Shape and Surfaces

- 8 px corners on panels; 4 px on chips, badges, bars, and timeline segments; fully round only for the header alert pill, segmented controls, and the play button.
- One soft shadow for anything floating over the map; thin borders (#E5E7EB) on panels; hairlines separate rows inside a panel.
- No grids of identical tiles with oversized numbers. KPIs are rows or one row of values inside one panel.

## Map Styling

- Basemap: OpenFreeMap “positron” restyled to the demo’s palette (land `--ground`, water `--sea`, borders `--border`, labels gray with a white halo, no POIs or road names). The offline fallback uses the same colors.
- Cone: gray fill (`--cone-fill`), no edge, drawn only from the storm’s current position forward and widening with lead time. Past track: gray dotted. Forecast track: dark dotted with numbered dark points (category, or TS) and labels “Day 3, 22:00”; landfall labeled “Landfall, Day 4, 10:00.”
- Current position: dark dot with a white ring. Tropical-storm winds: dashed dark circle. Hurricane core: gray fill.
- Coast alert strip: 6–7 px line along the affected coast in the current alert color, no glow.
- AI impact: each municipality (real admin-2 boundaries) in one of four gray steps with a thin gray outline. Legend: “AI layer: expected impact, by municipality (darker = higher).”
- Sites: shelters white with a dark ring; NGO sites cyan; company sites pink; staging and warehouses may use dark squares and stores gray diamonds where the demo does. Trucks: dark markers moving along roads. Issues: amber “!” flags.

## Layer Catalog (Explore and Scenario)

The rail on the right holds every layer, grouped by owner. Each group opens to sub-layers with their own toggles and counts; Member and EOC layers show a lock until the tier switch allows them. Only one area shading is on at a time (“Shade areas by”), so the map never stacks two fills.

| Group | Sub-layers | How it draws |
|---|---|---|
| Hazard | Past storms (Otis 2023, Melissa 2025, Julia 2022, Eta and Iota 2020); in a scenario: cone, track, wind field, coast alert, AI impact | White lines and fills; selected storm gets a 150 km corridor band |
| Government | EOCs, foreign-aid desks, hospitals, airports, ports, major roads, shelters and capacity (Member) | White dots; roads as faint white lines; shelters with a fill ring for capacity or coverage |
| NGOs | Lead and partner receivers, Red Cross offices, regional hubs (CLRAH, IFRC Santo Domingo, CDEMA), warehouses with pallet space (Member), early-action plans | Cyan dots; warehouses with a capacity ring |
| Companies | Stores by brand (Home Depot Mexico; Walmart banners), distribution centers, plants, storm-season stock ranges (Member), supply routes to the coast (Member) | Pink dots; routes as pink lines from distribution centers to coastal staging |
| Pact | Readiness tier, regional body (CDEMA, CEPREDENAC), named receivers, pledges filed (Member) | Area shading or outlines |
| Shade areas by | None, population, vulnerability, pact readiness, early-action money; in a scenario also expected impact | Cool blue steps (`--area-0..3`) for baseline measures; gray steps for AI impact |

Role lenses (acting as a role in Control, or a role view later): the role’s own sites, shipments, and tasks are emphasized, and every other actor’s data stays on the map, dimmed, never hidden. One toggle restores the full picture. Every member sees other members’ Member-tier data (for example, Home Depot sees Walmart’s stock ranges); that shared picture is the point of Puente.

In a scenario, needs and deliveries draw on the same sites: shelter rings fill as goods arrive, trucks move along routes, issues show as amber flags.

The projector shows a curated subset (storm, impact, coast alert, shelters, receivers, trucks). The full catalog is for Explore on a laptop.

## Screens

### Projector (`/projector`, 1920×1080; see `projector-mockup.png`)
Job: during a scenario, the room understands the situation in 5 seconds.
```
┌──────────────────────────────────────────────────────────────────────┐
│ [ORANGE stage block | 19 h to landfall, Cat 4]        Puente · badge│
│                                                     ┌──────────────┐ │
│                full-bleed map: cone, track,         │ 4 scores vs  │ │
│                wind field, coast strip, impact      │ today        │ │
│                                                     ├──────────────┤ │
│ ┌ inject lower third (stage-color edge) ┐           │ The list (1–2)│ │
│ │ title · effect · the question in bold │           ├──────────────┤ │
│ └───────────────────────────────────────┘           │ legend       │ │
│ ▶  Blue | Green | Yellow | ORANGE | Red | After   ▼ H-19 bubble     │
│ ticker crawl in plain sentences                                      │
└──────────────────────────────────────────────────────────────────────┘
```
- The stage block shows the stage name, the stage’s job in one sentence (from spec §5.2), hours to landfall, category, and round.
- The inject card appears only while an inject is live; between injects, that space is empty map.
- Debrief and poll modes replace the right rail, not the map.

### Explore (`/`, laptop; see `explore-mockup.png`)
Job: explore any actor’s data across the region, with no scenario running.
```
┌──────────────────────────────────────────────────────────────────────┐
│ (Search…)  (Explore | Action | Review)                (Public|Member|EOC)│
│                                                              Hazard ◐│
│                 full-bleed regional map                  Government ◐│
│                                                              NGOs ◐  │
│                                                         Companies ◐  │
│                                                              Pact ◐  │
│ (Historical storms: Otis 2023 · Melissa 2025 · Julia 2022 …)  legend │
└──────────────────────────────────────────────────────────────────────┘
```
- Layer rail on the right like Windy: pill per owner with a round swatch; click to toggle; long-press or chevron for sub-layers. Replaces the checkbox list.
- Selecting a country, site, or area opens a white sheet (420 px) from the right, over the rail.
- “Shade areas by” is a panel at the bottom left with its own legend steps.
- Bottom center: past storms as pills (selecting one draws its corridor and opens the cross-border summary sheet on the left). Bottom right: “Run a scenario, Hurricane Delta-26, Guerrero. Start.”
- Mode switch reads Explore, Scenario, Review. In Scenario the bottom bar becomes the stage timeline (same component as the projector) and the stage block appears top left.

### Control (`/control`, laptop)
Job: the operator always knows what to press next. It sits inside the role-page shell (the demo’s header and scenario bar, “Next advisory” lives here) with the three-column body below.
```
┌──────────────────────────────────────────────────────────────────────┐
│ [ORANGE] H-19 · Round 3 of 4      [ Next round ▶ ]  Pause  Rate  PIN │
├───────────────┬──────────────────────────────────┬───────────────────┤
│ Run of show   │ Act as role                      │ EOC board         │
│ 1 Green  ✓    │ Gov  NGOs  Companies  Logistics  │ Needs uncovered   │
│ 2 Yellow ✓    │ [G1][G2][G3][G4] …               │ Requests pending  │
│ 3 Orange ●    │ Glance: stage, 3 numbers, 1 line │ Issues open       │
│   inject 3    │ Pinned actions (2–3, big)        │ Commitments late  │
│ 4 After       │ Due now / decisions / issues     │                   │
│ Extra injects ▸│ Menus: Respond Update Report Log│ Scores vs today   │
│ Freeze ▸      │                                  │                   │
└───────────────┴──────────────────────────────────┴───────────────────┘
```
- Three columns at ≥ 1280 px. Rounds are a real sequence, so numbering them is correct here.
- “Next round” is the one primary button on the screen.
- Role tabs grouped by table replace the dropdown.

## Do Not
- Monospace data labels, emoji, all-caps text beyond the demo’s few eyebrows (forecast band, sidebar groups, event label).
- Grids of identical rounded tiles with oversized numbers; gradient buttons; glows.
- A narrow centered column on wide screens; a framed map window on the Map.
- IDs or codes on screen (P11, S251, WAT, ACA-01) outside /log tables.
- Decimals in time. Arrows appended to button text.
- Any sponsor or company logo (Puente’s own bridge logo is fine).

## Build Order

Superseded by docs/MERGE-PLAN.md, “Order of Work and Checkpoints.”
