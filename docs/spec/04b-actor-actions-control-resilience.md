<!-- One List spec · 04b-actor-actions-control-resilience.md · Section numbers (§) match the full spec; see CLAUDE.md for the index. -->

## 8. Game Mechanics (Part 1b: Platform Rules, Continued)

### 8.5c What Each Actor Can Report and Change (Supersedes §8.1 Where They Differ)

**Ownership rule:** you edit your own data directly; you propose changes to anyone else’s; the EOC decides priorities and allocations. Every edit is logged with provenance (§8.5b).

**NGOs (lead receiver, partners, specialists)**
- **Update their data:** warehouse space, backup power, truck access; vehicles and volunteers available; stock on hand by commodity (count or range).
- **Report needs:**
  - **Shortfall:** a planned need that won’t be met (site, commodity, gap, by when). Creates a Need flagged “shortfall” and an Issue.
  - **Unexpected need:** something outside the plan (e.g., infant formula, medicines, pet food, more people than the plan assumed). Free-text item plus quantity, priority suggestion, and site; lands in the EOC queue for approval into the needs list.
- **Log the flow of goods:** received (quantity, condition, accepted or rejected with reason), distributed (site, quantity, people served as a count), stock remaining. Each distribution is the receiver half of a two-party handoff.
- **Report field conditions:** shelter conditions, access problems, safety concerns, as Issues pinned to the map.

**Private sector (supply leads, carrier, convener)**
- **Respond to each commitment at its color:** Will meet · Will exceed (+ quantity) · Partial (quantity + reason) · Cannot (reason). “Partial” or “Cannot” automatically opens a shortfall Issue routed to the convener and the EOC. “Exceed” creates an Offer.
- **Report capacity:**
  - **Over capacity:** extra stock or trucks available → posted as an **Offer** on the list (commodity, quantity, location, ready by when) that the EOC can allocate.
  - **Under capacity:** stock pulled (e.g., capacity clause), store closed, fleet short → auto-shortfall against affected pledges.
- **Report transport and supply chain issues as they arise:** typed Issue linked to a shipment: road blocked, delay (new ETA), fuel, driver hours, vehicle breakdown, customs or border hold, security incident, warehouse closed. The shipment’s ETA updates on the map and downstream needs recalculate their expected coverage.

**Government (EOC, state civil protection, SEDENA, waivers desk)**
- **Approvals with follow-through:** every approval (waiver, crew pass, early color, escort, needs list, offer accepted) gets a tracker that links it to the actions that followed: “Waiver granted to Walmart at H-40 → shipment released H-38 → departed H-37 → received by Cruz Roja H-30 ✓.” Approvals with no follow-up action after a set time are flagged “approved, not acted on.”
- **Reallocate:** move priority between sites, redirect pledged or offered goods to a different site, shift a specialist (e.g., World Central Kitchen) to another location, reassign a shortfall to another supplier’s Offer, change which layers or information a tier can see. Each reallocation issues a Bulletin to affected actors, creates acknowledgment items, and shows before → after on the map. Limit from the team’s mid-alert rule: goods and priorities can be reallocated any time; changing *which organization* is a named receiver takes effect after the alert.
- **Track every actor:** per-actor status on the EOC board: commitments met or late, responses (meet / partial / cannot), open issues, unacknowledged bulletins.

**AI drafts, owners review (all actors)**
- At each color, the AI layer produces a **draft packet**:
  - The needs list by site
  - A responsibility and match plan (which pledge or offer covers which need, by when)
  - A short outlook (what changed, what’s at risk, what’s due next)
- Every line in the packet is tagged with the owner(s) it touches. Each owner sees only their lines in their task list and can:
  - **Accept**
  - **Edit**, with a reason (applies directly if it’s their own data; otherwise becomes a proposal to the EOC)
  - **Flag**, with feedback (“this shelter already has a kitchen,” “our Acapulco store is closed”)
- The packet shows its review state: “Needs list v3: EOC approved · 2 NGO edits pending · 1 company flag.” Lines nobody has reviewed stay labeled AI draft. The EOC approves the final version; feedback and edits are logged so the next draft improves (narrative only; no model training in the demo).

**New record types implied above:** Offer, Commitment Response, Reallocation, Draft Packet (with per-line review state). Add them to §12.3 types and the List (an Offers column beside Pledges).

**Action menus (realistic, but organized):** each role has the actions it really needs, typically 8–12, grouped under four headings so the menu stays scannable. The screen pins the 2–3 actions that matter most at the current color as big buttons; everything else sits one menu deep. Pinned actions change with the color (e.g., NGOs at Blue: “Confirm capacity”; at Yellow: “Log receipt,” “Report shortfall”; After: “Log distribution,” “Report unexpected need”).

| Heading | NGO Actions | Company / Carrier Actions | Government Actions |
|---|---|---|---|
| **Respond** (waiting on me; the only heading with deadlines and a badge count) | Review my AI needs lines · Accept or reject an allocation to my warehouse · Answer a request · Acknowledge a bulletin | Respond to a commitment (meet / exceed / partial / cannot) · Review my AI match lines · Answer a request (e.g., reallocation beyond pledge) · Acknowledge a bulletin | Approve or deny a request (waiver, crew pass, escort, funds) · Approve the needs list and match plan · Rule on a proposal from the regional body |
| **Update** (my own data) | Warehouse space, power, access · Stock on hand · Vehicles and volunteers · Shelter conditions (if I run one) | Stock range at a site · Store or plant open or closed · Fleet and drivers available · Shipment ETA | Shelter open or closed and occupancy · Road status · Priority order · Access tiers |
| **Report** (something new) | Shortfall · Unexpected need · Field issue (access, safety, unsuitable goods) · Funding status or request | Over capacity (offer) · Under capacity · Transport or supply issue (road, delay, fuel, driver hours, breakdown, customs, security) | Reallocation (priority, goods, offer, specialist) · Bulletin · Issue |
| **Log** (goods moved, actions done) | Receipt (accepted / rejected with reason) · Distribution (site, quantity, people served as a count) · Proof for a commitment | Shipment released · Departed · Delivered (sender side) · Proof for a commitment | Action taken on an approval · Security or road action completed |

Rule of thumb for the build: a player at any color should see at most 3 pinned buttons and one badge count; nothing else competes for attention until they open a menu.

**Funding: covered, short, or asking (no amounts required):** consistent with the team’s funding decision (no pooled fund; every receiver keeps its own funders; the pact maps which funders fit which receivers and when they trigger).
- **Funding status per receiver, per phase:** readiness (before landfall), first 72 hours, response. Each is declared as Covered · Partly covered · Gap, with the source *type* (own early-action plan, Red Cross emergency fund, Start Fund, UN agency partner, private donors) but no amounts. Amounts are optional and visible only to the receiver, the EOC, and funders the receiver names.
- **Funder map (stretch goal, build only if time allows):** which funding sources can pay which kinds of receivers and at which color they release, with no balances.
- **Release events:** when a receiver’s pre-arranged money triggers (e.g., at Blue), it logs “readiness funds released: yes / no.” No figure needed.
- **Funding shortfall or request:** Report → Funding. The receiver states the phase, what the gap blocks (e.g., renting a coastal warehouse, fuel for 8 vans), and an optional amount, and routes it to chosen recipients: its lead receiver (for partners), named funders, the regional body, or the EOC. It shows as an Issue to those recipients only.
- **Visibility:** public and members see only the status chip (Covered / Partly / Gap) per receiver, if the receiver allows it; the regional view counts receivers with gaps by country, never amounts.

### 8.5e Degrade, Don’t Block: The System Runs Without Perfect Logging

Principle: no missing action by any actor can stop the system. Silence lowers confidence; it never stops the flow.

| If This Doesn’t Happen | The System Does This | Shows As |
|---|---|---|
| Owner doesn’t confirm data at Blue | Uses the last known pre-season estimate | Stale (amber) |
| Company doesn’t respond to a commitment | The standing pledge fires as signed (“will meet” is the default) | “No response: pledge fired as signed” |
| Receiver doesn’t log a receipt | Shipment counts as delivered after its arrival time plus a grace period | Delivered, unverified |
| NGO doesn’t log distributions | Shelter coverage estimated from goods delivered to the serving warehouse | Estimated coverage |
| Government doesn’t act on a request | The pre-agreed default applies (§8.5d) | Auto-adopted |
| No one reviews an AI draft line | The line becomes operative at its deadline | AI draft, auto-adopted |
| A small partner doesn’t log at all | Its data is treated as nonessential: its sites keep their last estimate and drop out of verified totals, without counting against anyone; coverage still shows through the sender’s logs for goods sent to it | “Partner data not reported” |
| An actor doesn’t acknowledge a bulletin | Nothing; acknowledgment is informational only, because commitments are pre-arranged | “Not acknowledged” (gray) |

Unverified, stale, and auto-adopted items surface to the EOC and the responsible owner as **exceptions to look at**, never as blockers. The four scores use verified data where it exists and estimates otherwise, and say which (“68% covered · 52% verified”).

### 8.5d Balance of Control: Who Decides What

Principle: the government **leads and convenes**; it does not take over anyone else’s resources. Each actor keeps control of what it owns and brings, so every member is comfortable joining. Governments rarely give up control of disaster response, so the model never asks them to; capacity gaps are handled by pre-agreed defaults and invited support, not by handing control to someone else.

| Actor | Decides | Cannot |
|---|---|---|
| Government (EOC) | The signal (color); priorities: which sites get what, in what order; permissions (waivers, crew passes, zone access, customs); security and road access; membership and access tiers | Take ownership of, stockpile, or reroute private goods into government custody (e.g., forcing pledged goods into military collection centers); order a company to give beyond its pledge; change a named receiver mid-alert |
| Companies | What they release and how much (meet / exceed / partial / cannot); how and when goods move (routes, fleets, safety and wind limits); whether to accept a request beyond their pledge | Choose who receives (the list decides the destination); skip logging |
| NGOs | Verifying needs on the ground; accepting or rejecting goods at handoff; last-mile distribution to people; independent delivery reports | Redirect goods off the approved list |

**NGOs as intermediaries where needed, not by default:**
- When coordination works, a company can deliver straight to a priority site on the approved list (the government decides where; the company decides how). The receiving site logs it.
- An NGO receiver is used when something requires it: a trust gap (the sponsor said Home Depot won’t send generators to unknown contacts), a legal channel (in Mexico, company donations are tax-deductible only when given to an authorized nonprofit, and duty-free emergency imports go only to government agencies or international organizations, per the team’s research), last-mile distribution to households, or a place where the government restricts access (Exception lane).
- The app shows which applies on each delivery: “Direct to priority site” or “Via receiver: [reason].”

**Running without constant government action:**
- The signed pre-season plan is itself the approval: pledges fire at their color, waivers pre-drafted for Yellow switch on at Yellow, and deliveries follow the approved needs list.
- **Approval deadlines with defaults:** if the government doesn’t act by a request’s deadline, the pre-agreed default applies, labeled “auto-adopted (no response by H-xx).”
- **Auto-triggered colors:** the color follows the official forecast thresholds automatically (accepted in the pre-season letter; Red Cross early-action plans already release money this way). The government overrides when it wants to, rather than confirming every step.
- **Regional support by default (team decision, Nov 30):** every member government is supported by its regional disaster body from the start, not only when it asks. The government keeps final control and every reserved power.
  - **CDEMA** (Caribbean Disaster Emergency Management Agency; CARICOM’s disaster agency): Bahamas, Jamaica, Haiti, Belize, and the independent Lesser Antilles states.
  - **CEPREDENAC** (the Central American Integration System’s disaster coordination center, covering Central America and the Dominican Republic): Guatemala, Belize, El Salvador, Honduras, Nicaragua, Costa Rica, Panama, Dominican Republic.
  - Belize belongs to both. **Mexico** (a regional observer to the Central American system, not a member) and **Cuba** have no default regional body; for cross-border storms their EOC can invite one.
  - **What regional support does in the platform:** sees every member country’s layers at once (the cross-border view); co-drafts needs and match plans with the AI for affected countries; proposes cross-border reallocations (e.g., stock from the CLRAH hub in Panama or CDEMA’s sub-regional warehouses); raises and tracks regional issues; staffs a seat in national EOCs when asked. It **cannot** override colors, set national priorities, change receivers or membership, or issue security or routing orders: every proposal goes to the national EOC for approval, with the same deadline-and-default rules.
  - **New role:** `R1 · Regional Support` (CDEMA or CEPREDENAC, by scenario). Not needed for Delta-26 (Mexico has no default regional body); present in Kilo-26. Show regional membership as a toggleable layer (shaded country outlines per body).
- **Invited support beyond the default:** a government can also invite its national Red Cross or UN agencies to staff the EOC or run logistics under the EOC’s direction.
- **Only true exception:** if no government body is functioning, a pre-agreed provisional coordinator (regional body plus lead receiver) runs the list until the government resumes. Shown on the map as “provisional coordination.”

**Guardrails (both directions):**
- Reserved powers enforced in code: only the government overrides the color, sets priorities, changes receivers or membership, issues security and routing orders, and sets access tiers.
- Companies can decline any reallocation that exceeds their pledge or breaks their safety limits; the decline is logged, not hidden.
- No private channels: every record is visible to the EOC tier; every government action is visible to members.
- Two-party logging, the tamper-evident log, and post-alert reconciliation apply to everyone, including the government.

**Workshop link:** inject 4 (SEDENA orders all aid through the army) is now a direct test of this balance. Accepting it means the government takes custody of private resources, which the pact rules out; “Negotiate” (military as one distributor among several) is the pact-consistent outcome. Debrief should name that.
