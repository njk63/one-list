<!-- One List spec · 02-regional-baseline-data.md · Section numbers (§) match the full spec; see CLAUDE.md for the index. -->

## 6. The World: Seed Data

Two kinds of data: the **regional baseline** (§6.0, stored in the database, used by every mode) and **scenario data** (§6.1–§6.8, in `data/scenario-delta26.json`, schema in §12.4, loaded on top of the baseline in Action mode). The Guerrero sites in §6.1–§6.8 are also part of the baseline, as the deepest drill-down. Values marked **REAL** are verified (§19). **FETCH** = Claude Code should try to fetch the real value at build time (scripts in §12.6). **ILLUSTRATIVE** = invented; must render with the illustrative badge.

### 6.0 Regional Baseline: Layers, Depth, and Data Sources

**Coverage:** bbox `[-118.5, 7.0, -59.0, 33.0]` (all of Mexico, Central America, the Greater and Lesser Antilles, the Bahamas). Countries in scope: Mexico, Guatemala, Belize, El Salvador, Honduras, Nicaragua, Costa Rica, Panama, Cuba, Jamaica, Haiti, Dominican Republic, Bahamas, and the Lesser Antilles (independent states; grouped in summaries). US and UK territories are drawn as basemap only, with no pact layers (team scope decision).

**Depth by zoom (one map, progressive detail):**

| Zoom | What Appears | Aggregation |
|---|---|---|
| Region (z3–5) | Countries shaded by the selected metric (readiness tier, risk index, early-action money locked in, population in cone); EOC pins in each capital; regional hubs; clustered stores, warehouses, hospitals; major roads, ports, airports; storm tracks | Clusters with counts; country totals in hover |
| Country (z5–8) | First-level divisions (states, departments, parishes) shaded; lead and partner receivers; company distribution centers; individual stores; airports and ports by name | Admin-1 totals |
| Local (z8+) | Municipalities; shelters, warehouses with capacity bars, hospitals, road segments with status | Individual sites |

**Layers (each tagged with owner, access tier, source, and as-of date):**

| Layer | Contents | Owner Tier |
|---|---|---|
| Hazard | Live scenario forecast (Action); historical tracks: Otis 2023, Melissa 2025, Julia 2022 (crossed four countries), Eta/Iota 2020 | Public |
| Government | Boundaries (admin 0/1/2); population; EOC per country; foreign-aid desk; hospitals; airports; ports; major roads; shelters | Public (shelter capacity: Member) |
| NGOs | Lead receiver per country, partner receivers, specialists; national Red Cross HQs; regional hubs (CLRAH Panama with IFRC and UNHRD/WFP; IFRC stock Santo Domingo; CDEMA HQ Barbados and sub-regional focal points Jamaica, Antigua and Barbuda, Barbados, Trinidad and Tobago); warehouses with capacity; vulnerability by area; early-action plans (Honduras CHF 917,330; Guatemala CHF 547,206; El Salvador CHF 219,174; Mexico none) | Public (stock: Member) |
| Companies | Stores by brand (Home Depot Mexico; Walmart de México y Centroamérica banners in Mexico and Central America); distribution centers; plants; storm-season stock ranges; business convener per country | Public (stock and routes: Member) |
| Pact | Readiness tier per country (Ready / Add a business seat / Exception lane); named receivers; pledges filed; business seat status | Member |

**Country panel (opens over the map, never a separate page):** click a country → a right-side panel with its annex while the map zooms to it: EOC, foreign-aid desk, business seat status, convener, lead receiver and backup, early-action money locked in, readiness tier, counts of every layer in that country, and sources. Seed it from the team’s Country Readiness table and NGO Stakeholder Map (REAL, already sourced in the team’s Claude Doc). Rows to load:

| Country | EOC / Agency | Lead Receiver | Business Seat Today | Tier |
|---|---|---|---|---|
| Mexico | CNPC, Mexico City | Cruz Roja Mexicana (CENACED convener) | No | Add a business seat |
| Guatemala | CONRED | Guatemalan Red Cross | Not found | Add a business seat |
| Belize | NEMO | Belize Red Cross | Partial (Chamber–NEMO MOU, 2023) | Ready |
| El Salvador | Civil Protection | Salvadoran Red Cross / Comandos de Salvamento | Not found | Add a business seat |
| Honduras | COPECO | Honduran Red Cross (+ Food for the Poor) | Not confirmed (COHEP likely) | Add a business seat (pilot country) |
| Nicaragua | SINAPRED | WFP + church networks | Blocked | Exception lane |
| Costa Rica | CNE | Costa Rican Red Cross | Not found | Add a business seat |
| Panama | SINAPROC (CLRAH hub here) | Panama Red Cross | Not found | Add a business seat |
| Cuba | Civil Defense | Cuban Red Cross; Caritas Cuba for US goods | No | Exception lane |
| Jamaica | ODPEM | Food for the Poor + Jamaica Red Cross | Yes (post-Melissa committee) | Ready |
| Haiti | DGPC / COUN | WFP + Haitian Red Cross | Yes, on paper (AGERCA) | Ready |
| Dominican Republic | COE | Dominican Red Cross | Yes | Ready |
| Bahamas | DRM Authority | Bahamas Red Cross | Not found | Add a business seat |
| Lesser Antilles | Each island’s office; CDEMA CU Barbados | CDEMA + island Red Cross societies | Varies | Ready (regional) |

**Regional support body per country (default, §8.5d):** add a `regionalBody` field to each country row: CDEMA for Bahamas, Jamaica, Haiti, Lesser Antilles, Belize; CEPREDENAC for Guatemala, Belize, El Salvador, Honduras, Nicaragua, Costa Rica, Panama, Dominican Republic; none for Mexico and Cuba. Show it on the country panel and as a map layer.

**Cross-border area summary (key Explore feature):** select an area by (a) drawing a polygon, (b) choosing the forecast cone or a historical track buffer, or (c) multi-selecting countries. The side panel totals everything inside across borders: countries and admin areas touched, population, hospitals, shelters and capacity, receivers and warehouse space, stores by brand, early-action money locked in, and which countries are Exception lane. Example readout for the Julia 2022 track buffer: “4 countries · 61 admin-2 areas · 3 lead receivers + WFP · 1 regional hub within 600 km · early-action plans in 3 of 4.”

**Data source plan (real where cheap; timebox the rest):**

| Data | Source | Effort | Rule |
|---|---|---|---|
| Countries, admin-1, populated places (with population), roads, airports, ports | Natural Earth 10 m GeoJSON on GitHub (`nvkelso/natural-earth-vector`) | Low | **Do it.** One download, cached in `data/raw/` |
| Admin-2 (municipalities) for every country in scope | geoBoundaries gbOpen ADM2 (GitHub `wmgeolab/geoBoundaries` or its API) | Low–medium | **Do it**; simplify to keep the bundle small (target ≤ 15 MB total) |
| Hospitals | OpenStreetMap via Overpass (`amenity=hospital`), one query per country | Medium | **Do it** with a 60 s timeout per country; skip a country that fails |
| Store locations by brand | Overpass by `brand`/`name` regex (Home Depot; Walmart, Bodega Aurrera, Sam’s Club, Paiz, Despensa Familiar, Maxi Palí, Palí, La Despensa de Don Juan) | Medium | **Do it**; label “OpenStreetMap, may be incomplete” |
| Historical tracks | NHC HURDAT2 Atlantic and Northeast Pacific text files (latest in `nhc.noaa.gov/data/hurdat/`) | Low | **Do it**; keep only the named storms above |
| Population by admin-2 | Mexico: INEGI / DataMéxico. Elsewhere: aggregate Kontur Population (HDX) if one regional file under 200 MB exists | Medium–high | **Timebox 30 min**; fall back to admin-1 or populated places |
| Subnational risk / vulnerability | INFORM Subnational Latin America and Caribbean (admin-1) | Medium | **Timebox 30 min**; fall back to INFORM country-level, then illustrative |
| Red Cross HQs, regional hubs, EOCs | Team docs (real entities); coordinates at capital or known site | Low | **Do it**; mark coordinates “approx.” |
| Shelters outside Guerrero | Generated near the largest populated places of exposed coastal admin-2 areas | Low | **Illustrative**, labeled |
| Warehouse contents, company stock ranges, distribution centers | Not public | — | **Illustrative**, labeled |

Rules: every fetch runs once in `scripts/fetch-*.ts`, caches raw files in `data/raw/`, and writes processed layers into the database; never fetch at runtime. If a source takes more than its timebox, stop and use the fallback. Record each layer’s source and date in a `sources` table shown on `/about` and in every popup.

**Second scenario for cross-border Action mode (P1, not used in the workshop):** “Hurricane Kilo-26,” a Julia-type Caribbean storm making landfall on Nicaragua’s Caribbean coast near Laguna de Perlas (12.4 N, 83.7 W), crossing Nicaragua, and tracking along the Pacific coasts of Honduras, El Salvador, and Guatemala. It shows what Delta-26 can’t: four countries at once, no Home Depot stores (incentives matter), NGO-led coordination, the Nicaragua exception lane, and the CLRAH Panama hub as regional backup. Reuse the same engine; seed it with the Honduras pilot detail from the team’s scenario (Honduran Red Cross plan, COPECO, COHEP, Walmart and the Coca-Cola system moving stock from Tegucigalpa and San Pedro Sula, Home Depot goods shipped by UPS).
