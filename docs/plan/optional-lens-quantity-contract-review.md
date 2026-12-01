# Optional-lens quantity contracts: implementation and acceptance

Date: 2026-12-01. Status: **quantity contracts implemented and final canonical generation accepted locally**.
This record follows the [optional-label-lens plan](optional-label-lenses.md) and
[SPEC-13](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).
The activation boundary, twelve lens definitions and ontology pin `0.37.0` remain unchanged.
The earlier shared policy and 59 safe measurement additions are accepted in the
[scoped migration checkpoint](optional-label-lenses.md#scoped-artifact-migration--2026-12-01).
The first regenerated output was rejected during acceptance. Intermediate `ded3b468…` passed
offline checks but failed VQA on an ambiguous prism proof instruction. Final generation
`2cc4bbf7…` passes canonical replay, annotation/image/split checks, VQA, exact cache coverage
and local exports after the instruction repair below. No dataset release is published.

The original diagnostic review used source baseline `3e241dddd6ff8c28d692516cac210225b1f07916` and accepted generation
`d81b96f629309e85eca70f998973dba0fe03283150c009a75a137ff6e0472bbf`.
The 94 relevant rows replayed with their original content and task fingerprints. Of these,
59 supported a safe additional `MixedNumbers` claim; the remaining 35 geometry rows exposed the
need for explicit quantity contracts and mathematical profiles. Adding the 59 claims did **not**
establish complete number-kind annotation for those tasks.

## Source implementation checkpoint — 2026-12-01

The full repair is implemented in source. It replaces the earlier measurement inference fallback
with complete pre-generation profiles and separates the three rectangle evidence contracts.
The frozen comparison baseline is
`bc452675d03bfe114ae72db3b92894a71f0d435207cd2f909cb4484ad534e485`,
captured with source `6ffc75f96da246513d91b3a152f958ddc751a44a`. Its 4,884 rows, matching
plans, images and cache remain the comparison baseline. The first replacement was provisional
generation `fe4086a3e34f16837e1524c6dec9974cddd479e40bcdda9c04b17b1b8266ed72`
with 4,902 images, rejected for the first two findings below. Intermediate
`ded3b468f7635ce7396e9616688750a1ea9193d53ce36a97f5d60ffc9c12d438` had 4,884 images
and passed offline checks, but remained unaccepted after the VQA finding. The final accepted
generation is recorded below. Pointer advancement and replay alone do not establish acceptance.

| Owner | Implemented contract and partition |
| --- | --- |
| Shared required-number helper | Classifies explicitly supplied integer, written fraction, mixed-number and decimal quantities; only explicit assessed operand groups supply denominator/numerator relations. It does not recursively classify payloads. |
| Coordinate points | 85 profiles partition 25,135 native sampling paths across nine coarse contexts. Required point components and interpreted scale increments count; unused extreme ticks do not. |
| Rectangles | `fraction-rectangle-area` supplies sides and product; `fraction-rectangle-lattice-product` additionally supplies the required step; `fraction-rectangle-tiling` supplies the complete tile/count proof. Their 56, 44 and 30 profiles each partition the same 318 ordered native candidates. Views accept their corresponding named payloads. |
| Prisms | 66 profiles partition 215 candidate occurrences across eleven existing relation/number contexts. Formula tasks exclude hidden cube work; packing and product-proof tasks include their required evidence. |
| Measurement data | Quarter-based data splits by presence of whole measurements. Conditional mask sampling preserves every original tail; half/eighth and integer invariants remain explicit. |
| Measurement extrema | The existing finite domain establishes complete invariant number claims, including measured values, scale increment and required result. |
| Measurement arithmetic | Profiles partition all native addition, subtraction, multiplication and division candidates by required observations, increment, result and arithmetic relationships. |

Written `2/6` remains a non-unit sixth fraction; no helper silently reduces it to `1/3`.
Measurement owners do reduce fractions because their glyph renderers do so. A mixed number
contributes `MixedNumbers` and its written fractional denominator, not an unseen improper
quotient or separate integer/proper claims for its components. Integer-valued required quantities
supply `IntegerNumbers`; abstract domain claims such as `RationalNumbers` remain owner-authored.
The helper covers the applicable members of the existing number-kind lens without inventing
new ontology structure or splitting that lens.

### Before and after in the implemented source

| Required mathematics | Earlier annotation limitation | Complete claims under the implemented contract |
| --- | --- | --- |
| Construct `4/3 × 2/6 = 8/18` using step `1/6` | Broad `FractionNumbers` did not distinguish written forms or the construction step. | `ImproperFractions`, `NonUnitFractions`, `UnitFractions`, `ThirdFractions`, `SixthFractions`, `UnlikeDenominators`. The side operands establish the unlike-denominator relation; hidden or duplicate workings add nothing. |
| Prism base area `9/4`, height `1`, required volume `9/4` | Broad `FractionNumbers`; inspecting hidden unit cubes would add unsupported proper claims. | `ImproperFractions`, `QuarterFractions`, `IntegerNumbers`. Hidden cube edge `1/2`, face `1/4` and volume `1/8` remain outside this formula contract. |
| A quarter-step line plot with observations `1, 1¼, 1½, 1½, 2`; required difference `2 − 1¼ = ¾` | The earlier `MixedNumbers` addition described the observations but omitted the proper result and other independent claims. | `IntegerNumbers`, `MixedNumbers`, `UnitFractions`, `NonUnitFractions`, `HalfFractions`, `QuarterFractions`. The required step supplies the unit-fraction claim; the answer supplies the non-unit claim. |

These are source-contract examples, not claims about newly accepted rendered rows. Raw schema
bundles retain the routing context they need; shared final projection removes supplied strict
specialization ancestors only after configuration resolves.

### Sampling and matching evidence

Weighted alternatives carry the native mass of each partition. Selection conditions those masses
on the complete admitted assignment, then the generator samples within the selected partition.
The quarter-data whole-measurement probability is `1 − (18/25)^4`; conditional masks recover
all `25^4` original ordered tails. Coordinate weights preserve the old axes-then-remaining-point
law. Rectangle and prism weights retain ordered-candidate multiplicity. Measurement arithmetic
weights retain the old sequential choice law, followed by its independent observation shuffle.

Original target restrictions and defaults remain separate from newly completed labels, so an
integer request does not select mixed data merely because the latter contains an integer value.
The whole-unit line-plot view now requires integer-only data; a newly true `IntegerNumbers`
claim in a fractional dataset cannot authorize a whole-unit scale.

The initial production comparison retained all 1,547 normalized target IDs and label posting
sets and reported 2,022 → 2,030 routes, with 55 retained affected coarse laws unchanged. That
comparison established the implemented matching behavior and probability preservation, but did
not verify that every inherited capability fulfilled the requested task relation. The earlier
wording “eight truthful measurement routes” was incorrect and is superseded by the acceptance
findings below. The corrected production audit now verifies **2,024 routes**, retaining all
**1,547 target IDs and label posting sets**. Relative to the 2,022-route baseline, two unsupported
old word-problem routes are removed, four valid unlike-denominator routes are added, and the two
rectangle routes are rekeyed without changing their count. All **53 retained or rekeyed affected
routes** preserve their old coarse configuration distributions within absolute tolerance `1e-12`.
Unchanged-owner plan spaces remain equal apart from source provenance. These are source
matching/sampling results, not corrected artifact acceptance.

Separately, the shared sampler validates all **4,884 historical plans and receipts** unchanged.
Across **1,989 unique unweighted plans**, 9,945 old/new selection comparisons preserve receipts
and entropy consumption exactly. This legacy guarantee does not apply to the deliberately refined
profiles or new producer identities, whose new plans and fresh draws are intentional.

The initial source gates and focused tests passed, including a strict annotation audit of 5,497
source selections with zero strict failures and the existing 17 source/stored range advisories.
That audit's stored half still read the old 4,884-row generation. The following acceptance
findings demonstrate why label-set consistency and deterministic replay are necessary but
insufficient evidence for a replacement dataset.

### Acceptance findings and corrections

**Indistinguishable beakers crossed the train/validation boundary.** Generation `fe4086…`
contained one byte-identical Question image across the two splits. The native beaker observations
had the same values and multiplicities in different array orders. Those arrays produced distinct
raw payload fingerprints even though the view plotted the same histogram and asked the same
question. A raw-array permutation is not a new task for this owner.

Commit `736a4cc0` repairs content/task identity by sorting a copy of the observation numerators
for this payload family only. It retains multiplicities, denominator, unit, relation fields and
resolved view configuration. Native payload order, shuffling, solution addend order and entropy
consumption remain unchanged. A family-specific identity version invalidates the affected pair;
unrelated family hash inputs remain unchanged. Independent regressions verify actual Question
render equality, cross-split retry, no native mutation or extra entropy, and scoped graph
invalidation. The identity repair is committed and pushed. The corrected artifact checks below
confirm that the cross-split duplicate is gone.

**A true denominator label did not establish the target's operand relation.** A new
`CommonDenominator` word-problem route rendered `1½ + 1¾ = 3¼`; another rendered
`1¾ − 1⅛ = ⅝`. The annotations correctly included the actual unlike relation. However,
`HalfFractions`, `QuarterFractions` and related fixed-denominator leaves inherit
`CommonDenominator` in the pinned ontology, so ordinary capability matching admitted those
profiles for a target requiring common denominators in the principal operation.

The independent native-domain audit found six unsupported routes: two grade-four common-
denominator word-problem routes already existed in the baseline, and four were newly exposed
by complete measurement capabilities. Two of the new routes use extrema arithmetic such as
`1⅛ + 3`; there are not two fractional operands establishing the requested denominator relation.
The issue is target participation under
[TSPEC-13](../target-spec.md#tspec-13--labels-require-observable-classification-evidence), not a reason to
remove truthful measurement labels or alter the ontology.

The source admission repair now requires explicitly requested common/unlike/common-numerator
relations to hold for the required operand group throughout an admitted profile. The corrected
production audit confirms that all six unsupported routes are absent. Four new unlike-denominator
routes have valid native-domain witnesses and remain eligible. The 2,024-route result and 53
unchanged retained coarse laws above use a stable 705-file source closure. Global activation,
lens membership, ontology `0.37.0` and native sampling within retained coarse contexts remain
unchanged. Corrected artifact verification is recorded separately below.

The extrema guard runs in the first schema field so an invalid relation request fails before
consuming entropy. Equal unit weights retain the original 1:1 law. Valid planned choices,
configuration and PRNG states remain exact; direct entry retains its entropy count but may choose
the other unit for the same seed because alternatives are normalized. This is within the approved
fresh-draw migration, not a claim of direct same-seed configuration identity. Independent focused
admission and coarse-law verification passes 18 tests.

The first visual review inspected 58 unique native images in 30 Question/Solution cases,
including all eight initially added routes. It found no arithmetic or clipping/layout defect,
but exposed the admission mismatch. That report remains preserved as provisional evidence.
The final review below verifies removal of the six unsupported routes, the subsequent prism
instruction repair, and complete VQA/cache acceptance.

Evidence is in `temp/quantity-profile-repair/`: `before.json`,
`production-matching-coarse-law.md`, `production-matching-coarse-law.json`,
`initial-2030-production-matching-coarse-law.json`,
`coordinate-prism-implementation.md`, `weighted-foundation-review.json`,
`initial-fe4086-replay-acceptance.json`, `initial-fe4086-split-image-blocker.json`,
`assessed-relation-admission-before.json`, `identity-independent-review.json`, and
`visual-review-initial-fe4086/visual-review-report.json`. The initial comparator's passing replay
result is preserved as limited evidence; the independent image/target findings reject that artifact.

**The intended cube-face proof was not explicitly requested.** Intermediate `ded3b468…`
passed replay, image/split and annotation checks. A completed HIGH VQA review nevertheless
rejected `CommonNumerator` and `UnlikeDenominators` on the packing-explanation Question
`6.G.A.2-fractional-packing-product-connection~e01dbe25`. Its visible edges were `4/3`, `1`,
`2/3` and small-cube edge `1/3`. The question requested agreement between cube-count and physical
volume products, but did not explicitly require the cube-face intermediate. A valid answer could
use `24 × (1/3)³ = 8/9` without writing the unlike-denominator group `1/9 × 1/3`.
The approved profile included that group; hidden Solution work alone did not make it required.

Commit `9d1b5b76` repairs the observable instruction: calculate one small cube's face area,
then multiply that area by its edge length to find volume, showing both equations. The shared
fractional packing/count/model instruction and three minimal checklists now agree under
[IMPL-V11](../implementation-view.md#impl-v11--preserve-the-whole-matched-claim) and
[CHK-V6](../checklist-view.md#chk-v6--keep-one-minimal-observable-contract-per-view).
Question Mode still withholds results; Solution Mode already supplies the exact equations.
Formula-only and integer pixels remain unchanged. The final regeneration changes exactly six
images and twelve checklist cache identities from `ded3b468…`, while all mathematical payloads,
labels, profiles, raw plans/receipts, seeds, attempts and target associations remain identical.
The failed image was replaced and evaluated under its new identity, not retried unchanged.

## Corrected artifact verification — 2026-12-01

Final canonical generation
`2cc4bbf71f124ea3d396cd41a59dddffe3c4cc84436c7b6f3edd62119401f704`
is **accepted locally**, with **4,884 images: 3,982 train and 902 validation**. It supersedes
both rejected `fe4086…` and the offline-successful but VQA-failed `ded3b468…` intermediate.
`bc452675…` remains the frozen baseline used for the complete rollout comparison.

| Verification | Final result |
| --- | --- |
| Tests and generator coverage | The full 10,468-test / 1,112-file suite and all generator coverage thresholds pass before the final view-only instruction repair. That repair then passes 39 focused prism tests, typecheck and final production checks. |
| Production checks | All 1,547 targets pass; 5,409 source selections and 4,884 stored samples have zero strict annotation failures. The 17 existing range advisories remain. |
| Independent replay and quantities | All 4,884 rows replay; each of the 142 repaired contract rows belongs to its selected native partition and has the expected complete required-number claims. |
| Preservation | All 4,742 unaffected rows retain labels, mathematical/task fingerprints, seeds, prepared views and image bytes. Only reviewed source `inputHash` provenance refreshes are permitted for otherwise identical plans. |
| Matching and target evidence | 2,024 routes cover all 1,547 unchanged target sets. The 4,922 semantic references remove eight references from the two unsupported old routes and add eight references for the four valid new UnlikeDenominators routes. |
| Image and split checks | Zero image conflicts, cross-split image/native-content leaks or within-split native-task redundancies. The three original same-split image warning groups remain. |
| VQA and strict cache audit | All 4,884 rows have exact passing coverage; zero uncovered, failed, pending, stale, malformed, missing, duplicate or obsolete-module records and zero renderer/structure issues. |
| Local export | Union/index validation covers 1,547 label sets and 4,922 target-to-sample references. Revision `9d1b5b76` is a local source marker, not a published dataset release. |

New profiles and producer identities intentionally change draws in the repaired scope. Relative
to the frozen baseline, there are twelve added and twelve removed physical row keys: four each
are rectangle producer rekeys and eight each replace unsupported routes. Among retained keys,
99 label sets, 95 content/task fingerprints and 92 image identities change. These changes remain
within the authorized quantity owners; unchanged sampling laws do not imply unchanged examples.

The final visual review covers **54 unique native images**, including Question and Solution
for all four retained new UnlikeDenominators routes, all four images changed by the split/admission
corrections, and all six images changed by the prism instruction repair. Twenty-four representative
geometry images retain exact earlier visual evidence; four representative geometry images were
inspected again. All six rejected route/owner pairs are absent from stored matching and
primary/associated target references. No unresolved visual blocker remains. One unchanged tiling
Solution says “1 rows give”; its proof is correct. Representative review does not certify every image.

The exact cache contains **4,882 unique records in 186 files** for 4,884 physical rows. Relative
to the frozen baseline, **125 new keys** replace **125 removed obsolete keys**; **4,757 keys**
are reused. Every reused evaluation, review stage and timestamp is unchanged; only current
operational provenance is refreshed. Relative to the instruction checkpoint, twelve new keys
replace twelve obsolete keys, and all 4,870 retained records remain entirely unchanged.

All 125 new records pass: 121 at LOW and four after HIGH review. Their **1,349 label judgments
are all defendable**, with no new uncertain or rejected labels. The twelve final instruction/checklist
contexts pass ten at LOW and two at HIGH; all 131 judgments are defendable. Across the complete
cache, 4,742 records pass at LOW and 140 at HIGH (4,743 and 141 physical rows respectively).
The **66 rows / 70 uncertain judgments** are entirely unchanged reused baseline evidence and
retain the existing passing policy. The final split report has 129 of 412 labels without validation
samples; these held-out gaps remain a separate limitation. The 17 range advisories, three original
duplicate-image warning groups and 66/70 uncertainty counts are unchanged. Supplied-label VQA
does not prove that no finer label was omitted. Cache commit `603e4292` records the accepted judgments.

Evidence under `temp/quantity-profile-repair/`: `after-generation-acceptance.{json,md,log}`,
`full-coverage-corrected.log`, `production-check-accepted.log`, `image-audit-final.log`,
`vqa-accepted.log`, `vqa-accepted-report.md`, `cache-audit-final.log`,
`final-vqa-cache-audit.{json,log}`, `asset-index-validation-final.log`, and
`visual-review/visual-review-report.{json,md}`. The visual report retains exact sample keys and
image hashes. Intermediate evidence remains under `intermediate-ded3b468-acceptance.*`,
`instruction-before.json`, and the two earlier visual-review directories. Temporary evidence is
local; this committed record preserves its conclusions and limitations.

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
2. **Implemented and accepted locally:** approved quantity boundaries determine profiles and
   separate rectangle payloads. Native support, sampling, matching, final canonical generation,
   replay, image/split checks, VQA/cache and local exports pass above.

The approved scope includes the broader producer/projection changes. Their implementation
and preservation evidence have been verified against the agreed boundaries. The current ontology
and activation policy remain sufficient: no ontology additions were needed to distinguish a
required mathematical relation from incidental display context.

## Accepted quantity boundaries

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

These are owner-specific boundaries, not a new global rule that all fractions share one quantity
scope. Preserve current notation: coordinates explicitly print `n/1`, prism values with
denominator one print as integers, and rectangle products can retain unreduced `n/d` notation.
An improper fraction includes equality in the pinned definition. The implementation includes independent denominator and unit/non-unit claims;
for example, written `2/6` supplies `NonUnitFractions` and `SixthFractions`.

## Original diagnosis: two previously accepted examples

**Rectangle product construction.** The accepted Question
`5.NF.B.4b-represent-fraction-product~92df5607#fraction-rectangle-area#fractions-area-product-construction#train#question#inst:0`
has sides `4/3` and `2/6`, required product `8/18`, and lattice step `1/6`.
Its generator configuration is `areaJustification: fraction-side-product`.

Before: `FractionNumbers` supplies no precise claim about the concrete fraction forms.
The implemented construction contract supplies the exact set in the table above; remove
`FractionNumbers` only from the final annotation set. Keep the raw selection for routing.
Written notation and required evidence determine the claims, not a recursive payload scan.

The projection problem also occurs inside this same native configuration. An admitted
`7/6 × 8/6 = 56/36` candidate uses only improper fractions in area execution. Construction
also asks the learner to use lattice step `1/6`, so its complete set additionally includes a
proper unit-fraction claim. This is a supported-domain counterexample, not an accepted row.
The old shared generator configuration could not distinguish these assessed quantity sets;
the separate product and lattice contracts now do.

**Prism formula execution.** The accepted Question
`6.G.A.2-fractional-prism-formulas~82442d98#volume-rectangular-prism#volume-formula-execution#train#question#inst:0`
has given base area `9/4`, height `1`, and required volume `9/4`.
Its configuration is `numberDomain: fractional, relationProfile: base-area-formula`.

Before: `FractionNumbers`. The implemented formula contract supplies `ImproperFractions`, `QuarterFractions`
and `IntegerNumbers`. The hidden payload also contains cube edge `1/2`, face area
`1/4` and cube volume `1/8`; these do not justify adding a proper-fraction claim to this task.
The accepted Solution draw for the same route and configuration instead has base area `3/8`,
height `1/2` and volume `3/16`, requiring proper-fraction claims. Question and Solution use
separate draws here; the difference is mathematical, not caused by hiding an answer.

## Why a profile repair is necessary

Under [SPEC-G2](../spec-generator.md#spec-g2--the-schema-maps-to-abstract-mathematical-configuration-only)
and [SPEC-G3](../spec-generator.md#spec-g3--declare-the-area-and-scope-capabilities-the-math-produces),
a selected mathematical profile must establish its claims for every admitted draw and
compatible projection. Previously, coordinate radii/positions, rectangle side candidates and prism packing candidates
were sampled after the broad fraction configuration resolved. The new partitions establish the
complete claim set before that draw.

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

## Original sampling analysis and migration constraints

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

The original plan sampler chose retained assignments uniformly. Adding profiles changes
plans, variant receipts, possible matching capabilities and conditional candidate selection.
Choice entropy is separate from generator entropy, but keeping a seed does not preserve the
candidate selected from a newly filtered pool. Verify the complete matching diff before
promising unchanged route counts.

The implemented weighted profile selection and conditional sampling preserve native
probabilities. The approved migration uses fresh draws and new valid receipts for changed
profiles/producers; it does not migrate historical selected candidates. Existing replay validates
plan hashes and domains, so the old immutable generation remains the comparison baseline.
Keeping a numeric seed does not promise identical examples after a profile change.

## Historical scope of the 59 measurement repairs

Every supported noninteger `measurement-data` configuration guarantees an observation above
one with a fractional part; integer configurations must not gain `MixedNumbers`.
`measurement-extrema` always has such measurements and mixed extrema results.
`measurement-line-plot-problems` guarantees a mixed observation for every denominator
2/4/8 and every operation. This follows from the native construction, not only sampled rows.

All current compatible views use whole-plus-fraction rendering or require those measured
answers. At that checkpoint, the generator already owned the fraction/denominator family, so typed
generator inference supplied the bounded addition. [SPEC-12](../spec-general.md#spec-12--inferred-annotations-are-a-fallback-without-matching-capabilities)
allows this bounded fallback to preserve raw routing labels, capabilities, schema alternatives,
configuration, plan/receipt identities and entropy. The finalizer removes the broad ancestor
without changing selection.

The 59 rows comprise 15 final `FractionNumbers` replacements and 44 additions alongside
independent denominator descriptors. They do not exhaust the number-kind contract. For example,
the accepted line-plot subtraction `2 - 1 1/4 = 3/4` requires a proper result alongside mixed
inputs; other draws under the same denominator/operation configuration have mixed results.
Adding `MixedNumbers` is true in both cases but does not close that varying result claim.

## Remaining work and limitations

- Artifact acceptance for the approved quantity repair is complete. Publication was not requested
  or performed; local export verification does not create a dataset release.
- Review remaining range advisories and held-out coverage independently; do not silently make
  missing ranges strict or treat the existing uncertainty policy as semantic proof.
- Continue semantic audits beyond these repaired owner contracts. Structural validation, the
  earlier 59 additions and supplied-label VQA do not establish complete annotation of every lens.
- Classifier supervision/masking and measured fine-tuning outcomes remain a separate repository task.

Local audit evidence is retained under `temp/optional-lens-consolidation/` in
`fraction-gap-replay.json`, `fraction-gap-review.json`, `fraction-gap-review.md`, and
`geometry-fraction-contract-review.md`. The committed proposal records the conclusions because
those temporary files are not publication artifacts.
