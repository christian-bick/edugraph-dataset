# Optional-lens quantity contracts: decision proposal

Date: 2026-12-01. Status: **full quantity-contract and profile repair approved; implementation in progress**.
This proposal follows the [optional-label-lens plan](optional-label-lenses.md) and
[SPEC-13](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).
This proposal does not itself change the activation boundary, ontology or broader quantity
contracts. The shared policy and 59 safe measurement additions described below have now landed;
see the [scoped migration checkpoint](optional-label-lenses.md#scoped-artifact-migration--2026-12-01).

The review uses source baseline `3e241dddd6ff8c28d692516cac210225b1f07916` and accepted generation
`d81b96f629309e85eca70f998973dba0fe03283150c009a75a137ff6e0472bbf`.
The 94 relevant rows replayed with their original content and task fingerprints. Of these,
59 support a safe additional `MixedNumbers` claim; the remaining 35 geometry rows need
explicit quantity contracts and mathematical profiles. Adding the 59 claims does **not**
establish complete number-kind annotation for those tasks.

## Approved implementation — 2026-12-01

The user chose the original full repair after considering omission of optional numeric lenses
from geometry. Keep the existing activation boundary, twelve lens definitions and SPEC-13
complete-when-present contract. Repair the supplied annotations rather than introducing a
geometry exemption or splitting the number-kind lens.

The implementation covers the three geometry families below and the remaining number-kind
closure in measurement data, extrema and line-plot problems. Required quantities follow the
relation/projection contracts in this review; incidental scalars and repeated workings do not
become separate assessed quantities or operand-count claims.

1. Capture the accepted `6ffc75f9` / `bc452675…` source, matching, rows, images and VQA cache.
2. Add explicit weighted schema alternatives and plan sampling, preserving uniform behavior and
   plan identity for declarations without weights. Refined profiles partition each old coarse
   domain; their masses sum to that domain's previous mass, preserving native conditional
   sampling and equivalent-value multiplicity.
3. Share a pure classification helper for explicitly identified required number representations.
   Preserve written fractions (including unreduced denominators), mixed notation and decimal
   scale. Use the pinned definitions: absolute magnitude for proper/improper, positive-numerator
   unit/non-unit refinements, and denominator-relation claims only for assessed operand groups.
4. Repair coordinate and prism profiles. Split rectangle product, lattice construction and
   complete tiling proof into named mathematical payload contracts and matched producers.
   Complete the corresponding measurement profiles and adjust any view admission rule whose
   old coarse-label assumption would otherwise become ambiguous.
5. Prove complete claims across admitted profiles and native candidate domains; compare support,
   exact probability masses, matching, canonical generation, replay, stored annotations, images,
   VQA/cache coverage and local exports. Commit and push independently reviewable slices.

New profile schemas and producer identities require new plans and replay receipts. Preserve the
old immutable generation as comparison evidence; the regenerated dataset may contain different
specific examples and structural sample identities. Report those changes explicitly rather than
claiming that an unchanged numeric seed preserves the old sample. Native mathematical support
and sampling probabilities are the preservation requirements for this repair.

No ontology release, activation expansion or classifier implementation is included.

## Decision context

The existing configurations can generate different precise fraction claim sets. For rectangle
construction, the same generator configuration can also require a different set depending on
which mathematical evidence the view asks the learner to use. This cannot be repaired by
adding one unconditional label or by inspecting every scalar in the payload.

Implementation sequence:

1. **Implemented:** the shared final-annotation and optional-lens enforcement foundation, together
   with the 59 universally true `MixedNumbers` additions. Remaining semantic gaps are explicit;
   a passing label-set check is not a completeness certificate.
2. **Approved and in progress:** implement the quantity boundaries below and introduce the necessary mathematical
   relation/profile distinctions, and separate payload types or modules where the evidence
   contract materially differs. Review sampling and replay changes before regeneration.

The scope decision now includes the broader producer/projection changes. Their implementation
and preservation evidence will be reviewed against the approved boundaries. The current ontology and
activation policy remain sufficient: no ontology additions are needed to distinguish a
required mathematical relation from incidental display context.

## Proposed quantity boundaries

Include quantities the learner must interpret, construct or calculate, including required
answers hidden in Question mode. Do not automatically include unrelated axis ticks, hidden
unit-cube work, rendering coordinates, or each numerator and denominator as a separate quantity.
Repeated solution workings do not create new mathematical claims.

| Family | Required quantities | Excluded incidental quantities |
| --- | --- | --- |
| Coordinate points | Components of every required ordered pair; the scale increment where interpreting scale is assessed | Unused extreme axis ticks merely printed as context |
| Rectangle area execution | Side lengths and required area product | Hidden tile side/area and unused counting proof |
| Rectangle product construction | Side lengths, area product, and the stated lattice step used to construct the rectangle | Unused tile-count proof |
| Rectangle tiling proof | Sides, tile side/area, required row/count products, and total area | Duplicated workings and rendering indices |
| Prism edge formula | Three measured edges, required base-area work, and volume | Hidden small-cube dimensions and packing computations |
| Prism base-area formula | Given base area, height and volume | Hidden individual base edges and cube computations |
| Prism packing/model | Given physical measurements and the cube/proof quantities required by that relation profile | Other payload work that the selected relation does not assess |

These are proposed boundaries, not a new global rule that all fractions share one quantity
scope. Preserve current notation: coordinates explicitly print `n/1`, prism values with
denominator one print as integers, and rectangle products can retain unreduced `n/d` notation.
An improper fraction includes equality in the pinned definition. Before claiming complete
number-kind precision, settle independent denominator and unit/non-unit claims as well; for
example, `2/6` needs an explicit distinction between written numerator and represented value.

## Before and after: two accepted examples

**Rectangle product construction.** The accepted Question
`5.NF.B.4b-represent-fraction-product~92df5607#fraction-rectangle-area#fractions-area-product-construction#train#question#inst:0`
has sides `4/3` and `2/6`, required product `8/18`, and lattice step `1/6`.
Its generator configuration is `areaJustification: fraction-side-product`.

Before: `FractionNumbers` supplies no precise claim about the concrete fraction forms.
After an approved owner contract: include the justified proper-fraction refinements and
`ImproperFractions`; remove `FractionNumbers` only from the final annotation set. Keep the
original raw selection for routing. Which proper leaves apply must follow the agreed unit/value
interpretation, rather than a blanket recursive scan.

The projection problem also occurs inside this same native configuration. An admitted
`7/6 × 8/6 = 56/36` candidate uses only improper fractions in area execution. Construction
also asks the learner to use lattice step `1/6`, so its complete set additionally includes a
proper unit-fraction claim. This is a supported-domain counterexample, not an accepted row.
The current generator configuration alone cannot distinguish these assessed quantity sets.

**Prism formula execution.** The accepted Question
`6.G.A.2-fractional-prism-formulas~82442d98#volume-rectangular-prism#volume-formula-execution#train#question#inst:0`
has given base area `9/4`, height `1`, and required volume `9/4`.
Its configuration is `numberDomain: fractional, relationProfile: base-area-formula`.

Before: `FractionNumbers`. After the proposed formula quantity contract: `ImproperFractions`
is the precise magnitude claim. The hidden payload also contains cube edge `1/2`, face area
`1/4` and cube volume `1/8`; these do not justify adding a proper-fraction claim to this task.
The accepted Solution draw for the same route and configuration instead has base area `3/8`,
height `1/2` and volume `3/16`, requiring proper-fraction claims. Question and Solution use
separate draws here; the difference is mathematical, not caused by hiding an answer.

## Why a profile repair is necessary

Under [SPEC-G2](../spec-generator.md#spec-g2--the-schema-maps-to-abstract-mathematical-configuration-only)
and [SPEC-G3](../spec-generator.md#spec-g3--declare-the-area-and-scope-capabilities-the-math-produces),
a selected mathematical profile must establish its claims for every admitted draw and
compatible projection. Current coordinate radii/positions, rectangle side candidates and prism
packing candidates are sampled after the existing broad fraction configuration resolves.

For coordinates and prisms, partition the native domains by the exact claim set under the
approved quantity contract, retaining all currently supported mathematical cases. Prism already
has useful relation profiles separating formulas, packing and associative products.

For rectangles, first distinguish the mathematical evidence contract: a side product, a product
constructed on a fractional lattice, or a tiling proof. These are mathematical relations;
learner Abilities and presentation choices remain view-owned. Bind views to the relation they
actually preserve. If that distinction requires different canonical evidence, separate the
payload types/modules under [IMPL-G6/G7](../implementation-generator.md#impl-g6--a-payload-contract-change-is-a-two-module-change).
Do not add an Area merely to force matching or put view actions in generator configuration.

A view-owned fraction specialization would overlap the existing generator-owned fraction
family. A generator-wide label based on hidden evidence would misdescribe another projection.
Configuration-only inference cannot return a complete precise set while the relevant choice
still varies after configuration. Post-generation inference and an `ontologyNeutral` field
hiding a label-bearing choice would bypass the existing authoring guarantees.

## Quantified sampling and replay effects

Exact enumeration of the native domains gives the following magnitude partitions. P means
proper-only, I improper-only, and B both among the specified fraction quantities. These are
minimum magnitude groups, **not** complete proposed leaf-label arrays.

| Native domain and quantity contract | Candidates | P | I | B |
| --- | ---: | ---: | ---: | ---: |
| Rectangle sides and product | 318 | 114 | 30 | 174 |
| Rectangle construction/tiling including unit step | 318 | 114 | 0 | 204 |
| Prism edge formula including base work | 29 | 16 | 10 | 3 |
| Prism base-area formula | 28 | 18 | 9 | 1 |
| Prism packing count/equivalence/triple product | 29 each | 16 | 0 | 13 |
| Prism associative product | 23 | 12 | 0 | 11 |

The rectangle pool retains ordered numerator/denominator candidates and current diagram caps;
equivalent values must retain their existing multiplicities. Uniformly choosing three new
profiles would change rectangle P/I/B probabilities from **35.85%/9.43%/54.72%** to one third
each. For base-area prism formulas, the current probabilities are **64.29%/32.14%/3.57%**.

Coordinate sampling first chooses each axis and then a remaining point. Exact probabilities
under the proposed point contract are:

| Current fraction configuration | Discrete sampling paths | P | B |
| --- | ---: | ---: | ---: |
| Ordinary, nonnegative | 2,628 | 15.95% | 84.05% |
| Ordinary, signed | 8,928 | 39.96% | 60.04% |
| Quadrant-complete, signed | 144 | 44.44% | 55.56% |

Flattening these paths uniformly changes the law because the number of remaining points
depends on the axes. Counting every printed axis tick instead gives P 6.25%, B 93.75% for all
three configurations. The quantity decision therefore changes labels substantially.

The 35 detector rows touch 13 current target/generator/view routes. The three generators as a
whole contribute **76 accepted rows across 29 routes**, including integer and already-refined
branches. Schema and source changes can invalidate identities beyond the 35 detected rows.

The plan sampler currently chooses retained assignments uniformly. Adding profiles changes
plans, variant receipts, possible matching capabilities and conditional candidate selection.
Choice entropy is separate from generator entropy, but keeping a seed does not preserve the
candidate selected from a newly filtered pool. Verify the complete matching diff before
promising unchanged route counts.

Preserving native unconditional probabilities requires weighted profile selection with
conditional sampling; the current generic sampler has no weights. Preserving accepted exact
tasks additionally requires an explicit migration of old selected candidates into valid new
profiles and receipts. Existing replay validates plan hashes and domains, so simply adding a
profile field does not migrate historical receipts. These are reviewable implementation choices,
not consequences that annotation-only inference can avoid.

## What the 59 measurement repairs establish

Every supported noninteger `measurement-data` configuration guarantees an observation above
one with a fractional part; integer configurations must not gain `MixedNumbers`.
`measurement-extrema` always has such measurements and mixed extrema results.
`measurement-line-plot-problems` guarantees a mixed observation for every denominator
2/4/8 and every operation. This follows from the native construction, not only sampled rows.

All current compatible views use whole-plus-fraction rendering or require those measured
answers. The generator already owns the fraction/denominator family, so typed generator
inference is the consistent owner. [SPEC-12](../spec-general.md#spec-12--inferred-annotations-are-a-fallback-without-matching-capabilities)
allows this bounded fallback to preserve raw routing labels, capabilities, schema alternatives,
configuration, plan/receipt identities and entropy. The finalizer removes the broad ancestor
without changing selection.

The 59 rows comprise 15 final `FractionNumbers` replacements and 44 additions alongside
independent denominator descriptors. They do not exhaust the number-kind contract. For example,
the accepted line-plot subtraction `2 - 1 1/4 = 3/4` requires a proper result alongside mixed
inputs; other draws under the same denominator/operation configuration have mixed results.
Adding `MixedNumbers` is true in both cases but does not close that varying result claim.

## Acceptance criteria after the decision

- Approve the quantities and notation interpretation for each relation/projection; explicitly
  track remaining independent number-kind refinements.
- Prove each profile’s complete claims across the finite native domain and all compatible views.
  Verify that partitions retain the old support and multiplicities.
- Review target/route/configuration diffs and the chosen sampling law before generation.
- For any claimed migration, compare accepted data, task and pixel fingerprints, parameters,
  seeds and random continuation, with explicit valid new replay receipts.
- Keep the staged milestone honest: structural validation and the 59 additions do not establish
  complete semantic correctness of every annotated lens in the dataset.

Local audit evidence is retained under `temp/optional-lens-consolidation/` in
`fraction-gap-replay.json`, `fraction-gap-review.json`, `fraction-gap-review.md`, and
`geometry-fraction-contract-review.md`. The committed proposal records the conclusions because
those temporary files are not publication artifacts.
