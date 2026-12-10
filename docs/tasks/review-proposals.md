# Owner review proposals — tasks 16 and 21

**Status: approved by the owner and implemented.** The category mapping is in
`static/data/car_type_mapping.csv`; validation tests cover every distinct
current car type and duplicate mappings. The approved SVG is integrated as
the app favicon from `src/routes/+layout.svelte`. The original proposal and
its rationale are retained below as a record of the review.

## Task 16 — Broad car categories

The mapping CSV has 37 rows, but those rows do not exactly match the bundled
car data. A direct comparison of exact strings found 39 distinct `Car Type`
values in `static/data/cars.csv`:

**Unmapped actual values:** `Eclectic Domestics`, `Electic Domestics`,
`Retro Super Saloons`, `Utility Heroes`, `UTV's`.

**Mapping rows not used by an actual car type:** `Eclectics`, `Retro
Saloons`, `UTVs`, `Vans and Utility`.

These are exact-string differences; notably the CSV has `UTV's` (apostrophe)
while the mapping has `UTVs`, and has `Electic Domestics` (one “l” in
“Electic”) as well as `Eclectic Domestics`. The proposal below explicitly
covers every distinct actual type, including the apparent spelling variant;
whether that source value should be corrected is a separate owner/data
decision.

### Complete proposed assignment for known actual types

This was a concrete proposal, subsequently approved. It replaces the subjective `Fun
Stuff` category with `Classics & Curiosities`, uses `Track & Race` for the
existing `Track Toys` grouping, and includes the actual data's utility and
super-saloon variants.

| Proposed category | Exact `Car Type` values from `cars.csv` | Current mapping CSV assignment / difference |
|---|---|---|
| Buggies | `Buggies`; `Unlimited Buggies`; `UTV's` | Existing Buggies and Unlimited Buggies map to `Buggies`; `UTV's` is currently unmapped (mapping contains the different string `UTVs`). |
| Muscle | `Classic Muscle`; `Modern Muscle`; `Retro Muscle`; `Rods and Customs` | First three map to `Muscle`; Rods and Customs currently maps to `Fun Stuff`, proposed move to Muscle. |
| Track & Race | `Classic Racers`; `Drift Cars`; `Extreme Track Toys`; `Retro Racers`; `Track Toys` | All currently map to `Track Toys`; proposed category rename only. |
| Rally | `Classic Rally`; `Modern Rally`; `Rally Monsters`; `Retro Rally` | All currently map to `Rally`; no assignment change. |
| Sports Cars | `Classic Sports Cars`; `Modern Sports Cars`; `Retro Sports Cars` | All currently map to `Sports Cars`; no assignment change. |
| GT | `GT Cars`; `Super GT` | Both currently map to `GT`; no assignment change. |
| Hot Hatch | `Hot Hatch`; `Retro Hot Hatch`; `Super Hot Hatch` | All currently map to `Hot Hatch`; no assignment change. |
| Supercars | `Hypercars`; `Modern Supercars`; `Retro Supercars` | All currently map to `Supercars`; no assignment change. |
| Saloons | `Modern Super Saloons`; `Retro Super Saloons` | Modern type currently maps to `Saloons`; Retro Super Saloons is currently unmapped. |
| Offroad & Utility | `Offroad`; `Pickups & 4x4's`; `Sports Utility Heroes`; `Unlimited Offroad`; `Utility Heroes` | First four currently map to `Offroad`; Utility Heroes is currently unmapped. Proposed category rename. |
| Classics & Curiosities | `Cult Cars`; `Eclectic Domestics`; `Electic Domestics`; `Rare Classics` | Cult Cars and Rare Classics currently map to `Fun Stuff`; both Domestics values are currently unmapped. The unusual exact spelling `Electic Domestics` is preserved pending verification. |

The approved mapping also retains the legacy mapping-only values `Vans and
Utility`, `Eclectics`, `Retro Saloons`, and `UTVs`, assigning each to the
corresponding proposed category. Review whether `Classic
Racers` and `Retro Racers` belong under GT instead, whether UTVs warrant a
separate group, and whether the two Domestics labels are intentional
distinct types or a source-data spelling issue. The current approved mapping
preserves the exact `Electic Domestics` spelling present in upstream car data.

## Task 21 — Original icon

`proposed-icon.svg` is the approved original, non-branded icon: a simple car
silhouette framed by a winding road, using geometric shapes and no game
logos, manufacturer marks, or copied artwork. The motif conveys car
randomisation without tying the app to a specific game asset. It is integrated
as the favicon by `src/routes/+layout.svelte`; the former favicon asset remains
untouched.
