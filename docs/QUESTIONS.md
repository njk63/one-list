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

## Q3 — admin-2 "touched" test for a polygon
**Where**: `web/src/components/ContextPanel.tsx` (`centroid`, `// Q3`).
**Question**: Which admin-2 areas count as inside a drawn/buffer shape?
**Default applied**: Those whose rough centroid (mean of the outer ring) falls inside the shape —
fast and good enough. True polygon-intersection would be more exact but far heavier client-side;
labeled "approx." in the panel.
