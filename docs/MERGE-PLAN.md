# Merge Plan: Puente

Decided Dec 1 (Nick). One product, named Puente, built from two codebases: **our build** (this repo, formerly One List) and **the Puente demo** (teammate’s, in ../puente-demo). The demo supplies the role setup and role pages; our build supplies the real entities, map, engine, and server. The look follows the demo’s colors and organization. Binding for the Coder alongside DESIGN.md, REVIEW.md, and READY.md.

## The Model

- **Five roles (from the demo):** Government, Company (the demo’s “Retailer”), Retail Association, NGO, Big Screen.
- **Real entities inside each role (from our build).** A player picks a role, then one entity in it. Entities nobody picks are played by bots, as today.
- **Two kinds of dashboard, never mixed:**
  - **Role page** = the player’s own dashboard (the demo’s Home “Now” and modules), filtered to their entity.
  - **Map** = the shared full-screen map and the projector (our Explore, Scenario, and /projector). The demo’s Big Screen role *is* this.
- **Everyone can open the Map** from their role page (read-only). **Players can edit only their own entity’s data;** the server enforces it, not just the UI.
- Every role-page action is a server action on our engine, so it shows up on the Map, projector, list, log, and scores at once.

## Role → Entity Mapping

| Role | Entities (default first) | Our earlier role IDs |
| --- | --- | --- |
| Government | National EOC Director (CNPC, with Guerrero State Civil Protection); Federal Waivers & PROFECO; SEDENA Liaison | G1, G2 (folded into G1’s page), G4, G3 |
| Company | Home Depot Mexico; Walmart de México; Coca-Cola FEMSA | P1, P2, P3 |
| Retail Association | CENACED (business convener) | P4 |
| NGO, by receiver type (replaces the demo’s task-based NGO 1–3) | **Lead receiver:** Cruz Roja Mexicana · **Partner receiver:** Red BAMX, Cáritas Acapulco · **Specialist:** World Central Kitchen | N1 · N2, N3 · N4 |
| Big Screen | The projector and the Map (presenter drives from Control) | /projector |
| (Bots only) | National Carrier, Trucking Association | L1, L2 |

## What Each Role Page Shows (Build by Wed Test)

Navigation from the demo: header with alert chip and hours to landfall, role and entity name; phone tab bar (Home + 3 modules) and “More”; desktop left sidebar. Every page has a “Map” link (sidebar and scenario bar) that opens the full-screen dashboard.

| Module | Government | Company | Retail Assoc. | NGO |
| --- | --- | --- | --- | --- |
| Home (“Now”): alert hero, since you last looked, needs your action, 4 KPIs, next 12 h | Act | Act | Act | Act |
| Forecast & Alerts: our map in Scenario state, role lens on own sites | Act (override color) | View + own-site impact | View | View |
| Needs & Commitments: needs list, pledges, commitment responses, offers | Act (approve needs, allocate offers) | Act (meet / exceed / partial / cannot) | Act (see shortfalls, reassign) | Act (report shortfall, unexpected need) |
| Logistics & Delivery: shipments, move goods, receipts | View all | Act (own shipments) | View | Act (accept/reject receipt, last mile) |
| Permits & Access: waivers, crew passes, exception queue | Act (approve, deny) | Act (request) | View | Act (request) |
| Requests & Bulletins (see conflict below) | Act | Act | Act | Act |
| Key Contacts | View | View | View | View |

**NGO pages differ by receiver type** (same modules, different actions and Home queue):
- **Lead receiver:** holds the NGO seat at the EOC; receives, logs, and accepts or rejects deliveries; reports shortfalls and unexpected needs; sees its partners’ shortfalls and receipts.
- **Partner receiver:** receives and delivers in its assigned areas (food for Red BAMX, neighborhoods for Cáritas); reports to the lead receiver.
- **Specialist:** deploys only on an EOC request; shows the inputs it needs on site (water, a generator) and its output once running (meals per day).

**Not by Wednesday:** Insights, Resource Ledger, People, Security, Scorecard, After-Action, Compact. Hide them from the menu (no empty pages).

**Spanish toggle (EN / ES): in scope (Nick).** Port the demo’s language switch and string setup. Every interface string and all scenario text (injects, role cards, bulletins, ticker sentences) gets a Spanish version; names of organizations and places stay as they are. The choice is per device, so a player can use Spanish while the projector stays in English.

## Role Page Pattern (Reference: `docs/design/role-government-mockup.html`)

Every role page is built like the Government mockup, with that role’s own data:
1. Demo header (logo, alert pill, ES, notifications, role and entity) and scenario bar (storm, advisory, round, game clock, “Map” button; no “Next advisory” button).
2. Grouped sidebar showing only the modules built (hidden ones absent), with count badges.
3. Alert band: color, category, hours to landfall, the role’s job at this color, and a line saying the color changed on its own (Government also sees “hold or advance early”).
4. “Since you last looked”: changes since the role’s last visit, each linked to its module.
5. “Needs your action”: one row per item with a single main button; every item shows where it came from (another entity, the AI layer, or the platform) and any deadline and default (“Auto-adopts at H-16”).
6. One KPI row (four values in one panel, with “today” where it applies), not tiles.
7. One role-specific table (Government: shelters still short; Company: its pledges and shipments; NGO: incoming deliveries and its shelters; Retail Association: shortfalls across members).
8. “Your view of the map”: the shared map with the role lens (own items highlighted, everyone else dimmed); “Open map” opens the full-screen Map.
9. “Live from partners”: the latest records from other entities that touch this role, with verification badges.
10. “Next N hours”: the merged ladder for this role before the next color, plus what the next color sets off automatically.
Every number on a role page comes from the same server state as the projector, so the two always agree.

## Engine Additions Needed for the Role Pages

The current engine (commit 7c92834 and later) has no Request records and no per-owner draft review. The role pages and mockups need these, all on the server so every page and the projector agree:
1. **Requests:** typed asks from one entity to another (waiver or crew pass, early color, funds or space, escort, reallocation proposal, price notice), each with a deadline and a default that applies if nobody answers (“auto-adopted”). Shown in “Needs your action,” Requests & Bulletins, and the EOC board’s “Requests pending.”
2. **Draft review by owner:** each AI-drafted needs list line can be accepted or flagged (with a note) by the entity it touches; edits to an entity’s own data apply directly, others become proposals to Government; unreviewed lines auto-adopt at the deadline. One “approve all / flag” per owner is enough (cut-order item 7).
3. **Hold a color:** Government can hold the current color (in addition to advancing early); a hold shows on every page and the projector.
4. **Since you last looked:** per-entity record of the last visit, and a digest of changes since then (color changes, needs, pledges answered, permit decisions, deliveries, disputes).
5. **Role lens on the map:** the shared map accepts an entity and highlights its own sites, shipments, and open items, dimming the rest.
6. **Proposals from the Retail Association:** CENACED can propose reassigning an offer or a shortfall; Government approves or denies (a Request of type reallocation proposal).
Add Vitest tests for each (request default on timeout, owner flag, hold, permission: an entity can only change its own data).

## Joining (Players’ Own Devices)

1. Player opens the Render URL, `/join`: picks a role, then an entity (taken ones grayed out). No accounts; optional first name.
2. Lands on that entity’s role page. The server ties the browser to that entity; actions from it may only change that entity’s data.
3. Control still has “act as role” for every entity, as the fallback if Wi-Fi or a phone fails (spec non-negotiable #4).
4. Reset frees all seats.

## What Comes From Where

- **From our build (keep):** server, sockets, engine, scenario data, real entities and places, scoring, today baseline, map, projector, Control, log, design tokens, tests.
- **From the Puente demo (port as layouts and copy, not code):** role/module structure, the access matrix above, Home “Now” layout, module page patterns (purpose line, count badge, one primary action per item), its role cards and workshop prompts.
- **Leave behind:** the demo’s browser-only state and engine, and its fictional personas.
- **Look (Nick, Dec 1, revised):** the whole app uses the Puente demo’s visual system itself, not an imitation. See “Making It One App,” item 2.

## Conflicts With Settled Decisions (Flag Once)

1. **Communications:** the demo has channels and threads. Our build decided (Nov 30) “no chat; coordination through typed records.” Default: no free chat; the module shows Requests and Bulletins (typed, with deadlines) under the name “Requests & Bulletins.” Nick may change.
2. **Named companies:** the demo uses fictional personas (no branding). Our build uses real names without logos, with the illustrative badge. Per Nick: keep real names.
3. **Workshop format:** Nov 30 decision was team-run first. Per Nick: players on own devices, with Control’s act-as-role as the fallback.

## Making It One App (Review, Dec 1)

Everything below must be true for Puente to read as one product built once. Where a default is stated, build it unless Nick changes it.

1. **Identity.** Name Puente; the demo’s bridge logo; one top banner carrying our illustrative text (“Illustrative scenario · fictional storm · no organization has committed to these figures”), replacing the demo’s “Concept demo” line.
2. **One visual system, two layouts (Nick, Dec 1, final).**
   - **Map (Explore, Scenario, Big Screen/projector): our layout, unchanged.** The interactive full-screen map with floating panels (stage block, layer rail, area sheet, scores and list rail, event card, color timeline, ticker, legend). No app shell, sidebar, or framed map window here. References: `docs/design/explore-mockup.html` and `docs/design/projector-mockup.html`.
   - **Role pages: the demo’s layout.** Its header, scenario bar, grouped sidebar, phone tab bar, and Home (“Now”).
   - **Shared across both:** the demo’s colors (light gray canvas, white panels, slate text, its alert colors), its system font, Puente name and bridge logo, and small corners (8 px panels, 4 px chips and bars). Values in `docs/design/tokens.css`.
   - **Avoid the generic dashboard kit everywhere:** no grids of identical rounded tiles with oversized numbers; KPIs as rows in one panel separated by thin lines; numbers at most 48 px on the projector and 24 px on laptops and phones.
3. **One map style: the demo’s, on our real map.** Light land (#F2F1EC) and pale blue sea (#DDE5EE); gray cone widening from the storm’s current position; dark dotted track with numbered points and day/time labels; dashed tropical-storm wind circle; shaded hurricane core; expected impact in gray steps by municipality (“darker = higher,” labeled AI layer); shelters as white rings, NGO and company sites as small cyan and pink dots, trucks as dark markers; coast alert strip in the alert color. Same style on every map.
4. **One navigation.** Role pages carry a “Map” link that opens the full-screen Map; the Map’s top-left wordmark returns to the player’s role page. Control is the presenter’s page in the role-page layout. The demo’s “Next advisory” button lives only on Control.
5. **One vocabulary.** The demo’s module names (Needs & Commitments, Logistics & Delivery, Permits & Access); “alert color” for the stage; “pledge,” “shipment,” “permit” as the main nouns, with waivers and crew passes as permit types; “Company” instead of “Retailer” (Coca-Cola FEMSA is not a retailer). Each step shows both: “Advisory 9 · Round 3” (default; Nick may change).
6. **One storm and one clock.** Hurricane Delta-26 (our scenario, real Guerrero data, four injects) replaces the demo’s Hurricane Jonathan. The demo’s advisory texts become each round’s forecast update. Only the presenter advances the clock; the demo’s “Next advisory” button lives on Control, not on every role’s page.
7. **One ladder.** The demo’s alert ladder (actions per sector per color, shown as “Next 12 hours”) and our pact commitments per color become one data file that drives both the role Home checklist and the engine’s due commitments.
8. **One rule set.** Where the two builds disagree:
   - **Who changes the color.** The demo has Government “confirm the next alert color,” which advances the clock. Our settled decision: colors auto-trigger on the forecast; Government can only override (advance early, hold, step down). The Government button becomes “Advance early” and “Hold,” never a required confirmation.
   - **When permits switch on.** The demo pre-clears permits that switch on at Orange; our spec and engine switch waivers on at Yellow, and four tests depend on it. Default: Yellow (goods move into coastal warehouses at Yellow, so trucks need passes then); Nick may change.
   - **What companies share.** The demo’s Resource Ledger shows only committed quantities (full stock stays private); ours shows storm-season stock ranges to members. Default: ranges stay, members only, because the pact asks members to share ranges, not live inventory; nobody sees live stock. Nick may change.
   - **Chat.** Default: no free chat (Nov 30 decision); the demo’s Communications module becomes Requests & Bulletins. Nick may change.
9. **One data model.** The demo’s types (Need, Pledge, Shipment, Permit, Credential, Contact, Person, Place, Org) map onto our records and sites; its places and orgs are replaced by our real entities and sites.
10. **Contacts at real organizations.** The demo’s Key Contacts invent named people with phone numbers and emails. At real organizations (Home Depot, Cruz Roja, CNPC), invented named staff could read as real people. Use role titles only (“Duty officer, CNPC (fictional contact)”), no personal names, no phone numbers or emails.
11. **One state and engine: ours.** The demo’s browser-only reducer, engine, simulated responders, and local storage are dropped; its useful derived views (need coverage, action queue, KPIs, “since you last looked,” permit facts) are rebuilt on our server state. Our bots replace its responders.
12. **One AI story.** The demo’s scripted situation brief (“since you last looked,” “what changed”) and our AI-drafted impact and needs share one label (“AI layer”) and one rule: AI drafts, people approve.
13. **One language system.** The demo’s EN/ES setup for every string, including our scenario text.
14. **One test suite and one deploy.** Our Vitest and Playwright checks, plus the demo’s guardrail and language tests where they still apply. Render only; the demo’s Vercel setup is dropped.
15. **One deck.** Slide screenshots, names, and terms in the pitch match the merged app (Puente, the demo’s look, Delta-26).

## Order of Work and Checkpoints

0. REVIEW.md R40 (rename to Puente) and R41 (past storms can be turned off).
1. `/join` + server-side seat and permission model (edit own entity only) + bots for unclaimed entities, then the Engine Additions above.
2. Apply the shared colors, font, and corners from `docs/design/tokens.css` to the existing full-screen Map and restyle its map per “Making It One App,” item 3 (match the two mockups); then build the role page shell in the demo’s layout (header, tabs, sidebar, Map link).
3. Home (“Now”) per role, following the Role Page Pattern above (Government first, matching `role-government-mockup.html`).
   - **One page, configured per role.** Build Home and each module once, as shared components driven by a per-role config (entity, modules, which record types fill “Needs your action,” which actions each row offers). No per-role copies of a page.
   - **Content is pulled, not written.** Every item on a role page comes from engine records filtered to that entity; nothing is hard-coded per role.
   - **Test per role:** for every player entity in the Role → Entity Mapping, a test asserts its “Needs your action” items are exactly its own open records and that its actions are only those the plan allows its role.
4. Needs & Commitments, then Logistics & Delivery, then Permits & Access, then Requests & Bulletins, then Key Contacts.
5. Playwright: four browsers (one per role) play two rounds; every action appears on /projector and /log.
6. Spanish toggle across role pages, Explore, Control, and the projector (after step 5, so it never blocks the Wednesday test).
Checkpoint for Nick after steps 2 and 4: screenshots compared side by side with `explore-mockup.png`, `projector-mockup.png`, and `role-government-mockup.png`.

## Ready Lines Added (READY.md)

- A player can join from a phone, pick a role and entity, and act; the action shows on the projector within 2 seconds.
- A player cannot change another entity’s data (server rejects it).
- Every role page has a working Map link.
- If a player leaves, Control can act for that entity.
- Switching to ES on a role page translates every visible string; the projector stays in its own language.
