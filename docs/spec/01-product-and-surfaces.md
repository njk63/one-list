<!-- One List spec · 01-product-and-surfaces.md · Section numbers (§) match the full spec; see CLAUDE.md for the index. -->

## 1. What This Is (Read First)

- **The project:** a regional hurricane “readiness pact.” One official forecast signal (Mexico’s SIAT-CT color scale) fires pre-agreed actions by government, companies, and NGOs *before* landfall instead of after. Pitch case: Mexico (Guerrero coast, Otis-type storm).
- **The product (most important):** the pact’s shared platform, nicknamed **One List** (the pact’s own design line is “one signal, one list, four roles”). At its heart is **one live map of the whole region** (Mexico, Central America, the Caribbean) with each actor’s data layered on it: government (infrastructure, shelters, population, EOCs), NGOs (receivers, warehouses, capacity, vulnerability), companies (stores, distribution centers, routes, storm-season stock), and hazard (forecasts, historical tracks). It must be usable and explorable on its own, at regional scale and across borders, with no scenario running. Hurricanes hit several countries at once, so the regional view is the default, not a summary page; zooming or clicking into a country reveals deeper data on the same map.
- **Then, in action:** load a storm and the same map shows how that data mobilizes a coordinated response: forecast × layers → expected impact → needs list → matched pledges and stock → shipments → NGO last-mile deliveries, color by color.
- **Three modes, one map, one persistent state:**
  1. **Explore (default landing page):** the pre-season baseline. Layers on/off, click anything, summarize any area across borders. Persists across restarts; editable by members via `/admin`.
  2. **Action:** run a scenario on top of the baseline without changing it. Three ways to drive it: auto-play (pitch), step-by-step (one presenter), or multiplayer (workshop war game).
  3. **Review:** reopen any past run and scrub its timeline.
- **What it is used for at the conference:**
  1. **Workshop engine:** the 60-minute breakout runs Action mode in multiplayer. Guests on phones play relief actors through a 4-round war game (“Hurricane Delta-26 hits Guerrero”); the team runs Control from a laptop; the projector shows the map and live scores.
  2. **Pitch visual:** auto-play Action mode as a clean “weather-person” view of one storm moving through the colors, with the before/after (today vs. with the pact). Used live or as exported frames/video in the 10-minute pitch.
  3. **Deck screenshots:** export clean 1920×1080 PNG frames per stage for slides, including regional Explore views.
- **Why it matters for grading (faculty, Nov 23):**
  - Lovegrove: show the *conclusions* of the models, the way a TV meteorologist stands in front of a map, not the insides of the models. The pitch is the weather person; the workshop is where the detail lives.
  - Ramirez: make clear *what AI solves* (better, faster information) versus *what the framework solves* (coordination; filling resource and capability gaps). The demo labels these two layers separately on screen.
  - Both: clarify the **from-to** (how response differs under the pact vs. now). The demo has a “Today (no pact)” replay of the same storm for direct comparison.
  - Faculty pushed for visual impact over dense slides; in response, Cason told faculty the team is building a coordination-platform demo that aggregates the stakeholders’ data and communication.
- **Workshop design constraints (faculty, Nov 30):**
  - Role cards must make incentives **explicit** (“you are judged on X”), not left to inference; give players a script of bullet points, not an open prompt.
  - If the pact fails in the room, that is still a teachable moment; the debrief must work whether the pact holds or breaks.
  - Over-engineering kills spontaneity: structured but free-flowing; know which elements to drop if time runs short.

---

## 2. Non-Negotiables

1. **Live map online, working map offline.** Online, the basemap is a live vector map (§10.0). Offline, the app falls back to a bundled regional basemap (PMTiles extract or simplified GeoJSON) with all data layers intact. No runtime dependency on external APIs, CDNs, or web fonts for anything except the live basemap tiles and the optional LLM briefing, both of which fail over silently.
2. **Projector-legible.** Readable from the back of a classroom: projector view body text ≥ 24 px, numbers ≥ 48 px, nothing essential below 18 px.
3. **Phone-first guest UI.** Any modern phone browser; join by QR code + 4-letter room code; no accounts, no passwords, no app install. The 2–3 actions a role uses most at the current color are one tap from the home screen; every other action is reachable within two menus.
4. **Facilitator fallback.** Every guest action can also be done from Control (“act as role”), so the game runs even if guest phones or Wi-Fi fail.
5. **Honest data.** Real institutions and places; fictional storm; illustrative quantities. Every number shown carries a source tag (`Source · time`) and, where estimated, a range. A persistent badge reads **“Illustrative scenario · fictional storm · no organization has committed to these figures.”**
6. **No logos.** Text names only. Faculty told teams not to show sponsor logos without approval and to position sponsors as mentors.
7. **Event-sourced state.** Every change is an immutable, timestamped event. This powers undo, replay, export, and the pact’s own argument that “the list is the enforcement.”
8. **Resettable in < 5 seconds.** Control can reset to the pre-game state and re-run.
9. **Ready by Thu Dec 3, 8 pm** for a full dry run; frozen after that except bug fixes.
10. **Persistent baseline.** The Explore baseline lives in a database, survives restarts, and is never modified by running a scenario. Scenarios read a copy; runs are saved for Review.
11. **Regional first, deep on demand.** Every layer renders at regional scale (clustered or aggregated) and across borders; detail appears as you zoom or select a country. No layer exists only on a disconnected card or table.

---

## 3. Where It’s Used and When

| Moment | Surface | What It Must Do |
|---|---|---|
| Deck build (Dec 1–3) | `/pitch` + `npm run export:frames` | 6 clean stage frames + one 30–45 s video for slides (animation is mandatory per faculty) |
| Pitch (10 min, Dec 4) | `/pitch` on the presenter laptop, or exported video | One map, one storm, colors advancing, 3 numbers, today vs. pact |
| Workshop 0–5 min | `/projector` + guests on `/play` | QR join, role cards, 2-minute platform tour |
| Workshop 5–42 min | `/projector`, `/control`, `/play` | 4-round war game with injects and live scoring |
| Workshop 42–55 min | `/projector` debrief screen | Data highlights for the 3 discussion questions |
| Workshop 55–60 min | `/projector` + `/play` poll | Draft one design principle + one unresolved question; guests vote |
| After (Dec 4–11) | `/report` | After-action report PNG/PDF for the board report and end-of-course reflection |

Conference logistics to design around (Nov 30 class): arrive 8:30 am; pitch decks preloaded on the faculty machine (no time to load mid-session); 15-minute pitch slots (10 min + 5 min Q&A). If the pitch can’t run a live app, the exported video is the deliverable.

---

## 4. Users and Surfaces

| Route | User | Device | Purpose |
|---|---|---|---|
| `/` (Explore) | Anyone | Laptop or tablet | **The main app.** Regional layered map of the pre-season baseline; layers, search, click-for-detail, country drill-down, cross-border area summary (§10.0) |
| `/?scenario=delta26` (Action) | Presenter | Laptop | Same map with a scenario loaded; step through colors manually or auto-play (§10.0) |
| `/review/:runId` | Anyone | Laptop | Same map replaying a saved run; timeline scrubber |
| `/admin` | Team (PIN) | Laptop | Edit the baseline layers as a member would each season: add/move sites, update ranges, confirm at Blue; versioned |
| `/actor/:roleId` | Team (team-run) · guests (later) | Laptop / phone | Actor task list: due commitments, decisions to make, assigned issues, bulletins to acknowledge (§8.5a) |
| `/eoc` | EOC player · projector | Laptop | EOC Operations Board and Commitments Matrix (§8.5a) |
| `/log` | Anyone (tier-filtered) | Laptop | Ledger of every event with verification levels (§8.5b) |
| `/projector` | Room | Laptop → projector, 1920×1080 | Workshop view of Action mode: map, stage banner, countdown, inject cards, live feed, score strip, debrief, poll results |
| `/control` | Home Depot team (“Control”) | Laptop (second screen) | Clock, rounds, injects, freeze, act-as-role, edit anything, reset, export |
| `/play` | Guests | Phones | Pick role, read role card, take actions, see own inbox and holdings |
| `/pitch` | Presenter | Laptop | Auto-play storyboard (§10.5); arrow keys to step; `T` toggles today vs. pact |
| `/cards` | Team | Printer | Printable role cards (one per page, A6 or half-letter) with QR join code |
| `/report` | Team | Laptop | After-action report for the last run |
| `/about` | Anyone | Any | What is real, what is illustrative, sources (§19) |

Control is protected by a PIN set in `.env` (`CONTROL_PIN`). Everything else is open within the room code.

---
