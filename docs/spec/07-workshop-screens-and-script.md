<!-- One List spec · 07-workshop-screens-and-script.md · Section numbers (§) match the full spec; see CLAUDE.md for the index. -->

## 10. Screen-by-Screen (Part 2: Workshop and Pitch Screens)

### 10.1 `/projector` (1920×1080)

Layout (fixed, no scrolling):

- **Top bar (96 px):** left: “ONE LIST · Readiness Pact Platform (prototype)”; center: giant color chip with text (“GREEN · 72–24 h”) + `H-58` + fictional clock; right: round indicator (1–4) and real-time countdown for the round.
- **Map (left 1,280 px):** basemap, municipalities (impact shading), roads (status-colored: open gray, slow amber dashed, blocked red ✕), sites (icons by type, fill bar = stock vs. capacity or need coverage), trucks animating, storm track + cone + wind circles. Layer toggles in a corner legend: Government · NGOs · Companies · Forecast · AI impact.
- **Right rail (640 px):**
  - **Inject card** (when active): title, one-line effect, the trade-off question in bold.
  - **The List** (live, last 8 entries): `Need / Pledge / Delivery` rows with owner, item, qty, site, `Source · time` stamp; new rows slide in.
  - **Score strip:** 4 metrics as big numbers with the today-baseline under each in gray.
- **Bottom ticker (48 px):** feed of events in plain language (“Cruz Roja received 120 WAT at Chilpancingo · H-44”).
- **Debrief mode:** replaces the right rail with the three discussion questions and auto-picked evidence:
  - “What limitations were the most prohibitive?” → top 3 blockers by lost coverage (blocked road, late waiver, recall, SEDENA order).
  - “Which early decisions had the greatest impact?” → top 3 events by coverage contributed (e.g., “Early Yellow authorization at H-56 moved 180 pallets forward”).
  - “Did the framework survive the injects?” → per-inject before/after deltas.
- **Poll mode:** live bar chart of guest votes (§10.3).

### 10.2 `/control`

- **Clock panel:** Start/Pause, rate slider (1–6 game h per min), jump to H-value, “Next round” (opens next color prompt + inject card), extend +2 min.
- **Inject panel:** the 4 scripted injects (one per round, big buttons, each shows exact engine effect), the extra bank (§5.6), and a “Custom inject” form (title, text, optional effect: block road / change occupancy / change forecast / remove stock).
- **Freeze panel:** Outage 6 h · Unfreeze · Freeze single entry (right-click any list entry → freeze/unfreeze; the workshop design says Control can freeze entries to simulate the outage).
- **Act-as-role:** dropdown of all roles; opens that role’s `/play` UI in a side pane.
- **State editor:** table view of sites, holdings, shipments, roads; inline edit; every edit logs an event “Control edit.”
- **Seats:** who has claimed which role; kick/reassign; toggle bot for empty seats.
- **Score override + notes:** add a note to the after-action report.
- **Reset / Export:** reset to pre-game; export events (`.jsonl`), after-action report (PNG/PDF), and scores (`.csv`).

### 10.3 `/play` (Phone)

- **Join:** scan QR → enter room code (pre-filled) → pick role from available list (taken roles grayed) → name (optional).
- **Tabs:** `Card` · `Act` · `Inbox` · `Map`.
  - **Card:** the role card (§7) in large type.
  - **Act:** only this role’s actions as big buttons; each opens a 1-screen form (site picker, commodity picker, qty stepper, route picker with ETA preview and warnings). Confirmation toast.
  - **Inbox:** requests from others, AI suggestions (§9.3), Control messages; accept/decline in one tap.
  - **Map:** simplified map centered on the role’s sites; pinch-zoom.
- Header shows current color, H-minus, and a red “Frozen” banner during outage.
- **Poll (55–60 min):** Control pushes the poll; guests see 3–5 candidate questions (prefilled by Control, plus ones tables submitted) and tap one.

### 10.4 `/cards` (Print)

- One card per role per page; 4 per letter sheet option; includes QR to `/play?room=XXXX&role=G1`. Black on white, color chip for table.

### 10.5 `/pitch` (Storyboard for the Weather-Person View)

Six frames, auto-advancing (≈ 6–8 s each) or arrow-key controlled. Map dominant; at most one headline and three numbers per frame. Numbers come from the **pact-ideal reference run** (§8.8) and the baseline (§8.7), computed at build time and stored in `data/reference-run.json`.

| # | Frame | Headline (≤ 10 Words) | Numbers |
|---|---|---|---|
| 1 | Today: Otis replay | “Warning came. Help came after the storm.” | ~21 h warning · 0% shelters stocked before landfall · 1 collection point |
| 2 | Blue | “Days out, AI shows where it will hit.” | Landfall in 76 h · 8 municipalities at risk · AI layer tag |
| 3 | Green | “The color is the order.” | Standing pledges fired at Green (count from data; 5 in the seed) · pallets moving · fired automatically when the color changed |
| 4 | Yellow → Orange | “Goods reach NGO warehouses near the coast.” | Pallets staged · shelters covered · waivers live |
| 5 | Landfall | “Shelters stocked before the storm.” | X% vs. 0% today · stranded trucks · pledges kept |
| 6 | After | “One list. Every delivery on the record.” | First delivery H+Y vs. H+36 today · deliveries reported 100% |

- `T` toggles a split-screen: left “Today,” right “With the pact,” same clock.
- Visual style must match the team’s deck (Home Depot investor-deck orange and gray per the Nov 19 decision): frame background `#3A3A3A`, accent `#F96302` used only for headlines, never for map data (SIAT orange must stay unambiguous).

### 10.6 `/report` (After-Action Report)

- One page: run timestamp; final four metrics vs. baseline; per-round scores; timeline of the 10 most consequential events; inject responses (what each table did); unresolved question that won the vote; design principle drafted. Export PNG and PDF. Footer: illustrative-scenario badge.

---


## 16. Facilitation Script (Control Lines, ≈ 30 Seconds Each)

**Setup (0–5):** “You’re inside Mexico’s national emergency operations center. Hurricane Delta-26 is about 76 hours out. The color is Blue: triggered on the track forecast alone, because AI forecasts are good at where a storm goes and weaker at how fast it strengthens. Everything you see was agreed before the season: who gives what, who receives it, at which color. Your card says what you hold and what you’re judged on. Play your interests, not the common good.”

**Round 1 · Green (inject 1):** “New forecast. Delta-26 has exploded to Category 4, and landfall is now 12 hours sooner. Green is moving goods to staging outside the zone. Yellow, which moves goods into coastal warehouses and switches on waivers, will trigger by itself when the forecast crosses its threshold. EOC: do you push Yellow early, or let the forecast trigger it?”

**Round 2 · Yellow (inject 2):** “A landslide has closed Highway 95D between Chilpancingo and Tierra Colorada. Shelters in Ciudad Renacimiento and Coyuca report double the expected evacuees. Reroute the trucks, or reassign goods you already committed?”

**Round 3 · Orange (inject 3):** “A storm in the US Gulf just pulled Home Depot inventory under the capacity clause. And water prices in Acapulco are spiking. Who covers the gap? Does PROFECO act?”

**Landfall:** “Red. Everyone shelters. No truck moves above the wind limit. Let’s see where everything is when Delta-26 comes ashore.”

**Round 4 · After Impact (inject 4):** “The cell network is down for six hours. And SEDENA has ordered all aid routed through the army. NGOs and companies: comply, work around it, or negotiate?”

**Debrief opener (either outcome):** “Whether the pact held or broke, the screen now shows exactly where and why. That’s the point of running it.”

---
