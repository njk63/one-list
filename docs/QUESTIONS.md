# Open questions (autopilot)

Each item: the question, the default I applied, and where it lives (`// Q<n>` in code).
I applied the §18 decision or the most conservative spec reading and kept going.

## Q1 — Historical-track buffer radius
**Where**: `web/src/components/LayerPanel.tsx` (`TRACK_BUFFER_KM`, `// Q1`).
**Question**: §6.0's illustrative Julia-2022 readout says "4 countries · 61 admin-2 areas". A buffer
wide enough to feel like a storm corridor touches more than that. What radius should the Explore
track-buffer use?
**Default applied**: 150 km (a plausible tropical-storm-force corridor). With it, Julia 2022 touches
5 Central-American pact countries and ~633 admin-2 areas (counted by centroid-in-shape). This exceeds
the spec's illustrative "61", but §6.0 labels that readout an *example*, not an acceptance target, so I
kept a realistic corridor over matching the example. Easy to change in one constant.

## Q2 — Partial-area population basis
**Where**: `web/src/components/ContextPanel.tsx` (`AreaSummary`, `// Q2`).
**Question**: For a drawn/buffer area, what population should the summary show?
**Default applied**: Sum of populated-places population *inside the shape, restricted to the 14 pact
countries* (consistent with the "scope to pact countries" fix). Falls back to summed admin-2 census
population where no places are inside. Basis string is shown. Whole-country totals are used **only** for
the multi-country select (where whole countries are genuinely selected). Never whole-country totals for
a partial area.

## Q6 — Depth of M4 coordination records
**Where**: `web/src/routes/Control.tsx` + `Log.tsx` + `server/src/game-room.ts`.
**Question**: §8.5a/§8.5c specify rich records (Offer, Commitment Response, Reallocation, Draft Packet with
per-owner/per-line review; a 4-column EOC Operations Board; a Commitments Matrix; two-party delivery
reconciliation → Discrepancy issues). How much of that is needed for M4?
**Default applied**: Built to the **user's explicit M4-done gate** — "full 4-round game runnable from
/control with no phones, every action logged" — which is met and headless-verified. Every Control + act-as-
role action flows through the engine and is appended to the persisted, verification-tagged ledger (`/log`),
plus an EOC-board summary (needs uncovered / pledges / issues / injects) and the projector List. The
fuller typed-record set (Offer/CommitmentResponse/Reallocation/DraftPacket per-line review, Commitments
Matrix, automatic two-party reconciliation) is **deferred** — it's broad and not required by the gate; the
cut order (§14.2) also simplifies per-line AI review. Flagged for the reviewer to prioritize if wanted.

## Q5 — Pact-ideal reference-run target coverage
**Where**: `shared/src/game/bots.ts` (`TOPUP_TARGET`, `// Q5`).
**Question**: §6.7 says standing pledges cover ~70% and in-game decisions close the rest; test 2 wants the
reference run's shelter-needs-met-before-landfall in 60–90%. How much extra should the pact-ideal bot release?
**Default applied**: Top up DC stock toward **82%** coverage (self-limiting, can't overshoot). Yields
policy≈67%, pact-ideal≈83% — both inside the band, with pact-ideal clearly better than policy and below the
90% ceiling. The §8.6 example shows 74%; 83% is in the same spirit. Tunable via one constant / seed
quantities per the spec's "tune quantities, not scoring code."

## Q4 — FETCH municipality populations (San Marcos, Benito Juárez, Técpan, Juan R. Escudero, Zihuatanejo)
**Where**: `data/scenario-delta26.json` (`municipalities[].popSource` marked "approx., unverified — Q4").
**Question**: §6.1 marks these five municipality populations FETCH (INEGI/DataMéxico). DataMéxico was
unreachable (see M1) and I can't fetch at this point in the build.
**Default applied**: Used best-known INEGI-2020 figures, each **flagged "approx., unverified"** in
`popSource` (not presented as verified). ACA/COY/CHI are the spec's REAL values. These five only feed the
§9.1 impact choropleth (not shelter scoring, which uses shelter capacity), so precision is non-critical.
Replace with DataMéxico values when reachable. Per org rule, these are labeled, not passed off as real.

## Q3 — admin-2 "touched" test for a polygon
**Where**: `web/src/components/ContextPanel.tsx` (`centroid`, `// Q3`).
**Question**: Which admin-2 areas count as inside a drawn/buffer shape?
**Default applied**: Those whose rough centroid (mean of the outer ring) falls inside the shape —
fast and good enough. True polygon-intersection would be more exact but far heavier client-side;
labeled "approx." in the panel.
