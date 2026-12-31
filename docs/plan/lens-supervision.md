# Per-image lens supervision

[Issue #31](https://github.com/christian-bick/edugraph-dataset/issues/31) asks how
to penalize spurious dividend and divisor labels. **Activate all fourteen
lenses by default inside the [Area boundary](#agreed-coverage-rules).**
Only an explicit exemption can disable an absent lens in that domain.
The classifier scores each active lens against its complete gold set,
including an empty set, without a list of negative labels.

**Centralize the lens logic in the dataset and share its decisions with
the classifier.** Use a [single evaluation path](#one-policy-for-the-dataset-and-classifier)
for coverage, activation, audits and release. Removing redundant logic
and unnecessary special cases is part of completing #31.

The [twelve-lens audit](lens-supervision-audit.md) records the v0.40.0 baseline.
**Coverage rules are agreed for all fourteen lenses.** They include two new
division type lenses and seven [reference-frame triggers](#reference-frames).
The current [preview](#local-preview-evidence) builds the
[catalog](../../src/validation/label-lenses.ts) and exports
[per-image supervision](../../src/lib/lens-supervision-release.ts).
It still activates empty sets only for selected tasks. The domain-wide
default and the remaining gold repairs are planned changes.

## Status and next steps

The [pinned preview](#local-preview-evidence) contains 7,450 physical
images across CCSS and KMK. Of the 4,280 inside the Area boundary, 390
currently have all fourteen lenses active. The next implementation pass
must account for each inactive lens before the classifier can use the
new default.

| Work | Status | Next step |
| --- | --- | --- |
| [Ontology and catalog](#ontology-dependencies) | The pinned preview has 108 labels in fourteen families. Adding the ten-million upper bound alone gives 109 in the same fourteen families. | Pin the build containing ontology #128, verify the catalog changes and recheck the stable package before a tagged release. |
| [Activation and coverage](#agreed-coverage-rules) | The domain and positive dependencies are agreed. The preview still uses generator and view IDs. | Replace those checks with resolved Areas, annotations and ontology relationships. Audit the new decisions before export. |
| [Operand widths](operand-width-review.md) | All nine groups have agreed repairs for 282 flagged images. Related changes cover 22 decimal conversion stories, six coin additions and four [scientific unit conversions](#scientific-unit-conversions). | Implement the declarations and preserve the original draw probabilities. Verify both renderings independently. |
| [Division roles](#division-review-in-the-preview) | All 26 images missing both types under a division Area have an agreed treatment. Another 39 images need a division Area and role labels, including two [standing densities](#boarding-counts-and-standing-density). | Implement the agreed declarations and verify each role independently. |
| [Quantities and notation](#quantities-and-notation) | [Base coverage](#representation-and-base), [clocks and bars](#clock-hands-and-proportional-bars), [estimates](#mass-and-liquid-volume-estimates), [46 collection images](#sorting-comparison-and-conservation), [244 pictorial changes](#other-physical-representations) and all ten [transit images](#seat-occupancy) are agreed. | Apply these changes and [check for missing annotations](#checks-beyond-the-advisories) before treating absences as negatives. Leave ten frames and base-ten blocks unchanged. |
| [Numeric ranges](#numeric-ranges) | All 89 advisories have decisions. Exempt 60 and annotate 29, including [long multiplication](#long-multiplication-above-one-million). | Apply the four exemptions, remove four scientific conversion bounds and verify the five multiplication ranges. |
| [Reference frames](#reference-frames) | Seven triggers and the reviewed annotation edits are in the preview. | Retire the task-specific check, preserve justified positives and verify empty sets across the domain. |
| [Release contract](#4-export-and-verify-the-agreed-mask) | Catalog, per-image active IDs, audit and integrity checks exist. | Repeat the end-to-end checks with the final rules and hand over a local release sample. |

Counts describe the pinned preview and overlap. For example, the two
division comparisons are also in the 282. The 47 refinements of generic
widths are included in those 282. Review counts measure decisions to
check, including valid exemptions. The [implementation checklist](#work-in-order)
tracks the remaining edits and tests separately from the agreements.

## Implementation sequence

1. **Verify the ontology and the fourteen families.** Check membership
   and conflicts against the pinned preview. Add the ten-million upper
   bound to the existing range family.
2. **Centralize the decisions.** Compute activation and required coverage
   once from resolved Areas, annotations and ontology relationships.
   Compare the new decisions against the pinned images before enforcement.
3. **Repair the annotations.** Use direct arithmetic as the first end-to-end
   test. Update the generators, views and targets that supply the claims.
   Check for missing evidence, especially where no rule currently fires.
4. **Enforce and export.** Reject missing required claims and verify that
   extra predictions fail on active empty sets. Rebuild and audit both
   standards. Deliver the [local release sample and classifier fixtures](#4-export-and-verify-the-agreed-mask).

## Ontology dependencies

The first two changes are present in the [ontology source at d889ce35](https://github.com/christian-bick/edugraph-ontology/blob/d889ce35ee126f94ea49af0019d3e057dece129e/core-scopes-math.ttl)
and the [TypeScript preview 0.42.0-pre.2.d889ce35ee12](https://github.com/christian-bick/edugraph-ontology/releases/tag/preview-0.42.0-pre.2.d889ce35ee12).
The preview's generated Scope names, bundled relationships and decimal
definitions match the expected changes. The `edugraph-ts.tgz` SHA-256
matches the published digest
`72b26cc96526565d75fb7be64d0c1c61822068563d837265f462fe915822cac6`.
The package and lock now pin this preview and its integrity. Recheck these
definitions when adopting a stable ontology for a tagged release.

- [Ontology #125](https://github.com/christian-bick/edugraph-ontology/issues/125)
  provides `DividendNumberType` and `DivisorNumberType` under `ValueNumberType`.
  Each groups the integer, fraction and decimal types of one role. The two
  families exclude quotient, exponent and digit-count labels. The previous
  catalog treated the four existing role types as ordinary labels.
- [Ontology #126](https://github.com/christian-bick/edugraph-ontology/issues/126)
  provides `MultipleOperands` under `OperandCardinality`. It means two or more
  operand occurrences. `TwoOperands`, `ThreeOperands` and `FourOperands`
  specialize it. The source also provides `SingleOperand` for unary
  expressions. Both changes fit the existing count lens.
- The plan assumes [ontology #128](https://github.com/christian-bick/edugraph-ontology/issues/128)
  supplies `NumbersSmaller10000000` under `NumericRange`. It covers
  absolute values up to and including 10,000,000. The one-million bound
  implies the new bound. Keep only the tightest applicable upper bound
  in gold. The pinned preview above predates this change.

An in-memory projection with this one additional eligible Scope gives
21 members in `range` and 109 across the catalog. The other thirteen
families are unchanged. Compare the actual package against that projection
and account for any other ontology changes before updating the
[catalog test](../../src/lib/label-lens-release.test.ts).

## Why v0.40.0 missed the errors

[Dataset coverage](../../src/validation/label-dependencies.ts) determines which
annotations an author must supply. The v0.40.0 classifier contract activated
a lens from the presence of a gold member. That worked for a strictly required,
nonempty lens. It could not express an active lens with zero correct members.

Two real CCSS validation questions illustrate the distinction. The saved
Q4_K_M output contains `SingleDigitDivisor` on both. Both scored as exact
because the evaluator ignored the absent divisor lens.

| Task | Released width annotation | Desired behavior once the domain is complete |
| --- | --- | --- |
| [1 + 2](https://huggingface.co/datasets/christian-bick/edugraph-exercises/blob/v0.40.0-01/validation/arithmetic-ops-pairs/1-OA-C-6-fluency-ea8845c2_arithmetic-ops-pairs_operations-boxes_inst-0_mode-Q.png) | SingleDigitLargestOperand | The active divisor lens is empty. The extra divisor fails exact match. |
| [16 ÷ 4](https://huggingface.co/datasets/christian-bick/edugraph-exercises/blob/v0.40.0-01/validation/arithmetic-ops-pairs/3-OA-C-7-compute-within-100-8d00ae1e_arithmetic-ops-pairs_operations-vertical_inst-0_mode-Q.png) | TwoDigitLargestOperand | Require IntegerDividend, IntegerDivisor, TwoDigitDividend and SingleDigitDivisor. The predicted widths are correct. |

The shared width check accepts either existing annotation. Simply scoring both
roles on the current rows would penalize the correct division prediction too.
Complete both role types and their required widths before scoring all four
division lenses across the same direct arithmetic domain.

## Target contract

Decide activation for each rendering from its complete resolved Areas before
projection. Apply the same rule to every generator and view, including new ones.

1. Inside the boundary, start with the entire catalog. Remove only lenses
   covered by an explicit exemption for this rendering. Outside the boundary,
   start with no active lenses.
2. Always include every family supplied in the final gold, even outside the
   boundary or when an exemption permits omission. An exemption for one
   operand cannot suppress a known claim for another.
3. Use resolved Areas, annotations and ontology relationships for **positive
   dependencies only**. A trigger requires a member of a family. Missing
   required coverage fails validation before scoring. The generator and
   view declare the actual members. Check these against the selected
   configuration and learner action. Generator IDs, view IDs and predictions
   never influence activation.

Record required coverage and scoring separately. For example,
`ScientificExponentNotation` disables the range lens when no range
is supplied. For division, it only waives the automatic two-type
requirement. A quotient of two scientific operands keeps all four role
sets active and empty. Ordinary operands still contribute their labels.

| Lens active? | Explicit members in gold | Training and scored evaluation |
| --- | --- | --- |
| Yes | One or more | Compare the exact set. Missing or extra members are errors. |
| Yes | None | Every prediction in that lens is an error. |
| No | None | Ignore the lens for that image. |
| No | One or more | Invalid export. Supplied lenses always remain active. |

**An active lens with no gold members is the negative case.** It needs no
additional evidence or rule. The absence of a positive trigger still allows
a justified annotation. For example, a multiplication with no division
labels rejects every dividend and divisor prediction. A task with a
justified frame scores that frame even if no shared frame trigger fires.

Keep checks for contradictory labels and invalid Area provenance. Investigate
specific evidence of missing gold before export. An empty set alone is no
reason to flag a rendering for review.

For each catalog lens, a consumer can reconstruct the three states in #31.
A supplied member means `observed`. An active lens with no members means
`inapplicable`. An inactive lens with no members means `unobserved`.
Reject any export that leaves a supplied member inactive.

## One policy for the dataset and classifier

Follow the [module boundaries](../harness/module-dependencies.md) and
the [labelling review](half-time-review/02-labelling-rollout.md).
Keep each responsibility small and give each rule one owner.

1. **Declare once.** Keep family membership and conflicts in the
   [catalog](../../src/validation/label-lenses.ts), positive requirements
   in the [dependency graph](../../src/validation/label-dependencies.ts)
   and the domain and exemptions in the [activation policy](../../src/validation/label-dependency-activation.ts).
   Generators and views supply the exact claims their tasks justify.
2. **Evaluate once per rendering.** Use the existing
   [coverage evaluator](../../src/lib/label-dependency-coverage.ts) as
   the shared entry point. Return the decision, supporting rules and
   any applicable exemption for each lens. Derive validation findings,
   audit rows and exported active IDs from that result. Rename the
   [registry lookup](../../src/lib/label-lenses.ts) from `activeLensIds`
   to `suppliedLensIds`. Only the evaluator determines activation.
   Preserve selection replay, concrete-member checks and provenance
   validation.
3. **Share the decisions.** Use the [versioned release files](../harness/release.md#per-image-lens-supervision)
   as the interface to classification. Join `lens-supervision.json`
   to explicit gold by `(split, file_name)` and use `label-lenses.json`
   for membership and conflicts. The classifier currently derives
   activation from gold in `LensCatalog.active_lenses`. For the new
   contract, make training loss, scored evaluation and diagnostics
   use the same released active IDs through one mask function.
   Keep ordinary supervision for labels outside the catalog. For a new
   release, reject missing or mismatched supervision. Preserve the old
   gold-based behavior only for releases using the earlier contract.
4. **Remove redundant code.** Delete generator and view selector tables,
   the [parallel obligation checks](../../src/lib/lens-applicability.ts),
   explicit empty rules, duplicate passes and rule reconstruction from
   [formatted strings](../../src/lib/lens-supervision.ts) as the shared
   checks replace them. Remove unused wrappers, obsolete migration
   branches and tests tied solely to deleted implementation details.
   Keep tests for observable behavior, edge cases and release compatibility.
   Add no second policy in Python, per-task overrides or parallel registry.

The handover is complete when a consumer can reproduce the expected
training and scoring masks from the public files and shared fixtures
alone. Test an extra divisor on an addition, a real division, an explicit
exemption and an outside-domain positive. Verify identical decisions for
identical evidence under different generator and view IDs. An unseen
image has no released gold or active IDs. Keep raw predictions available
and treat inference filtering as a separate classifier decision.

## Agreed coverage rules

Apply the [Area boundary](../../src/validation/label-dependency-activation.ts)
to each rendering. At least one resolved Area must be within Arithmetic or
IntuitiveMathematics. All must be within those branches or FormalMathematics.
An accompanying Equation is allowed. FormalMathematics alone does not qualify.
Outside the boundary, retain supervision for every supplied family.

Record the rule and evidence for each exemption. A known fractional operand,
for example, exempts only its integer width. An unknown generator or an
omitted label cannot establish an exemption. Always check supplied labels for
precision and conflicts. For mixed tasks, verify each expression and operand role
before combining claims. Apply the existing [SPEC-13 projection](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence)
to the final set. Remove duplicates and supplied specialization ancestors.
Keep the per-expression evidence in the audit so a more specific label
elsewhere in the image cannot hide a missing claim.

### Retire explicit empty rules

When domain-wide activation lands, remove the `empty` obligations from the
[applicability evaluator](../../src/lib/lens-applicability.ts) and the
corresponding activation branch in the [coverage evaluator](../../src/lib/label-dependency-coverage.ts).
This retires `LD-BARE-01`, `LD-NO-DIVISION-01`, `LD-COMPARISON-01`,
`LD-REWRITE-01`, `LD-FRACTION-MODEL-01`, `LD-SCORE-01` and `LD-QUALITATIVE-01`
together. Review positive requirements in the same branches independently.

The seven rules currently account for 8,206 active empty sets on 1,906
preview images, including 306 empty frame sets under `LD-BARE-01`. Use these
as regression cases for scoring against unchanged gold. Check what each
exercise actually emits in generator and view tests. Adding a prediction
tests scoring. Adding an annotation changes the gold itself.

### Replace LD-PAIR-01 with family coverage

Remove all four `LD-PAIR-01` requirements from the
[applicability evaluator](../../src/lib/lens-applicability.ts). Use the
[shared dependencies](../../src/validation/label-dependencies.ts) below
within the Area boundary. A coverage check requires a choice from a family.
The exercise determines which members are correct.

| Evidence | Required family | Decision |
| --- | --- | --- |
| An arithmetic operation | `OperandCardinality` | Keep `LD-OPERANDS-01`. A single operation Area can describe expressions with several operands. Add no `SingleStep` test for `TwoOperands`. |
| Arithmetic or another existing numeric trigger | `NumericSpace` | Keep `LD-NUM-01`. Integer, decimal and fraction tasks can share the same operation. |
| `IntegerNumbers` | `NumberRepresentation` | Require at least one applicable representation. Include all forms that communicate a task quantity. |
| `ArabicNumerals`, `RodNumerals`, `ScientificExponentNotation` or `BaseTenBlocks` | `NumericBase` | Keep `LD-POSITIONAL-01`, including its PlaceValue and DecimalNotation Area triggers. Retain the independent `LD-DECIMAL-01` check. |

For example, an integer shown with Arabic digits needs a representation
and a base. The digits trigger the base requirement even if the quantity
is fractional. A comparison using only groups of objects needs a
representation and has an active, empty base lens. Roman numerals alone
also have no positional base. A mixed display still requires a base for
any positional form.

Keep the existing `TwoOperands`, `IntegerNumbers`, `ArabicNumerals` and
`Base10` declarations wherever the task supports them. `LD-SELECTION-01`
checks that the final annotations retain selected claims. Verify the
specific members in generator and view tests. A dependency can detect a
missing family even when the original selection omitted it. The integer
alone cannot establish which representations the task uses.

In the pinned preview, `LD-PAIR-01` checks 1,226 images for operand count,
832 for integer kind and 306 for Arabic numerals and base ten. Of 3,571
eligible images carrying `IntegerNumbers`, 56 lack a representation. Those
56 and 36 additional images with only `PhysicalNumbers` lack a base.
Including the required solution in both modes gives [46 missing base
annotations and 46 valid empty sets](#representation-and-base).

### Quantities and notation

| Lens | Required coverage and exemptions |
| --- | --- |
| `numberKind` | Cover all task-relevant number kinds and applicable refinements, including fractions and decimals. A purely qualitative task with no mathematical quantities has an empty set. |
| `numberRepresentation` | Include every form that communicates a task quantity in the prompt or required solution, even when the question hides the answer or interpreting the form is incidental to the objective. Ignore identifiers and decorative numbers. |
| `base` | Annotate ordinary Hindu-Arabic numerals with `Base10` unless another base is indicated, including single digits. Include every applicable base in mixed tasks. No applicable base gives an empty set. |
| `range` | Apply the [range exemptions](#numeric-ranges) for scientific notation, irrational numbers, exponent laws and complex numbers. Keep `LD-ALGEBRA-RANGE-01` for algebra and variables. Otherwise use the tightest supported inclusive upper bound on absolute values and strongest informative lower bound across assessed inputs, necessary intermediates and required results, including hidden results. [Long multiplication](#long-multiplication-above-one-million) stays active. |
| `sign` | Require exactly one of `NumbersWithNegatives` and `NumbersWithoutNegatives` for a numeric task, including negative inputs, exponents, necessary intermediates and hidden results. Keep LD-ALGEBRA-POLARITY-01. |
| `zero` | Require exactly one of `NumbersWithZero` and `NumbersWithoutZero` over the same quantities and with the same exemption. Count zero as a value. A zero digit in 10 does not qualify. Include a remainder only when assessed. |

Purely qualitative tasks with no applicable quantities have empty numeric
sets. A generic parent alone cannot satisfy a concrete sign or zero requirement.
Use generator evidence for hidden quantities. The validator need not solve
arbitrary equations to establish a range.

### Operand count and widths

Remove `LD-EXPRESSION-01` from the [applicability evaluator](../../src/lib/lens-applicability.ts).
`LD-OPERANDS-01` requires a member of `OperandCardinality` from the resolved
operation. The seven affected generators declare the actual count.
`LD-SELECTION-01` checks that the final annotations retain it. Keep the
operand extrema and division checks in the same branch independent of
this change.

- **`operandCount`** covers each assessed expression. Count explicit operand
  occurrences across nested operations, including repeated values, unknown
  operands and exponents. A fraction used as one quantity counts once. Exclude
  the expression's result, composite intermediates and repeated solution steps.
  Use `SingleOperand` when a unary operation acts on one explicit operand,
  such as √25. A standalone value has no operation. Use the exact count for
  two through four, then `MultipleOperands` for five or more while four is
  the largest exact label. Pure comparisons have an empty set. A symbolic
  operand can still be counted.
- **`smallestOperandDigits` and `largestOperandDigits`** are independently
  required for every applicable integer expression, including division. Pick
  the smallest and largest operands by absolute value. Exclude results and
  intermediate values within an expression. When a learner must complete
  a separate [strategy step](operand-width-review.md#4-strategy-steps),
  count its operands independently, including a previous result used as
  an input. For [number patterns](operand-width-review.md#5-number-patterns),
  include the calculation for the missing term and any property equation
  the learner must explain. Other sequence terms still inform numeric
  range. Combine distinct widths across assessed equations. A worked step
  shown only to explain a solution adds no widths.
  Exempt expressions with fractional, decimal, mixed
  or symbolic operands where integer widths are undefined. A pure comparison
  or other task with no assessed operation has two empty sets.
- **All four width lenses** count digits of the absolute integer, ignoring
  signs and leading zeros. Zero has one digit. Use the most precise available
  label. Fall back to the corresponding `MultipleDigit…` label beyond the
  last exact width. In the baseline, the largest operand and dividend have
  exact labels through four digits. The smallest operand and divisor have
  exact labels through three. One role cannot satisfy another role's requirement.

### Require both operand widths

Replace the generator and view checks in `LD-EXTREMA-01` with a shared
positive dependency inside the Area boundary. Require both inputs below.

1. A member of `OperandCardinality` is present.
2. The existing [integer-kind condition](../../src/validation/label-dependencies.ts)
   holds. After ignoring the `DecimalNumbers` branch, at least one
   `NumericSpace` member remains and every remaining member belongs to
   `IntegerNumbers`. A mixed integer and fraction task fails this condition.

Require at least one member of **each** family, `SmallestOperandDigitCount`
and `LargestOperandDigitCount`. Apply `LD-SYMBOLIC-WIDTH-01` to both checks.
Do not require a particular operation Area or look for a width to trigger
its own coverage. This includes partitive and quotative division. Keep
count coverage independent so dropping count and widths together still
fails wherever the count is required.

Check each family separately. The broader `LD-OPERANDS-02` accepts any
operand width. In 386 preview images that check still passed after both
extrema were removed because a dividend or divisor width remained. Several
assessed expressions can justify several widths in the same family.

The [operand width review](operand-width-review.md) records agreed
repairs for the 282 preview images that supply only one family. Implement
the nine groups before enforcing the new dependency. Keep the exact
labels in the task declarations.

### Division types and widths

Within the Area boundary, make `LD-DIVISION-01` a [shared positive
dependency](../../src/validation/label-dependencies.ts). **Any one** of
the six resolved Areas below independently requires a member of each
family, `DividendNumberType` and `DivisorNumberType`, subject to the
role-specific exemptions below and the [scientific notation rule](#scientific-notation).
This holds alongside other operations and
even when the final labels omit the triggering Area. The generator and
view determine the concrete members.

| Resolved Area | Eligible preview images | Both types supplied |
| --- | ---: | ---: |
| `Division` | 544 | 518 |
| `DivisionKnownFactDerivation` | 24 | 24 |
| `PartitiveDivision` | 18 | 18 |
| `QuotativeDivision` | 18 | 18 |
| `DivisionPartialQuotients` | 6 | 6 |
| `DivisionStandardAlgorithm` | 10 | 10 |
| **Total** | **620** | **594** |

All 26 preview images missing both types carry `Division`. Reconcile them
with the content repairs and exemptions below. For example, the
[symbolic quotient](#symbolic-quotients-in-expression-classification)
still requires the known dividend type. If the task assesses no division,
correct the Area at its source as in [fraction product case B](#agreed-follow-up-for-fraction-products).

Use the original operands of the assessed division. Exclude partial
dividends produced solely by executing an algorithm.

| Lens | Coverage for each assessed division |
| --- | --- |
| `dividendType` | Require the concrete form of the quantity being divided, one of `IntegerDividend`, `FractionDividend` or `DecimalDividend` whenever expressible. |
| `divisorType` | Independently require the concrete form of the quantity dividing it, one of `IntegerDivisor`, `FractionDivisor` or `DecimalDivisor` whenever expressible. |
| `dividendDigits` | `IntegerDividend` requires at least one member of `DividendDigitCount`. Exempt a fractional, decimal or undetermined dividend. |
| `divisorDigits` | `IntegerDivisor` requires at least one member of `DivisorDigitCount`. Exempt a fractional, decimal or undetermined divisor. |

Keep both checks from `LD-INTEGER-ROLE-01` as **independent positive
dependencies**. Within the Area boundary each integer role alone triggers
its own width requirement, even if the other operand is symbolic. An
integer-only division requires both types and therefore both widths.
Use separate rule IDs in the [dependency graph](../../src/validation/label-dependencies.ts)
because the [compiler](../../src/lib/label-dependencies.ts) groups alternatives
with the same ID and requires identical outputs.

For a task with **no assessed division**, all four sets are active and empty.
For division, use the displayed operand form. Whole-valued decimals such
as 3.0 have a decimal role type. Their integer value alone cannot trigger
an integer width. Check the form of a computed operand using the task data.
For symbolic or undetermined values, exempt only the affected role where its
type or width cannot be established. For several divisions, collect the
distinct labels for each role across the operations. Enforce consistency per
operation so legitimately different types can coexist in a rendering.

A missing expressible type is a validation failure even when both types
are absent. Trigger that check independently of the supplied role labels and
widths. Mixed number-kind labels alone cannot assign the roles. Use the
generator's operands to verify which type goes where and the exact width.
An untyped mixed case cannot trigger an inferred integer width safely.
Repair the missing type first. Preserve existing positive widths on exempt
cases and check that they are justified.

Remove `LD-MEASURE-DIVISION-01` when the shared `LD-DIVISION-01` dependency
lands. Same-unit measurement divisions follow the same rules as every
other division. The [measurement generator](../../src/generators/measurement/measurement-word-problems/operation-labels.ts)
chooses a group count from two to six and declares `IntegerDivisor` and
`SingleDigitDivisor`. Verify those exact choices in its tests.

In the table, **Exempt** means ignore the absent family for that role.
**Empty** means reject predictions in that active family. When several
operations share an image, any supplied member keeps its family active.

| Task | Dividend type | Divisor type | Dividend width | Divisor width |
| --- | --- | --- | --- | --- |
| 16 ÷ 4 | IntegerDividend | IntegerDivisor | TwoDigitDividend | SingleDigitDivisor |
| 12 ÷ ½ | IntegerDividend | FractionDivisor | TwoDigitDividend | Exempt |
| ½ ÷ 12 | FractionDividend | IntegerDivisor | Exempt | TwoDigitDivisor |
| 1.5 ÷ 3 | DecimalDividend | IntegerDivisor | Exempt | SingleDigitDivisor |
| 3.0 ÷ 2 | DecimalDividend | IntegerDivisor | Exempt | SingleDigitDivisor |
| 3 ÷ 1.5 | IntegerDividend | DecimalDivisor | SingleDigitDividend | Exempt |
| x ÷ 12 | Exempt | IntegerDivisor | Exempt | TwoDigitDivisor |
| 12 ÷ x | IntegerDividend | Exempt | TwoDigitDividend | Exempt |
| (8 + 4) ÷ 3 | IntegerDividend | IntegerDivisor | TwoDigitDividend | SingleDigitDivisor |
| 12 × 3 | Empty | Empty | Empty | Empty |

The compound example uses 12 as the quantity being divided. Its general
operand count and extrema still use 8, 4 and 3.

### Reference frames

For `referenceFrames`, require exactly one concrete member when other
annotations or an authored task establish that the learner must use a
reference. Keep LD-FRAME-CONFLICT-01. The parent
`ReferenceFrameComplexity` cannot meet the requirement.

| Evidence in the task | Outcome |
| --- | --- |
| Interpret quantities against one shared whole, scale, baseline or coordinate system | `SingleFrameOfReference` |
| Relate different wholes, measurement scales, percentage bases or coordinate systems | `MultipleFramesOfReference` |
| The task requires no reference, including an incidental running score | Active empty. Reject either prediction. |
| Applicability is unresolved and no member is supplied | Flag the missing evidence for review and resolve it before export. |

The [seven shared presence rules](reference-frames.md#shared-presence-rules)
cover reference-based fraction comparisons, common-numerator or
common-denominator comparisons, number lines, Cartesian coordinates,
spatial position, unit conversions or scale relations, and percentage rates.
Any one trigger requires a frame. Determine the correct member from the
actual task, separately for the question and solution.

Remove both `LD-SAME-WHOLE-01` checks from the [applicability evaluator](../../src/lib/lens-applicability.ts).
Keep all 50 affected `SingleFrameOfReference` annotations in the preview.
`LD-FRAME-01` independently requires a frame on 16 fraction comparisons.
The [same-whole tasks](reference-frames.md#same-whole-requirements) account
for the other 34. Preserve the target and view declarations that establish
their shared whole. A visual fraction model or a meter scale with decimal
equivalence alone supplies insufficient evidence to require a frame. The
frame lens remains active throughout the domain even when no trigger fires.

The v0.40.0 baseline has 164 in-domain positives. Keep 106 and
[remove 58](reference-frames.md#agreed-removals) in the five reviewed groups.
The seven rules cover 466 renderings, including 72 already labeled.
Supply the missing 394 for **500 expected in-domain positives** including
the 34 task-specific requirements. Preserve all 52 outside positives.
The [configuration inventory](reference-frames.md#reading-the-configuration-inventory)
separates these decisions from the exploratory audit.

## Implementation and verification

The [pinned preview](#ontology-dependencies) has 108 eligible members in
fourteen disjoint families, before adding the ten-million upper bound.
The [task rules](../../src/validation/lens-supervision.ts) identify reviewed
contexts. On the v0.40.0 baseline all 7,396 stored renderings retained every
selected lens claim, allowing a more specific annotation to replace a parent.
LD-SELECTION-01 now checks that invariant against the recorded choices. It
catches joint omissions even when no related final label remains to trigger a
dependency. It cannot establish claims missing from the authored choices
themselves. Check required positives independently against the task.

The [public-file test](../../src/lib/lens-supervision-release.test.ts) scores
the two examples from the catalog, explicit gold and per-image mask alone.
Adding a one-digit divisor to the sum fails. The complete division passes,
and dropping its dividend type fails independently of its widths.

### Local preview evidence

These counts use the [evidence pin](../../data/release/shared-evidence.sha256)
and the local audit from commit `b262b109`. They precede the domain-wide
default. The [coverage evaluator](../../src/lib/label-dependency-coverage.ts) starts with
supplied families and adds empty sets only for matching task rules. In the
preview, 4,280 images meet the Area boundary. Only 390 have all fourteen
lenses active. Of the 3,890 with at least one inactive lens, 1,830 have
all four division lenses inactive and 48 have no active lens at all.
These counts include genuine exemptions.
Use the audit to distinguish them from missing annotations and empty sets.

The regenerated preview has 7,450 physical images, 6,076 in training and
1,374 in validation. The mask audit found zero invalid rows. The direct
boxes and vertical calculation cohort now contains 116 non-divisions and
20 divisions. All 136 have both operand extrema. All four division families
are active on every one of these images, with empty gold on each non-division.

The 58 reviewed frame removals are supervised empty. Injecting either
frame fails on each rendering. There are 394 added frames on matching
sample keys and two on a new fraction division question and solution.
Across the union this gives 554 supplied frames, 440 supervised empty sets
and 6,456 unobserved frames. Of those unobserved frames, 3,118 are outside
the boundary and 3,338 are inside. Recheck the latter for required positives
and score the remaining valid empty sets. The release audit counts each
physical image once even when both standards use it.

The [draw lock](../../data/release/draw-lock.json) reproduces the
[candidate pin](../../data/release/shared-evidence.sha256) for 3,068 paths.
Both offline audits found a passing review for every physical image.
The 2,811 additional judgments cover 981 new images and 1,830 images with
changed QA inputs. The split reports found no cross-split leakage or within-split
redundancy. One CCSS mass-estimation solution changed its seed when duplicate
exhaustion triggered the existing question-reuse fallback.

The preview passed the repository checks with evidence and both strict
dependency audits. A combined test run timed out in several suites.
All 427 tests in the targeted rerun passed. Repeat the full suite and
the release checks after implementing the agreed rules. The 2,811
reviews above cover the pinned preview. Recompute the review list from
the final images and QA inputs.

### Division review in the preview

The [six Area triggers](#division-types-and-widths) cover 620 images.
Of those, 594 supply both role types. The remaining 26 split as follows.
Each count covers physical images in the preview.

| Task | Images | Treatment |
| --- | ---: | --- |
| [Multiplicative comparisons](#agreed-follow-up-for-multiplicative-comparisons) | 2 | Select the unknown before declaring the divisor and widths. |
| [Fraction products](#agreed-follow-up-for-fraction-products) | 4 | Cover both division orders on two partition images. Remove the division Area from two story-creation images. |
| [Contextual rational quotients](#agreed-follow-up-for-contextual-rational-quotients) | 2 | Use the displayed change and elapsed time. |
| [Unit quotients](#agreed-follow-up-for-unit-quotients) | 2 | Classify the numerical coefficients before unit cancellation. |
| [Expression classification](#symbolic-quotients-in-expression-classification) | 4 | Apply ordinary role checks on two numeric images. On two symbolic images, require the known dividend and exempt the unknown divisor. |
| [Scientific notation](#scientific-notation) | 10 | Keep scientific roles active and empty. Supply ordinary roles on four mixed calculations and two magnitude comparisons. |
| [Rational properties](#rational-properties) | 2 | Use `FractionDividend` for the grouped sum and type the original divisor before taking its reciprocal. |

Another 39 images have agreed repairs for a missing division Area. The
[conversion stories](operand-width-review.md#conversion-stories) account
for 23 of them, nine in the 282 width cases and fourteen among the 22
additional decimal stories. Two are [scientific unit conversions](#scientific-unit-conversions),
eight assess [spatial density](#spatial-density), four assess
[seat occupancy](#seat-occupancy) and two assess
[standing density](#boarding-counts-and-standing-density).

### Seat occupancy

For the four [N-Q.A.2](../../src/spec/ccss/highschool-n-q.ts) occupancy
images, retain both ratio interpretation Areas. The [worked definition](../../src/visuals/views/measurement/model-quantity-definition/view.tsx)
divides occupied seats by usable seats. Add `Area.Division`, `TwoOperands`,
`IntegerDividend` and `IntegerDivisor`. Count the original seats for
both role widths and both operand extrema. All four pinned examples
have two-digit operands. Reducing the fraction adds no second division.

Add `ArabicNumerals`, `Base10` and `IntegerNumbers`. Use the
[number quantity helper](../../src/lib/fraction-claims.ts) for the reduced
answer. For example, `11/22 = 1/2` gives `UnitFractions` and `HalfFractions`.
For `14/21 = 2/3` use `NonUnitFractions` and `ThirdFractions`. Project away
the redundant `ProperFractions` ancestor. Keep the existing sign and zero
labels in both modes.

Preserve all 30 equally likely [seat-count combinations](../../src/generators/measurement/operational-quantity-contexts/generator.ts).
Only `7/14`, `8/16` and `9/18` have a single-digit dividend and smallest
operand. The divisor and largest operand always have two digits. Select
the ranges and fraction labels together with these widths.

### Boarding counts and standing density

These six [transit images](../../src/visuals/views/measurement/model-quantity-definition/view.tsx)
share the seat-occupancy generator. Their current Areas do not trigger
`LD-NUM-01`, so they are additional to the 89 range advisories. Keep
`OperationalQuantityDefinition`, `ConceptSpecification` and
`RelevanceEvaluation`. Add `IntegerNumbers`, `ArabicNumerals`, `Base10`,
`NumbersWithoutNegatives`, `NumbersWithoutZero` and `TwoOperands` in both
modes. The survey window determines which records qualify. Its times do
not enter the calculations or determine numeric bounds.

**Boarding counts.** Add `Area.Addition`. Use both door entry counts
for the operand widths and include their sum in the range. Exits measure
passengers leaving and do not contribute even when smaller than both
entry counts. Keep all four division lenses active and empty.

| Pinned calculation | Smallest and largest operand digits | Range labels |
| --- | --- | --- |
| 8 + 4 = 12 | 1 and 1 | `NumbersSmaller20` |
| 12 + 12 = 24 | 2 and 2 | `NumbersLarger10`, `NumbersSmaller100` |
| 5 + 10 = 15 | 1 and 2 | `NumbersLarger5`, `NumbersSmaller20` |
| 15 + 12 = 27 | 2 and 2 | `NumbersLarger10`, `NumbersSmaller100` |

**Standing density.** Keep `UnitDimensionality` for the derivation of
passengers per square metre. Add `Area.Multiplication`, `Area.Division`
and `MultiStep`. Use the rectangular dimensions to calculate the usable
area, then divide the standing count by that area. Keep this as a measure
definition without a separate geometry objective or `AreaCalculation`
claim. Exclude passengers seated outside the zone. The square in m²
describes the unit and adds no operand.

Both images require `NumbersSmaller100`, `IntegerDividend`,
`TwoDigitDividend` and `IntegerDivisor`. Each calculation has two
operands. Combine the widths from both calculations.

- For 5 × 3 = 15 and 45 ÷ 15 = 3, use `TwoDigitDivisor` and both
  one- and two-digit widths for each operand extremum.
- For 3 × 3 = 9 and 36 ÷ 9 = 4, use `SingleDigitDivisor`, a one-digit
  smallest operand and both one- and two-digit largest widths.

The in-memory [generator schema](../../src/generators/measurement/operational-quantity-contexts/spec.ts)
trial preserved all three CCSS matches. Keep the 240 entry pairs, 30 seat
combinations and 24 standing-zone combinations equally likely within
each measure. These give 11, seven and four distinct label sets respectively.
Preserve the independent station, time and irrelevant passenger draws.
Adapt the [schema test](../../src/generators/measurement/operational-quantity-contexts/spec.test.ts)
to verify that each target admits only its own measure and all of that
measure's valid alternatives.

### Spatial density

All eight [G-MG.A.2 images](../../src/spec/ccss/highschool-g-mg.ts) require
two calculations. Keep `UnitDimensionality` and `ProportionalScaling`.
Add `Area.Division`, `Area.Multiplication`, `MultiStep` and `TwoOperands`
to the [generator declarations](../../src/generators/measurement/spatial-density-relations/spec.ts).
Use both calculations in question and solution mode.

1. Divide the measured amount by the original area or volume. Declare
   `IntegerDividend`, `IntegerDivisor`, both role widths and both operand
   extrema. Compare the operands by magnitude. In 180 supported draws
   the dividend is smaller than the divisor.
2. Multiply the density by the second area or volume. A fraction is one
   operand. Add this calculation's extrema only for whole-number densities
   (five pinned images). Keep the first calculation's widths in every case.
   The [unit cancellation](../../src/visuals/views/geometry/spatial-density-model/view.tsx)
   adds no further operation.

For example, `9,600 ÷ 30 = 320` and `320 × 40 = 12,800` require
`FourDigitDividend`, `TwoDigitDivisor`, `TwoDigitSmallestOperand`,
`FourDigitLargestOperand` and `ThreeDigitLargestOperand`. The final
estimate contributes to the [range](#numeric-ranges) only.

Preserve the [generator's](../../src/generators/measurement/spatial-density-relations/generator.ts)
1,500 imperial-area draws and 1,600 draws for each of the other three
profiles. Weight joint range and width choices by their original draw
counts within each profile. The in-memory check covered all 6,300 draws
and preserved the four CCSS matches and zero KMK matches. Twenty draws
have a five-digit dividend. Use `MultipleDigitDividend` and the generic
largest width for that step. In twelve of these draws a more specific
largest width from the multiplication removes the generic ancestor
during final projection. Verify both steps before projection.

### Agreed follow-up for multiplicative comparisons

The current preview has six images from `multiplicative-comparison`. Four
assess multiplication and two assess division. Keep the existing operation
Areas and `TwoOperands`. The [generator](../../src/generators/arithmetic/multiplicative-comparison/spec.ts)
will select the unknown quantity before resolving the width labels. Preserve
the current equal probability of asking for the reference quantity or the
scale factor in division stories. The [view](../../src/visuals/views/operations/multiplicative-comparison-presentation.ts)
will display that choice without drawing again.

Require both operand extrema for the assessed operation. A multiplication
has four active, empty division lenses. A division requires `IntegerDividend`,
`IntegerDivisor` and both exact role widths. The same comparison can yield
`20 ÷ 2` or `20 ÷ 10`. Both have a two-digit dividend and largest operand.
The divisor and smallest operand change together from one to two digits.

Test both orientations, joint omissions and spurious division labels on
multiplication. Regenerate and validate the affected samples when implementing
the agreed changes. This decision needs no new ontology entities or targets.

### Agreed follow-up for fraction products

Use the operation the learner must explain, represent or perform. An
equal-parts model alone does not establish an assessed division. Apply the
same rule to questions and solutions in the [three fraction-product tasks](../../src/visuals/views/fractions/fraction-product-view.tsx).

| Case | Learner action | Division supervision |
| --- | --- | --- |
| A · 5.NF.B.4a, partition interpretation | Explain both calculation orders for `(a/b) × q`. | Keep `Area.Division`. Cover both `q ÷ b` and `(a × q) ÷ b`. |
| B · 5.NF.B.4a, story creation | Write a story for the product that preserves the equal pieces and selected parts. | Remove `Area.Division`. All four division lenses are active and empty. |
| C · 5.NF.B.6, word problems | Solve a fraction or mixed-number multiplication story using a model and equation. | Keep `Area.Division` absent. All four division lenses are active and empty. |

For A, collect the dividend types and applicable widths of both `q` and
`a × q` in their displayed forms. For example, `13/5 × 5` uses dividends 5 and
65, so require both `SingleDigitDividend` and `TwoDigitDividend` alongside
`IntegerDividend`. The denominator in this task always requires
`IntegerDivisor` and `SingleDigitDivisor`.

For B, change the [story target](../../src/spec/ccss/grade-05.ts) and its
[generator profiles](../../src/generators/fraction/fraction-product-number-profiles.ts)
together. Separate the relation and derivation profiles so A keeps its
division claim. Preserve `Multiplication`, `EqualShares`, `FractionNumbers`,
both fraction interpretation Areas and `TextualArticulation` on B.

Verify that all four CCSS paths and the shared KMK interpretation task
still match. Check both modes for missing roles in A and spurious roles in
B and C. Update the story target ID in the contract tests and revalidate
the affected evidence. The dry run preserved all 3,055 CCSS and 664 KMK
matches. The new story target changes its seed. Guaranteeing whole and
fractional values of `q` in each release is a separate sampling question
outside #31.

### Agreed follow-up for contextual rational quotients

Keep `Area.Division` for 7.NS.A.2b. The learner writes a situation for a
given equation and explains the quotient, including its sign and units.
Interpreting the supplied quotient assesses division even when the answer
is already visible. In both modes the change is the dividend and the
elapsed time is the divisor.

Use the [displayed numerals](../../src/visuals/views/numbers/rational-operation-context-interpretation/view.tsx)
to determine the two role types. The [generator](../../src/generators/number/rational-operation-contexts/generator.ts)
stores exact rational values. Its current draws always display integers or
terminating decimals. Require the exact width for each integer role
independently and exempt the width of each decimal role.

| Example | Required dividend labels | Required divisor labels | Draws across both contexts |
| --- | --- | --- | ---: |
| `−0.375 ÷ 1.5` | `DecimalDividend` | `DecimalDivisor` | 24 |
| `−2.5 ÷ 2` | `DecimalDividend` | `IntegerDivisor`, `SingleDigitDivisor` | 14 |
| `−1 ÷ 2` | `IntegerDividend`, `SingleDigitDividend` | `IntegerDivisor`, `SingleDigitDivisor` | 2 |

Preserve the distribution over all 40 combinations of rate, duration and
context. Verify both modes for missing or incorrect roles. The integer
pair requires both operand extrema even though the quotient is decimal.
The addition and multiplication tasks in this family have four active,
empty division lenses under the domain default.

### Agreed follow-up for unit quotients

For 6.RP.A.3d, use the numerical operation between the two quantities in
the [unit composition task](../../src/visuals/views/measure/measurement-ratio-view.tsx).
Keep `Area.Division` for all six division cases, including those whose units
cancel completely. The left coefficient is the dividend and the right
coefficient is the divisor. Classify each in its displayed, reduced form
before taking a reciprocal. Require a width only for an integer coefficient.

| Preview calculation | Required dividend labels | Required divisor labels |
| --- | --- | --- |
| `(4/3 kg) ÷ (10 s)` | `FractionDividend` | `IntegerDivisor`, `TwoDigitDivisor` |
| `(9 kg) ÷ (1/4 kg/m³)` | `IntegerDividend`, `SingleDigitDividend` | `FractionDivisor` |

Keep `Area.Multiplication` alone as the operation for products such as
`(10/3 kg/m³) × (6 m³)`. The four division lenses are active and empty.
A unit denominator, exponent or cancellation to 1 introduces no additional
numerical division. Retain `UnitDimensionality` and `TwoOperands` for both
operations.

Check all 13,824 division draws in the [finite domain](../../src/generators/measurement/unit-dimension-relations/numeric-domain.ts).
Across the four range profiles each side can be a fraction, a one-digit
integer or a two-digit integer. Cover all nine combinations in both modes.
Preserve the relative draw weights within each profile. Include products
with cancelling units when testing rejection of spurious division labels.

### Symbolic quotients in expression classification

Keep the 6.EE.A.2b target and the existing exercise. The
[`symbolic-quotient` choice](../../src/generators/algebra/algebra-expressions/spec.ts)
always produces `a ÷ x` with an [integer dividend from 2 through 9](../../src/generators/algebra/algebra-expressions/generator.ts).
Declare `IntegerDividend` and `SingleDigitDividend` directly on that choice.
Keep `Division` and `TwoOperands`. Apply the existing [undetermined operand
rule](#division-types-and-widths) to exempt the divisor type and width.
The hidden value used to construct the expression gives no evidence about
the form of `x` that the learner sees.

Test the fixed operand order and both dividend labels together in the
generator tests. Use LD-SELECTION-01 to retain the selected claims and
the dividend dependency to require its width. No role inference from
`IntegerNumbers` or new exemption for expression classification is needed.
When both operands are shown numerically, apply the ordinary division rules.
The two `numeric-quotient` images show `2 ÷ (3)` and `8 ÷ (3/4)`.
Both dividends are one-digit integers. The first divisor requires an
integer type and one-digit width. The second requires a fraction type
and is exempt from the divisor width. Check both operand extrema on
the integer pair.

### Scientific notation

When `ScientificExponentNotation` is present, waive the automatic
requirement in `LD-DIVISION-01` to supply both role types. The annotation
can describe an input, a working step or the requested output. It cannot
identify which operand uses scientific notation. Keep the lenses active
for scientific operands and apply the ordinary rules to each other operand.

Use the full operands as written in the [requested quotient](../../src/visuals/views/operations/scientific-notation-exercises.tsx).
An operand written in scientific notation contributes no role type or
digit count. Even `4 × 10¹` stays in that form. Expanding it to 40 would
introduce a width the learner never sees. Dividing the coefficients in
the solution adds no second assessed division.

| Preview example | Images | Dividend | Divisor |
| --- | ---: | --- | --- |
| `(6 × 10⁻²) ÷ (8 × 10⁻⁶)` or `(2 × 10⁻²) ÷ (4 × 10¹)` | 4 | Active empty type and width | Active empty type and width |
| `0.06 ÷ (8 × 10⁻⁶)` and other mixed inputs | 4 | `DecimalDividend` | Active empty type and width |
| `830000 ÷ 48000` | 1 | `IntegerDividend`, `MultipleDigitDividend` | `IntegerDivisor`, `MultipleDigitDivisor` |
| `0.0043 ÷ 0.000048` | 1 | `DecimalDividend` | `DecimalDivisor` |

Declare the ordinary operand labels through the existing
[input format](../../src/visuals/views/operations/scientific-notation-calculation/spec.ts)
for mixed divisions and [magnitude profiles](../../src/generators/arithmetic/scientific-notation-quantities/spec.ts)
for ratios of the original measurements. Protect those selections with
`LD-SELECTION-01`. Each integer role still requires its own width.
No split by exponent sign or extra rule for negative predictions is needed.

### Scientific unit conversions

Apply the [conversion decision](operand-width-review.md#conversion-stories)
to all four 8.EE.A.4 images. Keep `UnitConversion` and `UnitScaleRelation`.
Add `TwoOperands` for the original rate and the factor of 1,000. The
prompt requests scientific notation for the result. The ordinary inputs
determine the operation and its labels in both renderings.

| Original rate in metres per year | Add to the selected profile | Division labels |
| --- | --- | --- |
| 4,000 in the question, 3,000 in the solution | `Area.Division` by 1,000 to get kilometres per year. | `IntegerDividend`, `FourDigitDividend`, `IntegerDivisor`, `MultipleDigitDivisor` |
| 0.005 in the question, 0.007 in the solution | `Area.Multiplication` by 1,000 to get millimetres per year. | All four lenses active and empty. |

Use the existing [large and small profiles](../../src/generators/arithmetic/scientific-measurements/spec.ts).
Remove their [numeric range claims](#numeric-ranges) while preserving both input choices.
For the large profile, both inputs have four digits. Apply the
[ordinary width rules](#require-both-operand-widths) to add
`MultipleDigitSmallestOperand` and `FourDigitLargestOperand`.
The small profile has a decimal input and is exempt from integer extrema.
Protect selected labels with `LD-SELECTION-01` even though
`ScientificExponentNotation` waives the automatic two-type requirement.

### Rational properties

For the 7.NS.A.2c distributive rewrite, declare `FractionDividend` on all
three supported inputs. Use the exact value of the grouped sum even when
the [worked solution](../../src/visuals/views/operations/rational-property-strategy/view.tsx)
distributes before evaluating it. For example, the solution replaces
division by 0.75 with multiplication by 4/3 and adds −2 and −1 without
writing −9/4. The original divisor still requires `DecimalDivisor`.

| [Supported input](../../src/generators/arithmetic/rational-property-relations/domain.ts) | Exact sum | Original divisor type |
| --- | --- | --- |
| Preview question · `((-4/3) + (-2)) ÷ (2/3)` | `−10/3` | `FractionDivisor` |
| Preview solution · `((-3/2) + (-3/4)) ÷ 0.75` | `−9/4` | `DecimalDivisor` |
| Third input · `((-8/5) + (-4/5)) ÷ 0.80` | `−12/5` | `DecimalDivisor` |

Keep `ThreeOperands` for the expression. None of the three divisions
requires an integer role width. Select the divisor form in the
[generator profile](../../src/generators/arithmetic/rational-property-relations/spec.ts)
before drawing the example. The shared dependency requires both type
families without evaluating sums or inspecting the rewrite.

### Representation and base

All [92 images](#replace-ld-pair-01-with-family-coverage) have
`IntegerNumbers` and lack a base. The first 56 lack a representation as
well. The remaining 36 have only `PhysicalNumbers` in that family.

| Pinned renderings | Images | Agreed numeral and base treatment | Other representation decisions |
| --- | ---: | --- | --- |
| Digital scales, length estimates, ratios and radicals | 16 | Add `ArabicNumerals` and `Base10`. | Distinguish the printed quantity from the illustration. |
| Length differences | 4 | Add both. | Add `BarModel` for the proportional strips. |
| Mass and liquid volume estimates | 12 | Add both for the written reference quantities. | Add `NumberArray` on two mass images and `VisualNumbers` on six. The four volume estimates need no further representation. |
| Reading an unnumbered clock, both modes | 14 | Add both for the required numeral response. | Keep `AnalogClock`. The hands add no number representation label. |
| Sorting collections | 10 | Leave base active and empty. | Depict shaped counters and add `PhysicalNumbers` to the view. |
| Comparing collections and conserving counts | 36 | Leave base active and empty. | Keep `PhysicalNumbers` and make the counting pieces clearly recognizable. |

Add `ArabicNumerals` and `Base10` on 46 images and leave the other 46
base sets active and empty. Count `1 ft`, `1 kg` and `1 L` as mathematical
references. Ignore step numbers and group identifiers.

Each sample includes its own required solution in the annotation.
[Question and solution images can use different draws](../label-architecture.md#four-different-identities),
so check each task independently. [Reading a clock](../../src/visuals/views/time/time-analog/checklist.md)
requires a numeral response even when the question hides it. Use the
[existing view declaration](../../src/visuals/views/time/time-analog/spec.ts)
for both modes, as [digital clock construction](../../src/visuals/views/time/time-digital-construction/spec.ts)
already does. [Constructing an analog clock](../../src/visuals/views/time/time-analog-construction/checklist.md)
likewise requires the hands even when the question shows a blank dial.

### Clock hands and proportional bars

Keep `AnalogClock` for the measurement tool. Clock hands do not qualify
as `SpatialNumbers`. In all 36 analog clock images the representation
set is `ArabicNumerals` and the base is `Base10`. Add those two labels
to the 14 clock readings above. The 12 construction images, eight
interval stories and two elapsed-time images already have both.

Add `BarModel`, `ArabicNumerals` and `Base10` to the
[length difference view](../../src/visuals/views/measure/measure-length-difference/spec.ts)
for all four 2.MD.A.4 images. The [two strips](../../src/visuals/views/measure/measure-length-difference/view.tsx)
share a starting point and a scale of 20 pixels per centimetre. Their
lengths communicate the quantities alongside the printed measurements.
`BarModel` specializes `SpatialNumbers`, so the [final projection](../../src/lib/final-annotations.ts)
omits the broader label. Preserve the selected claims with `LD-SELECTION-01`.
Neither decision needs a new shared dependency.

### Mass and liquid volume estimates

Keep the written reference and answer quantities covered by `ArabicNumerals`
and `Base10` in both modes of 3.MD.A.2. The [mass reference objects](../../src/visuals/views/measurement/measure-mass-estimate/illustrations.tsx)
also convey the number of units. Use the most specific representation for
the arrangement that the learner counts.

| Reference arrangement | Pinned images | Additional representation |
| --- | ---: | --- |
| Ten paperclips in two rows of five, or twelve bags in three rows of four | 2 | `NumberArray` |
| One row or an incomplete final row of bags or boxes of 100 paperclips | 6 | `VisualNumbers` |
| The [fixed one-litre jug](../../src/visuals/views/measurement/measure-liquid-volume-estimate/view.tsx) alongside a container | 4 | None |

`NumberArray` specializes `VisualNumbers`. Keep only the more specific
label for the complete arrays. Count the labelled boxes as groups of 100.
The paperclip icons inside a box illustrate its contents. The same jug
appears for every capacity estimate and the container drawings do not
scale with capacity. The written one-litre reference supplies the value.
These decisions require no new shared dependency.

### Sorting, comparison and conservation

The [kindergarten standards](../../public/coverage/ccss-tree.json) ask
learners to classify, compare and count objects. The [existing targets](../../src/spec/ccss/kindergarten.ts)
and [observability tests](../../src/lib/ccss-label-observability.test.ts)
specifically require `PhysicalNumbers` for comparison and conservation.
Keep those claims on 36 images. Add the same label to the ten sorting
images when they depict tangible sorting pieces. The response in each
case identifies a category, group or relationship. Keep the base lens
active and empty across all 46 images.

Use one [shared component](../implementation-general.md#impl-5--where-shared-code-goes)
for painted wooden counters. The prototype uses an SVG viewport to select
one piece from a transparent PNG sheet. The sheet supplies the grain,
bevel, thickness and contact shadow. The view places individual pieces
using the seed and the generated problem. Never generate the whole
collection as a picture. Each piece must remain recognizable and
separately countable at the resolution the classifier receives.

| Task | Images | Agreed rendering |
| --- | ---: | --- |
| [Select the most or least frequent shape](../../src/visuals/views/sorting/sorting-classify-sort/spec.ts) | 10 | Mix circular, square and triangular pieces. Vary colour independently of shape. |
| [Compare by counting](../../src/visuals/views/numbers/numbers-compare-counting/spec.ts) | 12 | Show two loose groups of counters without pairing cues. |
| [Compare by matching](../../src/visuals/views/numbers/numbers-compare-matching/spec.ts) | 16 | Align pairs one to one and leave unmatched counters visible. |
| [Conserve the count after changing the spacing](../../src/visuals/views/counting/counting-conservation/spec.ts) | 8 | Keep count, size, shape and colour fixed. Vary the spacing and withhold the answer in the question. |

The local prototype replayed 23 questions and 23 solutions. All content
fingerprints and piece counts matched. No pieces overlapped or extended
outside the worksheet, including the two rows of 17. Repeated renders
were byte-identical. Adding `PhysicalNumbers` only to the sorting view in
memory preserved all 3,055 CCSS and 664 KMK matches, including all 19
affected target paths. No target edit or new lens rule is needed here.

Check classification on paired examples with the same wording, layout,
colours and answers. Replace just the pieces with flat shapes in the
control. Check both modes and the densest layouts. The prompt must not
give away the material. Vary colours independently of the correct answer.
Rendering checks alone cannot establish that a classifier distinguishes
the representations.

Limit the first change to these four views. A global icon replacement
would also affect 90 other images. Separately check the 14 related
sorting images that require written counts.

### Other physical representations

**Use the intended task and the standard to decide what to depict.**
When concrete objects are required, make each manipulative recognizable.
When a drawing suffices and the image uses flat icons or a diagram,
select the most specific visual representation the evidence supports.
Use `VisualNumbers` itself only when no descendant applies. A target that
currently requests `PhysicalNumbers` can be more restrictive than its
standard. Check all associated targets before changing a view. Keep this
decision in the declarations, outside the shared lens evaluator.

The pinned preview contains 440 images labelled `PhysicalNumbers`. The
36 comparison and conservation images above are included. The ten sorting
images have yet to gain the label. Of the other 404, replace the physical
claim on **244 images** and leave 160 unchanged. On the pinned draws the
244 replacements project to **208 `VisualNumbers` and 36 `NumberArray`**.

| Existing task | Images | Agreed treatment |
| --- | ---: | --- |
| [Word problems](../../src/visuals/views/operations/word-problem-quantity.tsx), direct and inverse | 80 | Replace the physical claim on the illustrated quantities. Use `VisualNumbers` on 61 and `NumberArray` on 19 with a complete multirow rectangle. Include the required solution. |
| [Counting forward or backward](../../src/visuals/views/counting/counting-inc-dec/view.tsx), [mental offsets](../../src/visuals/views/counting/counting-place-value-offset-view.tsx) and [decomposition](../../src/visuals/views/operations/operations-decompose/view.tsx) | 36 | Use `NumberArray` for the three-by-five starting collection. Use `VisualNumbers` for the other 15 starting collections, 14 diagrams of tens or hundreds and six decompositions. |
| [Counting and grouping objects](#counting-and-grouping-objects) | 128 | Keep the drawings. Use `VisualNumbers` on 112 and `NumberArray` on 16. Consolidate equal-group targets in both standards. |
| Place-value models | 126 | Leave the 106 arithmetic models, 12 hundreds diagrams and eight larger written counts unchanged. |
| Ten frames | 34 | Leave the 18 place-value images and 16 written counts unchanged, including the two empty frames. |

Leave the labels, targets and renderings for base-ten blocks and ten
frames alone in #31. The pinned ontology places `BaseTenBlocks` under
`PhysicalNumbers` and `TenFrame` under `VisualNumbers`. Physical blocks
exist. Printing a frame on a card still conveys the quantity through its
filled positions. Questions about the ontology belong to separate work.

Declare the visual capability in the view. For each draw, check the
prompt and required solution against all four descendants in the
[pinned ontology](#ontology-dependencies).

| Visual label | Evidence |
| --- | --- |
| `NumberArray` | A complete rectangle with multiple rows and columns represents a quantity. A group can be the counted unit. |
| `CountingSymbols` | Marks record a count, as in a tally. The dots and icons in these tasks are themselves the objects being counted. |
| `NumberTiles` | Number tiles convey a value. Group identifiers and spaces for writing numerals do not qualify. |
| `TenFrame` | Filled positions in a two-by-five frame convey a quantity. A collection of ten loose objects alone does not establish a frame. |

Preserve independent representations and base. The [final projection](../../src/lib/final-annotations.ts)
removes the broader `VisualNumbers` when a descendant is supplied.
Change the declarations and regenerate the evidence together. Editing
stored labels alone fails `LD-SELECTION-01` on all 244 because the
original views selected `PhysicalNumbers`.

Of the first 116 images, 107 have no target requiring physical objects. Replace
the physical requirement with `VisualNumbers` in the [K.CC.B.4c and
K.OA.A.3 builders](../../src/spec/ccss/kindergarten.ts) and the
[KMK 1.2.2 decomposition builder](../../src/spec/kmk/primary.ts).
The nine affected images include three successor tasks, one shared with
1.NBT.A.1, and six decompositions shared with KMK. Check every consumer
of each evidence path, including aliases. The in-memory change preserved
all 3,055 CCSS and 664 KMK matches by competency, generator and view.

### Counting and grouping objects

The [CCSS tasks](../../public/coverage/ccss-tree.json) and
[KMK 1.2.1](../../data/standards/kmk.json) allow the existing drawings.
The targets request physical objects on 120 of these 128 images. The
other eight serve 1.OA.C.6. Keep the drawings and replace the physical
claim in all six views. Update the [K.CC.B.5 and K.OA.A.1](../../src/spec/ccss/kindergarten.ts)
and [2.OA.C.3](../../src/spec/ccss/grade-02.ts) object targets to request
`VisualNumbers`. Leave the 1.OA.C.6 target unchanged.

| Learner action | Images | `VisualNumbers` | `NumberArray` | Evidence on the pinned draws |
| --- | ---: | ---: | ---: | --- |
| Count and explain, or number objects in order (K.CC.B.5) | 46 | 40 | 6 | Four complete boxes and two long lines rendered as complete rectangles. |
| [Colour a requested number](../../src/visuals/views/counting/counting-objects-count-out/view.tsx) (K.CC.B.5) | 22 | 21 | 1 | One supply of twelve stars forms two rows of six. The learner colours four. |
| [Classify odd or even](../../src/visuals/views/counting/counting-objects-parity/view.tsx) (2.OA.C.3) | 14 | 13 | 1 | The example with 17 dots shows two groups of eight, each in two rows of four, with one dot left over. |
| [Add or subtract using dots](../../src/visuals/views/operations/operations-representation/view.tsx) (K.OA.A.1 and 1.OA.C.6) | 18 | 16 | 2 | In both 1 + 6 and 2 + 6, six dots form two rows of three. |
| [Interpret equal groups](../../src/visuals/views/operations/operations-equal-groups/view.tsx) (3.OA.A.1, 3.OA.A.2 and KMK 1.2.1) | 28 | 22 | 6 | Count each bounded group as one unit when the group count is part of the task. Six examples show six groups in two rows of three. |
| **Agreed total** | **128** | **112** | **16** | Count each image once. |

Check the quantity the layout represents. The [counting layout](../../src/visuals/helpers/counting-helpers.ts)
can wrap a long line into a rectangle or leave the final row of a box
incomplete. An arrangement label alone cannot establish `NumberArray`.
In the six arrays of groups, the cards convey the number of groups.
Ignore a rectangular layout of unrelated prompts or answer options.

For equal groups, use one `VisualNumbers` target per operation, role and
range in [CCSS](../../src/spec/ccss/grade-03.ts) and
[KMK](../../src/spec/kmk/primary.ts). Retain both the grouped drawing
and the [dedicated array view](../../src/visuals/views/operations/operations-number-array-interpretation/spec.ts).
The latter already satisfies a visual target through specialization.
Keeping a second array target for the same task would match that view
twice in twelve cases per standard.

The in-memory trial included all 244 agreed changes.
It recomputed target IDs, normalized the targets and checked matching.
Combining the overlapping targets preserved every existing exercise
format. Two additional K.OA.A.1 matches use [two-row addition arrays](../../src/visuals/views/operations/operations-number-array-total/spec.ts)
within 5 and 10. CCSS rose from 3,055 to 3,057 matches and KMK stayed at
664. No target went unmatched. Verify sampling, replay and the exact
labels on regenerated images after implementation.

### Numeric ranges

Inside the Area boundary, omit `NumericRange` annotations and leave the
`range` lens inactive when any of the following four conditions holds.
Each identifies advanced content even when the particular values are small.
Ignore range predictions on these images. All other lenses retain their own
rules, including the independent [division decisions](#scientific-notation).
Use resolved Areas and annotations directly. No grade, standard, generator,
view or calculation is needed.

| Evidence in the pinned preview | Range advisories resolved | Existing range annotations to remove |
| --- | ---: | ---: |
| `ScientificExponentNotation` | 34, including all ten scientific divisions | Four [scientific unit conversions](#scientific-unit-conversions) |
| `IrrationalNumbers` | Ten [irrational bounds](../../src/generators/number/irrational-rational-bounds/spec.ts) covering comparison, estimation and location | None |
| Resolved Area `ExponentLaws` | Eight [integer power identities](../../src/generators/arithmetic/numerical-exponent-identities/spec.ts) and four [rational power and radical rewrites](../../src/generators/arithmetic/real-rational-power-relations/spec.ts) | None |
| `ComplexNumbers` | Two additions and two subtractions in [complex arithmetic](../../src/generators/arithmetic/complex-arithmetic-relations/spec.ts) | None |

The four exemptions resolve 60 of the 89 advisories. Two further images
with `ExponentLaws` already qualify for the algebra exemption and are
outside the 89. Keep ordinary exponentiation and powers-of-ten scaling eligible.
`IntegerExponent` alone does not establish that the task uses exponent laws.
Twelve further images carrying `IrrationalNumbers` are already outside the
Area boundary. Keep ordinary approximation tasks eligible. Neither
`NumericApproximation` nor the `RealNumbers` hierarchy alone identifies
this exemption.

Remove `NumbersSmaller1000` and `NumbersSmaller10000` from the small and
large measurement profiles respectively. Neither standard requires these
bounds. Matching in memory preserved the 8.EE.A.4 unit-selection target and
both profile choices. Update the [profile test](../../src/generators/arithmetic/scientific-measurements/spec.test.ts)
and regenerate the annotations. Dropping selected labels only at export
would violate `LD-SELECTION-01`. Supplied gold always remains active.

**Complex arithmetic (six images).** The four in-domain tasks ask for
standard form. For example, the result `−1 + 10i` has a largest absolute
coefficient of 10 and a modulus of √101. Computing the modulus is outside
the task. The other 70 images carrying `ComplexNumbers`, including both
multiplications, are already outside the Area boundary.

Add `ArabicNumerals` and `Base10` to the [shared view](../../src/visuals/views/operations/complex-arithmetic-calculation/spec.ts)
for the displayed coefficients in all six images. Both families remain
active wherever these labels are supplied. Keep `MultipleOperands` and
the existing sign and zero annotations. Matching in memory preserved
all three N-CN.A.2 targets.

**Decimal expansions (four images).** Keep the range lens active. Add
`NumbersSmaller10` to the [intervals choice](../../src/generators/number/real-number-characterizations/spec.ts)
for fractions and radicals in both modes. The [required explanation](../../src/visuals/views/numbers/real-decimal-expansion-explanation/view.tsx)
divides each interval into ten equal parts and covers zero as an endpoint.
Ten is an assessed count. The supporting remainder trace illustrates the
expansion. The [separate periodicity target](../../src/spec/ccss/grade-08.ts)
assesses the remainders themselves. Neither `DecimalNotation` together with
`ConceptGeneralization` nor the presence of a radical in the example
justifies an exemption. All four images carry `RealNumbers`.

**Proportionality (eight images).** Keep the range lens active for
[7.RP.A.2a](../../src/spec/ccss/grade-07.ts). `ProportionIdentification`
also applies to elementary ratio tasks. Include the three coordinate pairs
and both output-to-input ratios from the [worked solution](../../src/visuals/views/operations/proportional-relationship-classification/view.tsx)
in both modes. The origin rules out a positive lower bound. Exclude unused
axis ticks, drawing coordinates and the hidden formula.

All four graphs and three tables need `NumbersSmaller5`. The table with
the pair (1.50, 6.75) needs `NumbersSmaller10`. Declare the bounds in the
[arithmetic generator](../../src/generators/algebra/proportionality-candidates/spec.ts)
so the affine tasks sharing the view remain unchanged. Preserve all twelve
equally likely [input combinations](../../src/generators/algebra/proportionality-candidates/generator.ts).
Eleven stay within 5. Only the quadratic case with coefficient 3 and
endpoint 1.5 reaches 6.75. Its linear counterpart ends at 4.5 even though
the vertical scale extends to 6.75.

**[Spatial density](#spatial-density) (eight images).** Keep the range
lens active. Include both areas or volumes, the measured amount, the
density as one value and the estimate. A unit such as “per square mile”
introduces no separate quantity of one.

| Pinned examples | Upper bounds in question and solution order | Lower bound in both modes |
| --- | --- | --- |
| Garden plots | `NumbersSmaller100`, `NumbersSmaller120` | None |
| Neighborhoods | `NumbersSmaller10000`, `NumbersSmaller100000` | `NumbersLarger20` |
| Mulch | `NumbersSmaller120`, `NumbersSmaller1000` | None |
| Packing material | `NumbersSmaller100`, `NumbersSmaller1000` | None |

Each rendering has its own draw. Across the full generator, imperial
area admits eleven combinations of bounds and each other profile admits
seven. Select the bounds for the actual quantities independently of mode.

**Measurement precision (four images).** Keep the range lens active for
both recorded and observed measurements. Add `ArabicNumerals` to the
[view declarations](../../src/visuals/views/measure/measurement-precision-choice/spec.ts)
and keep the existing `Base10`. The [task](../../src/visuals/views/measure/measurement-precision-choice/view.tsx)
asks the learner to judge all four proposed reports. Include their values,
the original reading, the rounded answer, the uncertainty magnitude and
the last-place increment in the displayed unit. The uncertainty rules
out a positive lower bound. No interval endpoints are requested.

The readings 17.719 °C and 13.68 °C require `NumbersSmaller20`.
The readings 32.26 °C and 20.68 °C require `NumbersSmaller100`.
Count the four images once across [CCSS](../../src/spec/ccss/highschool-n-q.ts)
and [KMK](../../src/spec/kmk/_builders.ts). Across all 179,520 supported
[generator combinations](../../src/generators/measurement/measurement-reporting-limits/generator.ts),
the other assessed values fit the reading's tightest upper bound. Preserve
the equal probability of kilograms and degrees Celsius at each reading
precision. For kilograms the bounds 5, 10 and 20 have relative weights
4, 5 and 2. For Celsius the bounds 20 and 100 have weights 8 and 15.

**[Seat occupancy](#seat-occupancy) (four images).** Include the occupied
and usable seat counts, their ratio and the full-occupancy benchmark of
one. Exclude standing passengers and the survey times. The fraction rules
out a positive lower bound. All four pinned examples need
`NumbersSmaller100`. Across the full generator, the four pairs from
`7/14` through `10/20` need `NumbersSmaller20` and the other 26 need
`NumbersSmaller100`.

#### Long multiplication above one million

Keep the range lens active in both modes. Use `NumbersSmaller10000000`
for `3,718 × 394 = 1,464,892`. The aligned ones column adds
`2 + 0 + 0`, ruling out a positive lower bound. The [widths](operand-width-review.md#3-expanded-sums-and-long-multiplication)
describe the original factors. They cannot establish the range, since
`6,264 × 126 = 789,264` has the same widths.

Replace the empty [generator choice](../../src/generators/arithmetic/standard-algorithm-multiplication/spec.ts)
and the [domain's](../../src/generators/arithmetic/standard-algorithm-multiplication/domain.ts)
`false` branch with the fifth ordinary range. Retain the native factor
limits, both carry requirements and all five sampling choices.

| Product | Tightest upper label | Supported ordered pairs |
| --- | --- | ---: |
| Up to 1,000 | `NumbersSmaller1000` | 369 |
| 1,001 to 10,000 | `NumbersSmaller10000` | 17,560 |
| 10,001 to 100,000 | `NumbersSmaller100000` | 293,772 |
| 100,001 to 1,000,000 | `NumbersSmaller1000000` | 2,348,923 |
| 1,000,001 to 10,000,000 | `NumbersSmaller10000000` | 6,314,706 |

The [CCSS 5.NBT.B.5 target](../../src/spec/ccss/grade-05.ts) admits all
five ranges. Preserve a one-fifth chance for each range and the original
relative weights within each range when splitting by operand widths.
The [KMK written algorithm target](../../src/spec/kmk/primary.ts)
continues to require `NumbersSmaller1000000` explicitly. Preserve both
target definitions and exact matching. No overflow exemption, temporary
label or classifier rule is needed.

Extend the [canonical thresholds](../../src/lib/canonical-numeric-range.ts)
and [label choices](../../src/lib/canonical-range-labels.ts) to support
the new upper bound independently of any matching lower bound. Check
the [range resolver](../../src/lib/ontology.ts) and [target expansion](../../src/lib/target-range-variants.ts)
against the same thresholds. Keep the supported ranges of other
generators and targets unchanged, including those that currently take
all default choices.

#### Range review results

The in-memory projection with the new Scope and the agreed range edits
reduced the 89 missing-range advisories to zero across 7,450 pinned images.
The four exemptions cover 60 images. The 29 additions cover four decimal
expansions, eight proportionality exercises, eight spatial densities,
four measurement precision tasks, four seat occupancies and one long
multiplication. The four scientific conversion removals are separate.
Enumeration confirmed all 8,975,330 ordered pairs fit the five ranges.
The largest possible product is `9,999 × 999 = 9,989,001`.
Repeat these checks with the actual package and regenerated samples.

### Checks beyond the advisories

The range audit measures family presence on triggered images. Verify the
[canonical bounds](../history/010-canonical-numeric-ranges.md) in the task
declarations and tests. Keep the shared evaluator independent of the
arithmetic. The following checks apply the existing rules to cases a
presence check alone can miss.

- Check the eight [proportionality images](#numeric-ranges) for
  `ArabicNumerals` and `Base10`. Their tables, graph scales and required
  ratios use written numerals. They carry `RationalNumbers`, so the
  `IntegerNumbers` dependency alone misses them. Check the shared view's
  other consumers before changing a view-wide declaration.
- Verify both operand extrema on the original integer quantities in
  [scientific magnitude comparisons](#scientific-notation). For
  `830000 ÷ 48000` the width labels are `MultipleDigitSmallestOperand`
  and `MultipleDigitLargestOperand` in addition to the division widths.
  The shared integer trigger cannot infer this from `RationalNumbers`.
- Reconcile the 48 in-domain preview images with no active lens.
  Six have [agreed transit changes](#boarding-counts-and-standing-density).
  Check the ten [unit and formula images](../../src/generators/measurement/dimensioned-quantity-models/spec.ts)
  for numerical calculations, unit conversions and reference frames.
  Review the remaining 32 measurement and shape images, including the
  calibrated jug and shape counts. Distinguish genuinely qualitative
  tasks from missing annotations before exporting empty sets.

## Work in order

### 1. Verify the domain and explicit exemptions

- [ ] Pin the ontology build with [the ten-million bound](#ontology-dependencies).
  Verify the generated Scope, inclusive definition, implication and
  membership in exactly one lens. Recompute the catalog and policy digests.
- [x] Agree to [centralize lens decisions and simplify the implementation](#one-policy-for-the-dataset-and-classifier).
- [ ] Move the remaining checks into the shared evaluation path and
  remove the replaced code in the same changes. Verify the classifier
  fixtures against that path and the public export.
- [x] Agree to activate all fourteen lenses by default inside the Area
  boundary. Verify positives and explicit exemptions. Derive empty sets
  from the active lens IDs and final gold.
- [ ] Update the coverage evaluator and audit to implement that default.
  [Retire the seven explicit empty rules](#retire-explicit-empty-rules)
  in the same change. Verify that every former active empty case still
  rejects any prediction in that family against unchanged gold.
  Separate explicit exemptions, outside-domain omissions and unresolved
  reviews. Replace the [combined audit reason](../../src/lib/lens-supervision.ts)
  `unresolved-or-exempt` with a specific reason and supporting rule for
  each inactive lens. Reconcile all 4,280 eligible preview images and
  report the changes by lens and task.
- [ ] Remove `LD-PAIR-01` and add the [integer representation dependency](#replace-ld-pair-01-with-family-coverage).
  Check identical resolved evidence under different generator and view IDs.
  Remove representation and base together from an integer example and
  verify the representation failure. Restore Arabic numerals alone and
  verify the base failure. Test object-only, non-decimal and mixed displays.
  Preserve the selected members and verify the 56 representation omissions.
- [x] Agree on [base coverage for the 92 images](#representation-and-base).
  Include the required response even when the question hides it.
- [x] Check [clock and bar decisions](#clock-hands-and-proportional-bars)
  in memory on the pinned rows. Projection and coverage passed for all
  40 images. The changes affect 14 clock readings and four length comparisons.
- [x] Agree on the [12 mass and volume estimates](#mass-and-liquid-volume-estimates).
  Check projection and coverage in memory on all 12 pinned rows.
- [x] Replay the [46 collection images](#sorting-comparison-and-conservation)
  with realistic counters and matched flat controls. Inventory the
  [other 404 physical claims](#other-physical-representations) and their targets.
- [ ] Integrate the shared counter component into the four agreed views.
  Test the densest supported groups, ties, equal counts and leftovers in
  both modes. Check paired classifier predictions at input resolution.
- [x] Agree on 116 pictorial changes and leave the 160 ten-frame and
  place-value images unchanged. Check shared CCSS and KMK targets.
- [x] Agree on the [128 object images](#counting-and-grouping-objects),
  including the six arrays of groups. Check the consolidated targets in memory.
- [ ] Update targets and declarations together for all 244 images.
  Consolidate the equal-group targets in CCSS and KMK. Test both views
  and both modes. Verify complete and incomplete rectangles, retain
  independent labels and reject a redundant `VisualNumbers` prediction
  alongside `NumberArray`.
- [ ] Declare the reference arrangements and test all six
  [mass examples](../../src/generators/measurement/measurement-mass-estimation/numeric-domain.ts)
  and all four container types in both modes. Verify exact representation
  sets, preserve draw probabilities and check existing 3.MD.A.2 matches.
- [ ] Add both numeral and base labels for 32 measurement, ratio and root
  images and all 14 clock readings. Include `BarModel` on the four length
  comparisons. Verify that an extra `SpatialNumbers` prediction fails on
  clocks and bars and that a base prediction fails on all 46 collection images.
- [x] Audit the twelve released lenses against both standards, the pinned
  physical union, removal tests and saved CCSS predictions.
- [x] Agree on the first eleven lenses and the two division type lenses.
  Record the ontology dependencies and coverage decisions above.
- [x] Inventory all 254 eligible generator and view pairs for reference frames.
  Split the seven pairs with distinct configuration branches.
- [x] Review all 164 existing in-domain frame labels and record the 58
  removals, 106 retained positives and task-specific requirements.
- [x] Agree on all seven shared frame triggers. Verify the baseline counts
  in memory and confirm that none of the 58 removals triggers a requirement.
- [x] Verify the new type families and count hierarchy in the ontology source
  and the published TypeScript preview. Check the package digest.
- [x] Pin the ontology package and resolve all fourteen families.
  Check disjoint membership, concrete leaves, eligibility and exact-count
  ancestry. Include `SingleOperand`, `MultipleOperands` and decimal forms such as 3.0.
  Update the [policy inventory](../harness/checks.md#human-approval-for-policy-changes)
  for the planned declaration, test, documentation and validation changes.
- [ ] Re-run the [baseline checks](lens-supervision-audit.md) for all fourteen
  families. Include joint removals of roles, widths and counts. Check the
  12 numeric and 266 count cases where removing related annotations can
  disable their own coverage check. For every confirmed requirement, use
  independent evidence and verify that joint omissions fail on final samples.
  Review deferred jug and shape tasks, visible quantity representations
  and the 3,218 voluntary base labels.

### 2. Verify the direct arithmetic examples end to end

Start with direct, single-step operations on two integers where the learner finds
the result. The [pair generator](../../src/generators/arithmetic/arithmetic-ops-pairs/spec.ts)
with [boxes](../../src/visuals/views/operations/operations-boxes/checklist.md) or
[vertical calculations](../../src/visuals/views/operations/operations-vertical/checklist.md)
provided 134 candidate renderings with just one operation Area in the
v0.40.0 baseline. All supplied only the largest width.

| Operation | Train | Validation | Expected division types and widths after repair |
| --- | ---: | ---: | --- |
| Addition | 52 | 12 | All four empty |
| Subtraction | 30 | 4 | All four empty |
| Multiplication | 16 | 0 | All four empty. Add a test fixture for the missing validation case. |
| Division | 16 | 4 | Both integer types and both widths required |

- [ ] Verify every admitted configuration and both modes. Prove the operation
  and direct result task from the complete selection and view contract. A single
  Area match, module name or missing literal Division cannot establish this.
- [x] Complete smallest and largest widths independently on all 134 candidates.
  Supply the two integer types and both role widths for division at the
  generator under [SPEC-G3](../spec-generator.md#spec-g3--declare-the-area-and-scope-capabilities-the-math-produces)
  and [SPEC-13](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).
  Check the supported draws when widths can vary. Reject missing required roles,
  spurious supplied roles and labels that contradict the selected task.
- [x] Remove each required type and width separately and together. Require
  failure even when both operand extrema remain. Inject a divisor type or
  width into a direct addition and require rejection. Test the two example
  predictions above at the individual label level. Review existing positives
  for precision.
- [ ] Treat gold repairs separately from the export. Predict and measure effects
  on draws, metadata, QA inputs and the evidence pin using the
  [harness guide](../harness/harness-changes.md). Preserve atomic splits and
  image identities wherever the underlying task is unchanged. Review any churn
  before accepting a new baseline.

### 3. Repair missing positives and verify exemptions

The v0.40.0 review set contains 610 eligible renderings across the
[six division Areas](#division-types-and-widths).

| Baseline group | Renderings | Review needed |
| --- | ---: | --- |
| Covered by LD-OPERANDS-02 | 392 | None supplies either type. 382 lack dividend width and 308 lack divisor width. |
| Both types supplied | 104 | 42 integer dividends and 44 integer divisors lack their respective widths. The two counts overlap. |
| Remaining candidates | 114 | Both types absent. Check the task and operand evidence for each role, including the 24 existing divisor widths. |

- [ ] Verify all [ten scientific notation images](#scientific-notation).
  Reject extra types and widths on scientific operands, including
  `IntegerDivisor` and `TwoDigitDivisor` for `4 × 10¹`. Remove selected
  ordinary claims on the six images with ordinary inputs and verify the omissions fail.
  Check that mixed addition, subtraction and multiplication acquire no
  division labels.
- [x] Agree to label the four [scientific unit conversions](#scientific-unit-conversions)
  separately from the 42 conversion stories and the 26 division cases.
- [ ] Declare both operations on their respective profiles and add
  `TwoOperands` to both. Test all seven coefficients from 2 through 8 in
  each direction, in question and solution mode. Verify both role types
  and all four widths on divisions, and reject any division label on
  multiplications. Preserve the existing 8.EE.A.4 target match.
- [x] Agree on the [two rational properties images](#rational-properties)
  and the third supported input. This completes the 26 division decisions.
- [ ] Declare both role types for the distributive quotient. Preserve the
  original probability of each input. Test all three sums and both divisor
  forms, including the decimal divisor after the reciprocal rewrite.
  Remove either type and then both together to verify coverage.
- [x] Check the [four range exemptions](#numeric-ranges) against all pinned
  images and verify matching without the four scientific conversion bounds.
- [ ] Implement the exemptions and remove the two profile claims. Check
  the 60 advisory images and four scientific conversions for absent range
  labels and an inactive range lens. Test both overlapping algebra cases.
  Verify that ordinary rational approximations and powers-of-ten exercises
  keep their ranges and scientific conversions keep both profiles and the
  agreed operation labels.
- [x] Agree on `NumbersSmaller10` for the four decimal expansions. Check
  the bound against all 18 supported values and both rendering modes.
- [ ] Declare the bound on the intervals choice only. Verify the four
  annotations and preserve the CCSS and KMK matches.
- [x] Agree on the eight proportionality ranges and check the bounds across
  all twelve possible inputs.
- [ ] Declare both proportionality bounds with their original 11 to 1
  sampling weights. Verify graphs and tables in both modes, including
  the two draws that share a vertical scale ending at 6.75.
- [x] Agree on [spatial density](#spatial-density) ranges and both
  operations. Check every supported draw and verify target matching in memory.
- [ ] Declare the density ranges, operations, count, step complexity and
  role and operand widths together. Verify the original probabilities and
  both modes, including fractional rates and five-digit dividends.
- [x] Agree on the four precision ranges and the missing `ArabicNumerals`
  claims. Verify both units and both reading precisions across the domain.
- [ ] Declare the precision ranges and numeral labels. Test the boundaries
  at 5, 10 and 20, both measurement sources, the original unit frequencies
  and the shared CCSS and KMK matches.
- [x] Agree on the four [seat occupancy](#seat-occupancy) ranges, number
  forms, division roles, count and widths. Check all 30 combinations.
- [x] Agree on the [four boarding counts and two standing densities](#boarding-counts-and-standing-density)
  outside the 89 advisories. Verify all three transit routes in memory.
- [ ] Implement the three transit choices with their original probabilities.
  Verify all 294 arithmetic combinations and ensure that each target
  still selects exactly its intended measure. Vary excluded counts and
  observation times independently to confirm that the bounds stay fixed.
- [x] Agree on the `ComplexNumbers` range exemption and coefficient notation.
  Check all six arithmetic images and all three target matches in memory.
- [ ] Declare `ArabicNumerals` and `Base10` in the complex arithmetic view.
  Verify both modes for addition, subtraction and multiplication. Check
  that representation and base remain active on the two multiplications.
- [x] Agree to use [the fifth multiplication range](#long-multiplication-above-one-million).
  Project all 89 range decisions and enumerate all five existing domains.
- [ ] Replace the unlabelled multiplication choice and verify direct and
  planned selection. Test `4,000 × 250` at 1,000,000, `4,001 × 250`
  above it, the pinned example and the maximum product in both modes.
  Verify the inclusive 10,000,000 boundary and reject 10,000,001 in the
  range helper. Check the five CCSS weights and the KMK cap. Regenerate
  affected selections and compare matching, draws and QA inputs.
- [ ] After verifying the range repairs, remove `range` from the
  [report-only facets](../../src/validation/label-dependency-activation.ts).
  Test that a required range missing from a final image fails validation
  while the four explicit exemptions remain valid. Keep the existing
  distinction between a provisional selection and a finalized sample.
- [ ] Replace the generator and view checks in `LD-DIVISION-01` with the six
  alternative Area triggers. For each trigger, remove either type and then
  both types and widths together. Verify that every missing required family
  fails coverage even when the triggering Area appears only in the resolved
  context. Reconcile all 26 preview images missing both types.
- [x] Verify that all 493 eligible preview images with `IntegerDividend`
  and all 526 with `IntegerDivisor` supply the corresponding width.
  Multiple widths occur on 28 images for dividends and 21 for divisors.
- [ ] Split `LD-INTEGER-ROLE-01` into the two [role dependencies](#division-types-and-widths).
  Remove each width family in turn with both types present and check that
  only the affected role fails. Repeat with a fractional, decimal or
  symbolic counterpart. Accept multiple widths and verify the exact set
  against the selected claims.
- [ ] Test partial quotients with Multiplication and Subtraction
  and no literal Division. A general width must never satisfy a required role.
  Preserve LD-SYMBOLIC-WIDTH-01 for undetermined widths. Check known division
  roles independently, including both orders of an unknown and an integer.
  Cover known-fact derivation, inversion, mixed operations, specialized Areas,
  fractions and decimals with separate fixtures.
- [x] Verify that the 98 same-unit measurement divisions already supply both
  types and all required widths. All have a one-digit integer divisor.
  The dividends are 74 integers, 12 fractions and 12 decimals.
- [ ] Remove `LD-MEASURE-DIVISION-01` with the shared type checks. Verify
  unchanged gold on all 98 images. On the 24 mixed cases, remove both
  types together and check both failures. Separately remove just the
  divisor width and check that only its width is required. Test reversed
  mixed operands, a decimal on either side and multiple divisions.
- [x] Remove the operand count and all digit counts together in memory on
  the 750 preview images covered by `LD-EXPRESSION-01`. `LD-OPERANDS-01`
  detected every missing count across 48 two-operand, 644 three-operand
  and 58 four-operand images.
- [ ] Remove `LD-EXPRESSION-01` and verify the selected counts are preserved.
  Keep all applicable widths, including the 36 images with multiple
  dividend or divisor widths.
- [x] Test the [shared width dependency](#require-both-operand-widths)
  in memory. All 1,994 images currently covered by `LD-EXTREMA-01` qualify.
  Of 2,536 qualifying images, 2,254 supply both widths, 196 lack the
  smallest and 86 lack the largest. Removing both families triggers both
  failures on all 2,536 images.
- [x] Agree to add `SingleDigitSmallestOperand` to the four
  [one-digit minimum cases](operand-width-review.md#1-one-digit-minimum)
  covering 64 preview images.
- [ ] Update those generator declarations and test the supported draws.
  Keep the existing largest widths and sampling logic. Verify that
  noninteger property profiles receive no new width from this change.
- [x] Agree to use the original two inputs for the 48
  [two-number calculations](operand-width-review.md#2-two-number-calculations).
  Preserve every existing width. The selected configurations determine
  the missing width for 40 images and allow different widths for eight.
- [ ] Declare fixed widths directly. For variable choices, group legal pairs
  by width before drawing and preserve their original probabilities. Test
  both sides of digit boundaries, false equation claims and unrestricted
  offsets. Check every supported choice, including ones absent from the pin.
- [x] Agree to use nonzero place-value terms for [expanded sums and the
  original factors for long multiplication](operand-width-review.md#3-expanded-sums-and-long-multiplication).
  Supply the missing family in all 22 images. Refine ten generic largest
  widths in sums and six generic smallest widths in multiplication.
- [ ] Declare both widths on the 29 expanded-sum range choices. Use
  weighted width choices in the three multiplication ranges that need
  them. Preserve the existing draws and their probabilities. Verify
  the two independent fallback limits and continued CCSS and KMK matches.
- [x] Agree to include every [independently assessed strategy step](operand-width-review.md#4-strategy-steps)
  alongside the original equation. Of 46 images, 42 require multiple
  widths in at least one family. Keep `TwoOperands` on these tasks.
- [ ] Verify all 38 strategy and range combinations. Preserve original
  target constraints, refine 31 generic largest labels and check the
  distinct widths required by the step prompts in both modes. Include
  counting across ten with blanks and with completed steps.
- [x] Agree to count the operands in the calculation for the missing term
  and any required property equation in [number patterns](operand-width-review.md#5-number-patterns).
  Keep the one-digit smallest label on all 42 images. For the largest
  operand, 24 need one digit, 16 need two digits and two need both widths.
- [ ] Move blank selection into the generator and preserve the current
  probabilities. Resolve widths before rendering. Test every allowed
  position, including three-digit operands, and keep the requested term
  identifiable in both modes. Check explanation-only tasks separately.
- [x] Agree to include all five multiplications in each of the four
  [scaling by powers of ten](operand-width-review.md#6-scaling-by-powers-of-ten)
  images. The learner must explain the whole series, including both
  special cases involving zero.
- [ ] Add `SingleDigitSmallestOperand`, `TwoDigitSmallestOperand` and
  `TwoDigitLargestOperand` to the fixed generator labels. Keep
  `ThreeDigitLargestOperand` and `TwoOperands`. Verify both width sets for
  all 81 starting numbers without changing the target, draws or view.
- [x] Agree to label the two requested equations in [conversion stories](operand-width-review.md#conversion-stories)
  independently. Replace `ThreeOperands` with `TwoOperands` and retain
  `MultiStep`. Keep addition and scaling. Declare `Area.Multiplication`
  when converting into smaller units and `Area.Division` when converting
  into larger units. The solution recap adds no operand count.
- [ ] Resolve the operation and widths before sampling. Check both steps
  in the 20 integer stories and the 22 related decimal stories outside
  the 282. Verify both division types and each applicable role width
  on the 23 divisions. Check all four division lenses are active and
  empty on the 19 multiplications. Preserve draw probabilities and
  verify the existing 5.MD.A.1 matches in both directions.
- [x] Agree to use minutes after the starting hour in all 14
  [time intervals](operand-width-review.md#time-intervals). Both inputs
  have two digits for addition and subtraction.
- [ ] Add `TwoDigitSmallestOperand` to the fixed generator labels. Keep
  `TwoDigitLargestOperand` and `TwoOperands`. Verify both widths across
  the 9,360 supported draws and check both clock formats in both modes.
  Preserve the existing views and draw probabilities.
- [x] Agree to compare the two [currency amounts](operand-width-review.md#8-currency)
  by value and count digits in their displayed units. Keep `TwoOperands`
  and `SingleStep`. Include the six coin-only additions outside the 282
  even when the answer is a decimal dollar amount.
- [ ] Supply the missing widths on the 16 flagged currency images. Add
  `IntegerNumbers` and both widths to the six additional images, retaining
  `DecimalNumbers`. Preserve the weights of the three variable nickel
  profiles and one quarter profile. Check all 900 count combinations,
  including mixed banknotes and coins with fractional inputs.
- [x] Agree on repairs for all [282 flagged width cases](operand-width-review.md)
  across nine groups. Of these, 196 lack the smallest width and 86 lack
  the largest. The [six multiplicative comparisons](#agreed-follow-up-for-multiplicative-comparisons)
  complete the inventory.
- [ ] Move the multiplicative comparison's choice of unknown into the
  generator. Check the four products and two divisions, then verify both
  orientations across the supported draws.
- [ ] Implement and verify the agreed groups, including the 47 generic
  width refinements. Check each rendering separately. Replace the ID-based
  `LD-EXTREMA-01` checks and extend `LD-SYMBOLIC-WIDTH-01` to both
  independent width checks. Test each missing family with the other
  family and division widths still present.
  Include algebraic expressions, mixed number kinds and multiple widths.
- [ ] Test count precision for unary operations, repeated inputs, nested
  operations and counts above four. Verify the two- through four-operand
  labels belong to `MultipleOperands`. Reject a generic `OperandCardinality`
  as a substitute. Test two- and five-operand expressions together and a
  mix of exact and fallback widths before and after the final projection.
- [x] Follow the [frame verification steps](reference-frames.md#how-to-verify-before-enforcement).
  Coordinate the 58 removals and 394 additions with targets and capabilities,
  check matching under both standards and validate every supported draw.
  Test rejection of either frame prediction on the 58 active empty cases.
- [x] Verify that `LD-SELECTION-01` catches deletion or replacement of
  `SingleFrameOfReference` with `MultipleFramesOfReference` in all 50
  preview images covered by `LD-SAME-WHOLE-01`.
- [ ] Remove `LD-SAME-WHOLE-01` and verify unchanged gold. Test the original
  task declarations directly so an omission from both the selection and
  the final annotations cannot pass unnoticed.
- [ ] Complete the [checks beyond the advisories](#checks-beyond-the-advisories)
  and check the remaining task families for missing gold. Test each lens
  independently for missing, incomplete, extra and conflicting annotations.
- [ ] Include the 55° + 75° diagram as an outside-domain control, the eight
  out-of-scope partial-quotients positives, and the multiplication pair with
  different range annotations in question and solution. Do not derive coverage
  from the other rendering or a curriculum alias.

### 4. Export and verify the agreed mask

- [ ] Test an eligible generator and view with no task-specific rule.
  Confirm all fourteen lenses start active, then verify that each explicit
  exemption affects only its own lens. Supply a justified member on an
  exempt lens and check that it stays active. Test FormalMathematics alone,
  a permitted companion and an unrelated Area outside the boundary.
- [ ] Reject unexplained inactive lenses in eligible rows. Test a required
  member missing from both the authored choices and final gold. Surface
  unresolved cases in the audit before exporting the mask. Verify that an
  extra divisor prediction fails on a multiplication with no special rule.
- [x] Keep declarations in `src/validation/`, contracts in `src/types/` and
  evaluation in `src/lib/`. Reuse the existing dependency evaluation, coverage
  and registry. Preserve the distinction between supplied lenses and the final
  supervision set. Carry the result from the physical audit to the
  [eligible release selection](../../src/lib/evidence-release.ts) before compact
  metadata drops the resolved context.
- [x] Provide a versioned `lens-supervision.json` with one row per public
  `(split, file_name)` and sorted unique `active_lens_ids`. Use `train` and
  `validation` and deterministic path order. Keep the existing metadata shape
  and publish the fourteen-lens catalog with the new release. Preserve the
  original catalog and scoring of legacy releases.
- [x] Bind the revision, source SHA, locked ontology, catalog checksum, supervision
  policy digest and sidecar checksum in public release metadata. Include the
  domain declarations, exemptions and evaluator version in that policy digest.
  Validate both staged copies against the audited decisions and metadata before
  sealing the [release receipt](../../src/lib/release-receipt.ts). Reject unknown
  IDs, suppressed positives, duplicate, missing or extra rows, stale pins and
  byte mismatches.
- [ ] Add colocated tests and measure library coverage. Run the affected checks,
  full tests, documentation and evidence checks, strict dependency and dataset
  audits for CCSS and KMK, and split and churn reports. Regenerate the sidecar
  twice from one pin and compare bytes. The export alone should leave images,
  public rows, bindings and QA inputs unchanged.
- [ ] Complete the [local rehearsal](../harness/release.md#rehearse-a-release).
  Hand back the schema, example release, shared fixtures with expected masks,
  and counts by split, lens, state, view and mode with failures, advisories
  and rule IDs. Demonstrate scoring using just the catalog, explicit labels
  and active IDs. Verify the two new type lenses replace ordinary supervision
  only in the new release. Preserve all supplied types outside the boundary.
  Leave classifier adoption, retraining, inference filtering,
  publication and deployment to their respective owners.
