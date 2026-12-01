<!-- One List spec · 04a-coordination-and-verification.md · Section numbers (§) match the full spec; see CLAUDE.md for the index. -->

## 8. Game Mechanics (Part 1: Platform Rules)

### 8.1 Hard Rules the Server Enforces

The full action list per role is in §8.5c (action menus). These are the rules behind them:

- **Colors** auto-trigger on the official forecast; only G1 can override (advance early, hold, step down).
- **Destinations:** goods go only to sites on the approved list (a priority site directly, a staging site, or a named receiver); the sender chooses route and truck, never the destination (§8.5d).
- **Zone entry:** from Yellow, trucks entering the impact zone need a waiver or crew pass (issued by G4, or authorized early by G1). At Red, no dispatch into the zone.
- **Last mile:** NGO vehicles move goods from NGO warehouses to sites (Cruz Roja: 8 vans × 4 pallets; Cáritas: 6 small trucks × 5; ILLUSTRATIVE), 0.5–2 h per trip.
- **Roads:** G3 can clear one blocked segment per 6 game hours, only after landfall.
- **Capacity clause (inject 3):** Home Depot must cancel 40% of its undispatched pledged generators and tarps; the player chooses which.
- **Routing order (inject 4):** see §8.5.
- **Government custody:** any action that moves private goods into government custody is rejected (§8.5d).
- **Mid-alert receiver changes** take effect only after the alert.


### 8.5a Coordination Model: Structured Records, No Chat

Principle: members never message each other freely. Every interaction is a **typed record** with an owner, an addressee where relevant, a status, a deadline, and a link to the map. This mirrors how coordination already runs (ANTAD’s civil-protection channel, OCHA “who does what, where” sheets, Red Cross receipt logs) but structured so the government sees everything (the pact’s “complete transparency, full reporting”). Six record types:

| Record | Who Creates | What It Holds | States | Where It Shows |
|---|---|---|---|---|
| **Commitment** | Loaded pre-season from the pact | Actor, action, color or deadline, proof required (e.g., NGO commitment 7: log each receipt within 24 h; proof: Deliveries column) | upcoming → due → met · late · missed · waived | Actor’s task list; Commitments Matrix; map pin on the related site |
| **Status Update** | Owner of the record | A change to an existing record only: capacity confirmed/corrected, shipment released/departed/arrived, store open/closed, road status, shelter occupancy | logged (then verified per §8.5b) | Record history; ticker; map styling |
| **Need** | AI draft → EOC approves; G2 and NGOs can submit need reports | Site, commodity, quantity, priority | draft → approved → partly covered → covered · cancelled | The List (Needs column); shelter fill bars |
| **Request** | Any actor, to a named actor | Typed ask: waiver/crew pass, early-color authorization, funds or space, escort, pledge change or recall, receiver change, inputs (water, generator) | pending → approved · denied · countered · expired (with deadline timer) | Addressee’s decision queue; requester’s task list; EOC board |
| **Issue** | Any actor, or auto-raised by the engine | Type (blocked road, capacity full, shortfall, unsuitable goods, security, price gouging, discrepancy, overdue commitment, stale data), severity, location, linked records, owner | open → assigned (EOC triages) → mitigating → resolved | Flag on the map; EOC issue queue; affected actors’ task lists; projector counter |
| **Bulletin** | EOC only (and Control in the game) | Authoritative one-way notice: color change or override, priority change, routing order, waivers active, receiver change | issued → acknowledged by each addressee | Pinned banner on every screen; acknowledgment tracker (“11 of 14 members acknowledged”) |

**How expectations are communicated:** the color is the order. When the color changes (automatically on the forecast, or by EOC override), the engine issues a Bulletin and moves every commitment tied to that color to **due**, so each actor’s task list fills automatically (“Your Yellow obligations: 3 due before Orange”). Nobody has to call anyone; members work their list (acknowledging the Bulletin is informational).

**Engine-raised issues (automatic):** commitment overdue; shipment routed into a blocked or closed road; need still uncovered at Orange; duplicate inbound to a covered site; capacity not confirmed within 24 game h of Blue (stale); sender and receiver quantities disagree (discrepancy); pledge recalled under the capacity clause; request past its deadline.

**Mid-alert change rule (team’s suggested line):** priorities can change any time by Bulletin; changes to receivers or membership take effect only after the alert ends. The app enforces it: a receiver-change Request during an alert can be approved only “effective after alert.”

**Views that make coordination visible:**
- **Actor task list** (one per role; in team-run mode, Control switches between them): due commitments, requests awaiting this actor’s decision, assigned issues, bulletins to acknowledge. Sorted by deadline; overdue items turn red. This becomes the guest phone screen later.
- **EOC Operations Board:** four columns: Needs uncovered · Requests pending · Issues open · Commitments late. The EOC player works from it; the projector can show it full-screen.
- **Commitments Matrix:** actors (rows) × colors (columns); each cell shows that actor’s commitments for that color with status chips (met / due / late / missed). The pact’s “who does what, when” table, live.
- **The List:** Needs · Pledges · Deliveries, as already specified, now with status and verification badges.
- **Public Delivery Record:** what arrived where and when, companies credited (pact rule: credit in the record, not logos at sites).

### 8.5b Verification and Logging

**Provenance on every record:** who (role and organization), when (real time and game time), how (manual entry · automatic from a standing pledge · engine-derived · AI-drafted), basis (e.g., “warehouse count,” “last season’s plan,” “forecast advisory”), and verification level. Popups and record histories always show it.

**Verification levels (one badge vocabulary across the app and the map):**

| Level | Meaning | Map Styling |
|---|---|---|
| Estimated | Pre-season self-reported range | Dashed outline |
| Confirmed | Owner re-confirmed at Blue or after a change | Solid outline |
| Corroborated | A second party independently matches it (two-party handoff, or state civil protection confirms a shelter count) | Solid + check |
| AI draft | Produced by the AI layer, not yet approved by the EOC | Violet dashed |
| Disputed | Two parties disagree; an Issue is open | Red ring |
| Stale | Not updated within its expected window | Amber, faded |

**Two-party handoffs are the core check.** Every transfer of goods needs the sender’s log (released, departed, quantity) and the receiver’s log (received quantity, condition, accepted or rejected with reason). Quantities reconcile automatically: a match marks the delivery Corroborated; a mismatch opens a Discrepancy issue assigned to the convener (company side) and the lead receiver (NGO side). This follows the NGO receiver standard (log every receipt within 24 h; reject and log unsuitable goods).

**Proof for commitments:** each commitment names its proof (from the team’s 14-commitment table: signed letter, capacity sheet, drill report, receipt log, daily delivery report). In the demo, proof is a structured field (record ID, count, or a placeholder “photo attached” flag); a commitment can’t be marked met without it.

**AI outputs are never facts until approved:** impact estimates and needs drafts stay “AI draft” until the EOC approves; the approval stamp (who, when) is logged.

**The ledger (`/log`):** the append-only event log rendered as a filterable table: time, actor, action, record, before → after, verification level. History is never edited; a correction is a new entry that supersedes the old one and links to it. P1: hash-chain each event to the previous one (SHA-256 of previous hash + event) and show “log intact ✓,” so the record is tamper-evident. Describe it plainly; don’t call it blockchain.

**After the alert:** a reconciliation screen per actor: commitments met on time, pledges kept, discrepancies raised and resolved, bulletins acknowledged. Pact rule: the season-end review feeds yearly renewal of members, and the government keeps the right to change or end membership. This is the “enforcement” without penalties.

**Privacy:** counts only. No names, ID numbers, or household lists in any record (pact rule).

