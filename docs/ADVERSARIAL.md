# Adversarial Review — Puente / One List

**Date:** 2026-12-02 · **Scope:** read-only (no code changed). **Build at:** `main` @ `19be129`.
**Method:** code audit of the server, engine, and role surfaces; deterministic engine harnesses
(Vitest, since deleted); live Socket.IO probes against `npm start`; a 375 px Playwright pass; and
the existing test + verify suites. Findings carry severity, exact repro, and `file:line`. No design
or style findings (design is frozen) except one functional-overflow note explicitly flagged as minor.

Severity scale: **breaks the workshop** · **wrong result** · **minor**.

## Test + check runs

| Suite | Result |
|---|---|
| `vitest run` (73 tests) | ✅ all pass |
| `verify-join` | ✅ pass (seat claim + disconnect-frees-seat) |
| `verify-storms`, `verify-map`, `verify-lang`, `verify-action`, `verify-control`, `verify-roles` | ✅ pass |
| `verify-map` offline case (all non-localhost aborted) | ✅ clusters/sites/tracks render, `styleLoaded` true — **offline basemap + layers intact** |
| `verify-m4` against default-PIN server | ❌ **FAIL** — see F5 (test hardcodes PIN `1234`; passes only against a `CONTROL_PIN=1234` server, where it reports 83% / 0 stranded / 4 injects) |
| reference run (headless + live `scores.csv`) | ✅ **83% before landfall · 0 stranded · 100% pledges · today 0%** — invariant holds |

## Findings

| # | Severity | What |
|---|---|---|
| F1 | breaks the workshop (conditional) | A reconnecting player can be locked out of their own seat for up to ~45 s; the entity is driven by neither bot nor player in that window |
| F2 | breaks the workshop (conditional) | A server restart / redeploy / crash wipes the live game to Blue with no seats; no resume from the run log |
| F3 | wrong result | A delivery receipt can be logged twice — overwrites the first record in place and raises a duplicate Discrepancy |
| F4 | wrong result | An EOC "step down" is recorded on the ledger/ticker but the signal never changes |
| F5 | minor | `verify-m4` hardcodes PIN `1234`, so the M4 acceptance check silently tests stale state and fails against the documented default server |
| F6 | minor | The persistent illustrative badge is missing on `/log`, `/control`, `/admin` |
| F7 | minor | Role pages scroll sideways at 375 px (scenario bar overflows ~110 px); phones are optional M5 |

---

### F1 · Reconnecting player locked out of their own seat — *breaks the workshop (conditional)*

**Mechanism (verified from code + a live probe).** A seat is freed only when the holding socket's
`disconnect` fires (`game-room.ts:67-74`, `index.ts:102`). On a transient network drop (conference
Wi-Fi blip), the TCP connection dies without a close frame, so Socket.IO detects it only after the
ping timeout. The server is created with **default** timeouts and **no** `connectionStateRecovery`
(`index.ts:84`), i.e. up to `pingInterval (25 s) + pingTimeout (20 s) ≈ 45 s`. Meanwhile the client
auto-reconnects with a **new** socket id and re-emits `join` for its saved seat
(`gameStore.ts:56-61`). The server rejects that re-claim because the dead socket still holds the seat
(`game-room.ts:57-58`). During the window `claimedSeats` still contains the entity, so bots stay
inert for it (`game-room.ts:62`, bots gated on `claimedSeats`) — the entity is driven by **nobody**.
The client re-joins only on the `connect` event and does **not** retry after a rejection
(`gameStore.ts:56-61`), so even once the ghost seat clears, recovery typically needs a page reload.

**Repro.**
1. `npm start` (PIN `0000`). Open `/join`, take Government → National EOC Director on device A.
2. Simulate a network drop that is *not* a clean close (kill Wi-Fi / pull the cable, or `kill -STOP`
   the tab's network) so no close frame is sent; restore it a few seconds later. The client
   reconnects with a new socket id and re-joins.
3. For ≤ ~45 s the re-join is rejected ("that seat is taken") and every `playerAct` from the new
   socket returns "join a seat first" while the UI still shows the player as seated.

**Deterministic proxy (live, confirmed).** While socket A holds `G1`, a second socket re-claiming
`G1` is rejected — this is the exact code path a reconnect hits:
```
[1a A claims G1]                         {"ok":true,"entity":"G1"}
[2 reconnect re-claim of own seat]       {"ok":false,"reason":"that seat is taken"}
```

**Impact.** A player who drops at a decision point can't act (and no bot covers them) for up to ~45 s,
and may stay stuck until they reload. Verified-mechanism; the exact timeout is the Socket.IO default
(inferred from the un-overridden config at `index.ts:84`).

**Where:** `server/src/game-room.ts:57-58,67-74`, `server/src/index.ts:84,102`, `web/src/game/gameStore.ts:56-61`.

---

### F2 · Server restart wipes the live game — *breaks the workshop (conditional)*

**Verified from code.** `GameRoom`'s constructor calls `reset()` → `initGame()` (fresh Blue state,
new `runId`, `seats.clear()`), and nothing ever reads a prior `runs/*.jsonl` back into live state —
the jsonl exists only so Review can replay it (`game-room.ts:35-51`; a grep for any
`readFileSync(runs…)/resume/replay/restore` in `server/src` finds none). So a crash, a Render
redeploy, or any process restart mid-session drops the in-progress game back to Blue with all 11
seats empty; Control must re-advance from scratch and everyone must re-join.

**Mitigations already present.** The 5-minute `/api/health` keep-alive (`gameStore.ts:67`) stops the
free Render instance from idle-sleeping, which covers the most likely cause. It does **not** cover a
redeploy or a crash. This is inherent to the in-memory design; flagging because item 4 asks about it
and a dry run on Render is in scope.

**Repro.** Start a game, advance to Round 3, then restart the server (`Ctrl-C` + `npm start`, or push
to trigger a Render redeploy). `GET /api/game` returns `frame.color: "BLUE"`, `seats: []`.

**Where:** `server/src/game-room.ts:35-51`.

---

### F3 · A receipt can be logged twice — *wrong result*

**Confirmed with an engine harness.** `doLogReceipt` guards only that the shipment is `arrived`
(`engine.ts:606`); it does **not** check whether `receivedQty` is already set, and it never changes
the shipment's status. So a second `LOG_RECEIPT` on the same shipment is accepted, **overwrites** the
first `receivedQty`/verdict in place, emits a second `RECEIPT`, and raises a **duplicate** Discrepancy
(`engine.ts:602-616`). This breaks two platform rules: the two-party handoff is "the core check," and
"corrections supersede, never edit" — here a prior record is edited.

```
[B]  second log ok: true | receivedQty now: 28 → 10 | discrepancies: 1 → 2 | RECEIPT entries: 1 → 2
[B2] re-log a matching 40 → receivedQty 40 (looks Corroborated) while an open Discrepancy remains → contradiction
```
Confirmed again over the live server path (a seated `N1` re-logging a seeded arrival):
```
[4 second receipt accepted] {"shipmentId":"S12","ok":true,"discrepancies":"1→2"}
```

**Repro (live).** Control → "extra discrepancy" seeds an arrived 40-pallet delivery that N1 logged as
28. Seat as Cruz Roja (N1) and log the same shipment again as 10 → a second Discrepancy opens and the
receipt is overwritten.

**Mitigation.** Home's action list hides the receipt row once `receivedQty` is set
(`web/src/role/data.ts:93`), so a single player can't easily double-log from the UI; the realistic
triggers are Control's act-as-role console plus a seated player, or a double network submit.

**Where:** `shared/src/game/engine.ts:602-616` (guard at `:606`).

---

### F4 · EOC "step down" is logged but never applied — *wrong result*

**Confirmed with an engine harness and a live probe.** `OVERRIDE_COLOR` emits the record and returns
`ok` unconditionally (`engine.ts:486-489`), but `setColor` early-returns whenever the target rank is
below the current color (`engine.ts:267`, "never step backwards"). So an override to a *lower* stage
does nothing to the signal, yet the ledger/ticker reports "EOC set the signal to <lower>"
(`web/src/format.ts:169`). This both contradicts the platform rule that the government may "step
down" and writes a false statement to the record (a truthfulness problem — every logged change should
be real). It is reachable from Control's role console, which renders override buttons for **every**
color including lower ones (`web/src/routes/RoleConsole.tsx:183`).

```
[C] step-down ok: true | logged: OVERRIDE_COLOR {"color":"GREEN"} | actual signal: ORANGE
```
Live confirmation (ledger vs. snapshot after an Orange→Green override):
```
[5 step-down: ledger says] {"color":"GREEN"}   # GET /api/game → frame.color = ORANGE
```

**Repro (live).** `/control`, act as G1: Override → Orange, then Override → Green. The log/ticker shows
"EOC set the signal to Green"; `GET /api/game` still reports `ORANGE`.

**Where:** `shared/src/game/engine.ts:267,486-489`; `web/src/format.ts:169`; `web/src/routes/RoleConsole.tsx:183`.

---

### F5 · `verify-m4` can't validate the M4 surfaces as documented — *minor (test infra)*

`verify-m4.mjs` hardcodes PIN `1234` (`:10,:12`) and ignores `CONTROL_PIN`, unlike every other verify
script (which default to `0000`, per R48). Run against the default server, all its Control actions are
rejected (bad PIN); it then measures leftover state from the previous script and prints `M4 SURFACES
FAIL`. Against a `CONTROL_PIN=1234` server it passes cleanly (color AFTER, 4 injects, 83% before
landfall, discrepancy 40/28 present, 8 open issues). Net effect: the M4 acceptance gate isn't actually
exercising anything when run the documented way.

**Repro.** `CONTROL_PIN=0000 npm start` then `node scripts/verify-m4.mjs` → FAIL. Re-run with a
`CONTROL_PIN=1234` server → PASS.

**Where:** `scripts/verify-m4.mjs:10,12`.

---

### F6 · Illustrative badge missing on `/log`, `/control`, `/admin` — *minor (truthfulness)*

Non-negotiable 5 calls the badge persistent. It is present on the audience surfaces — projector, the
Map/Explore, every role page, join, cards, about (`Projector.tsx:51`, `Explore.tsx:45`,
`RoleShell.tsx:51`, `Join.tsx:33`, `Cards.tsx:27`, `About.tsx:12`) — but absent on `/log`,
`/control`, and `/admin` (grep count 0 in each). `/log` is the one that may be shown to the room (the
public ledger); `/control` and `/admin` are operator-only, so lower concern.

**Where:** `web/src/routes/Log.tsx`, `web/src/routes/Control.tsx`, `web/src/routes/Admin.tsx`.

---

### F7 · Role pages scroll sideways at 375 px — *minor (functional overflow; phones are optional M5)*

At a 375 px viewport, `/join` is clean, and the role Home's pinned action buttons and 11 nav items are
all on-screen and clickable — nothing is unreachable. But the scenario-bar line
(`RoleShell.tsx:70-73`, `.rs-scenario/.rs-storm`: "Hurricane Delta-26 (fictional) · Advisory N ·
Round 4 of 4 · Day 4, 16:00") is one unbreakable row whose tail (`· Round 4 of 4`, `· Day 4, 16:00`)
reaches ~486 px, forcing a horizontal scroll on the role Home and module pages. Content is reachable
by scrolling, not cut off. Reported functionally (not as a style preference); phones are M5, which the
lean plan marks optional/go-no-go.

**Where:** `web/src/role/RoleShell.tsx:70-73`.

---

## Tried hard to break — held up (verified safe)

- **Two devices, one entity:** the second claim is rejected server-side (`game-room.ts:56-58`); live
  probe returned "that seat is taken." The UI isn't trusted.
- **Act as another entity via the raw socket:** `playerAct` enforces `canActAs` (actor must equal the
  seat) (`game-room.ts:81-86`, `roles.ts:71-73`); a G1-seated socket acting as P1 was rejected.
- **Answering the same item twice** (other than receipts): guarded — `ANSWER_REQUEST`
  (`engine.ts:552`), `COMMIT_RESPONSE` (`:576`), `ALLOCATE_OFFER` (`:677`), `RECALL_CHOICE` (`:691`)
  all reject a second attempt. Only `LOG_RECEIPT` is unguarded (F3).
- **Government confirming the signal:** there is no confirm action; colors auto-fire from the forecast
  schedule, and `OVERRIDE_COLOR`/`HOLD_COLOR`/`RELEASE_HOLD` are strictly G1-only
  (`engine.ts:486-508`). (Step-*down* is the one broken case — F4.)
- **Capacity clause:** the recall caps the cut at `min(targetUnits, pool)`, applies it proportionally,
  trims the last pledge so the total equals N exactly, and auto-adopts at the deadline if Home Depot
  doesn't choose (`engine.ts:247-264,689-707`); it only touches Home Depot's undispatched GEN/NFI.
- **Deadlines / defaults:** requests and the recall each schedule an auto-adopt event
  (`engine.ts:545,385`), processed in time order by `advanceTo` (`:216-227`). Watch-item: if Control
  freezes and then pauses the clock, the scheduled auto-unfreeze never fires until the clock advances
  (`:403-406,225-226`) — low risk, Control can unfreeze manually.
- **Freeze queue (§8.4):** non-Control actions queue during a freeze and replay on unfreeze; standing
  orders keep running (`engine.ts:474-479,408-414`).
- **11 players at once / actions during a color change or hold:** Node is single-threaded and
  `applyAction` is synchronous, so actions serialize against each other and against the clock tick;
  no intra-action interleaving. The only concurrency defect found is the unguarded receipt (F3) and
  the seat race (F1).
- **Reset frees seats:** `reset()` clears `seats`/`socketSeat` and rebuilds state
  (`game-room.ts:40-51`); `verify-join` confirms a seat frees on disconnect.
- **Truthfulness of numbers:** the unfetched municipality populations are stored `null` with
  `popSource: "FETCH pending — n/a …"` and render "n/a" (`data/scenario-delta26.json`,
  `web/src/components/ContextPanel.tsx:17,194`, `web/src/map/impact.ts:11`) — no invented real-looking
  values. Reference metrics are deterministic and match 83% / 0 / 100%.
- **Offline basemap:** `verify-map` with all non-localhost requests aborted still renders the bundled
  style, clusters, site points, and tracks.

## Recommended fix order (for later; not changed here)

1. **F3** (one-line guard: reject `LOG_RECEIPT` when `receivedQty != null`, or supersede instead of
   overwrite) — cheap, protects the core two-party check.
2. **F4** (let `OVERRIDE_COLOR` apply a step-down, or don't emit/announce when `setColor` no-ops).
3. **F1** (shorten `pingTimeout`, add `connectionStateRecovery`, or allow a same-entity seat takeover
   / client re-join retry) — most impactful for a flaky-Wi-Fi room.
4. **F5** (read `CONTROL_PIN` from env in `verify-m4`), **F6** (add the badge to `/log` at least),
   **F2** (optional: load the latest run on boot), **F7** (phones, only if M5 ships).
