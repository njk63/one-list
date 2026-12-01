# One List Design System

The look and layout rules for every screen. Values live in `docs/design/tokens.css`; this file says how to use them. References: `docs/design/explore-mockup.html` (no scenario running) and `docs/design/projector-mockup.html` (scenario running), each with a `.png` picture. Edit this file directly; the Coder treats it as binding.

## One Platform, Two States

One List is a standing platform first and a simulation second. The same map has two states:

- **Explore (default, no scenario).** The pre-season baseline: every actor’s layers across the region, country and site detail, cross-border area summaries, past storms. No stage block, no timeline, no rounds, no scores. This is what anyone sees when they open the app.
- **Scenario (added on top).** “Run a scenario” loads a storm onto the same map and adds only what the storm needs: forecast cone and track, coast alert strip, AI impact shading, the stage block, the stage timeline, inject cards, scores, and the ticker. Leaving the scenario removes them and returns to Explore with the baseline unchanged.

Rule: nothing scenario-specific (stage colors, H-minus, rounds, injects, scores) appears in Explore. Explore’s layers stay available during a scenario through the same rail.

## Direction

**A weather broadcast for a coordination problem.** Windy.com’s layout (the map fills the screen, controls float on it, layers switch from a rail, a timeline runs along the bottom), the National Hurricane Center’s storm graphics (cone, track points with times, alert strips along the coast), and a broadcast’s confidence (one big stage block, lower-third cards, a crawl). Calm graphite everywhere so the storm and the alert color carry the screen.

What we keep from each reference:
- **NHC:** cone with a solid edge, track points labeled with time and category, alerts drawn as colored strips along the coast, a plain-language note about what the cone means.
- **Windy:** neutral gray map with saturated data on top, floating pill controls, a layer rail on the right with small swatches, a bottom timeline with a play button and a playhead bubble, a color-scale legend at bottom right.
- **Weather Channel:** the storm reads as the hero; affected areas are obvious from across the room.

What we leave behind: NHC’s dated Arial and heavy boxes, Windy’s ads and dense icon strips, the Weather Channel’s red-on-red.

## Principles

1. **The map is the broadcast.** It always fills the screen. Panels float on glass over it; nothing boxes it in.
2. **Color means stage.** SIAT-CT colors are the only saturated colors in the interface chrome (stage block, timeline, coast strip, inject edge). Everything else is graphite, white, and small actor dots.
3. **Storm graphics are white.** Cone, track, and wind field are white at different opacities, so they never compete with the stage color.
4. **Violet means AI.** The impact shading and every “AI layer” tag use violet, and nothing else does.
5. **One hero per screen.** On the projector it’s the stage block; on Explore it’s the map; on Control it’s the next action. Everything around it stays quiet.
6. **Exceptions first.** Show what’s late, short, disputed, or due. Things on track collapse into a count.
7. **Plain words, whole numbers.** “Cruz Roja logged 28 of 40 pallets of water,” not IDs or codes. Time is always whole hours (H-19) plus the fictional clock (Day 3, 15:00).

## Type

- **Archivo** (400–800) for all text, including the hero stage name and hours to landfall (60 px, bold, tight tracking). **Archivo Narrow** (500–700) for mid-size numbers (scores, KPIs, H-minus, timeline labels), with tabular figures. Narrow looks squeezed above ~64 px, so never use it for the hero.
- Sentence case everywhere. No all-caps labels, no tracked-out eyebrow text above sections, no monospace.
- Projector: body 22–26 px, score numbers 58 px, stage name and hours 60 px (spec: body ≥ 24, numbers ≥ 48; `--proj-scale` handles this).
- Laptop screens: body 15–17 px, numbers 28–44 px.

## Color

See `tokens.css`. In short: map land `--ground`, sea `--sea`; panels `--glass` with blur; text `--ink` and `--haze`; stages `--stage-*`; AI `--ai` and `--impact-1..4`; actors `--gov` (white), `--ngo` (cyan), `--company` (pink), used only for small dots and truck trails. Never place SIAT orange and Home Depot orange (#F96302) together; Home Depot orange stays in the slide deck only.

## Shape and Surfaces

- Pills (fully round) for controls, toggles, chips, and badges.
- 14 px corners for floating panels. Square ends for the timeline segments, ticker, and coast strip.
- One shadow (`--shadow-float`) for anything floating over the map. No borders as decoration; hairlines only separate rows inside a panel.
- No identical card grids. Group related numbers inside one panel separated by hairlines.

## Map Styling

- Basemap: OpenFreeMap restyled to graphite (land `--ground`, water `--sea`, borders `--border`, labels light gray with no POIs or road names). The offline fallback uses the same colors.
- Cone: white 13–14% fill, 1.6 px white edge. Past track: dotted white. Forecast track: solid white with numbered points (category, or TS) and labels “Day 3, 22:00”; landfall point labeled “Landfall, Day 4, 10:00.”
- Current position: white ring with a soft glow. Tropical-storm field: white 9%. Hurricane core: white 24%.
- Coast alert strip: 7 px line along the affected coast in the current stage color, with a soft glow underneath.
- AI impact: each municipality (real admin-2 boundaries) shaded in one of four violet steps, like county alerts on a broadcast, with a thin light-violet outline. Light enough that dots, labels, and the coast strip stay visible (`--impact-1..4`). Legend: “AI layer: expected impact, by municipality,” four steps Low to Severe.
- Sites: small dots by actor color with a dark outline; shelters white. Trucks: actor-colored dots with a white ring, moving along roads. Issues: amber “!” flags.

## Layer Catalog (Explore and Scenario)

The rail on the right holds every layer, grouped by owner. Each group opens to sub-layers with their own toggles and counts; Member and EOC layers show a lock until the tier switch allows them. Only one area shading is on at a time (“Shade areas by”), so the map never stacks two fills.

| Group | Sub-layers | How it draws |
|---|---|---|
| Hazard | Past storms (Otis 2023, Melissa 2025, Julia 2022, Eta and Iota 2020); in a scenario: cone, track, wind field, coast alert, AI impact | White lines and fills; selected storm gets a 150 km corridor band |
| Government | EOCs, foreign-aid desks, hospitals, airports, ports, major roads, shelters and capacity (Member) | White dots; roads as faint white lines; shelters with a fill ring for capacity or coverage |
| NGOs | Lead and partner receivers, Red Cross offices, regional hubs (CLRAH, IFRC Santo Domingo, CDEMA), warehouses with pallet space (Member), early-action plans | Cyan dots; warehouses with a capacity ring |
| Companies | Stores by brand (Home Depot Mexico; Walmart banners), distribution centers, plants, storm-season stock ranges (Member), supply routes to the coast (Member) | Pink dots; routes as pink lines from distribution centers to coastal staging |
| Pact | Readiness tier, regional body (CDEMA, CEPREDENAC), named receivers, pledges filed (Member) | Area shading or outlines |
| Shade areas by | None, population, vulnerability, pact readiness, early-action money; in a scenario also expected impact | Cool blue steps (`--area-0..3`) for baseline measures; violet only for AI impact |

Role lenses (acting as a role in Control, or a role view later): the role’s own sites, shipments, and tasks are emphasized, and every other actor’s data stays on the map, dimmed, never hidden. One toggle restores the full picture. Every member sees other members’ Member-tier data (for example, Home Depot sees Walmart’s stock ranges); that shared picture is the point of One List.

In a scenario, needs and deliveries draw on the same sites: shelter rings fill as goods arrive, trucks move along routes, issues show as amber flags.

The projector shows a curated subset (storm, impact, coast alert, shelters, receivers, trucks). The full catalog is for Explore on a laptop.

## Screens

### Projector (`/projector`, 1920×1080; see `projector-mockup.png`)
Job: during a scenario, the room understands the situation in 5 seconds.
```
┌──────────────────────────────────────────────────────────────────────┐
│ [ORANGE stage block | 19 h to landfall, Cat 4]        One List · badge│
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
- Selecting a country, site, or area opens a glass sheet (420 px) from the right, over the rail.
- “Shade areas by” is a panel at the bottom left with its own legend steps.
- Bottom center: past storms as pills (selecting one draws its corridor and opens the cross-border summary sheet on the left). Bottom right: “Run a scenario, Hurricane Delta-26, Guerrero. Start.”
- Mode switch reads Explore, Scenario, Review. In Scenario the bottom bar becomes the stage timeline (same component as the projector) and the stage block appears top left.

### Control (`/control`, laptop)
Job: the operator always knows what to press next.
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
- Default system font, monospace data labels, all-caps eyebrow labels, emoji.
- Rounded bordered boxes around everything; identical card grids; gradient buttons; colored glows except the coast strip and storm position.
- A narrow centered column on wide screens (Control today).
- IDs or codes on screen (P11, S251, WAT) outside /log tables.
- Decimals in time. Arrows appended to button text.
- Any logo.

## Build Order for the Restyle
1. Tokens and fonts: copy `docs/design/tokens.css` and `docs/design/fonts/` into the web app; replace existing colors and fonts with the variables.
2. Shared pieces: stage block, timeline, glass panel, pill, badge, legend, ticker.
3. Map restyle (basemap colors, storm graphics, coast strip, violet municipality impact) in the shared map component, so Explore, Scenario, and the projector all change at once.
4. Explore layout to match its mockup (rail with sub-layers, sheet, bottom bar), with the Explore/Scenario split above.
5. Projector to match its mockup.
6. Control layout (three columns, run of show, role tabs).
7. Screenshot every screen with Playwright and compare against this file and the mockup.
