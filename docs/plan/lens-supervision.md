# Per-image lens supervision

[Issue #31](https://github.com/christian-bick/edugraph-dataset/issues/31) asks how
to penalize spurious dividend and divisor labels. **Activate a lens wherever
the dataset guarantees complete annotations for that family.** In those domains,
an empty gold set is a valid answer. The classifier can score every member of
an active lens without a list of negative labels.

The [twelve-lens audit](lens-supervision-audit.md) records the v0.40.0 baseline.
The target catalog has **fourteen lenses**. Thirteen have agreed coverage rules.
[Reference frames](#reference-frames-under-review) are the remaining decision.
Implementation, gold repairs and classifier adoption are pending.

## Ontology assumed by this plan

The ontology owner will make both changes before implementation. Use the
released names when pinning the new ontology and rebuilding the catalog.

- [Ontology #125](https://github.com/christian-bick/edugraph-ontology/issues/125)
  provides `DividendNumberType` and `DivisorNumberType` under `ValueNumberType`.
  Each groups the integer, fraction and decimal types of one role. The two
  families exclude quotient, exponent and digit-count labels. Today the four
  existing role types receive ordinary supervision outside the catalog.
- [Ontology #126](https://github.com/christian-bick/edugraph-ontology/issues/126)
  provides `MultipleOperands` under `OperandCardinality`. It means two or more
  operand occurrences. `TwoOperands`, `ThreeOperands` and `FourOperands`
  specialize it. This changes the existing count family without adding a lens.

## Why the current behavior occurs

[Dataset coverage](../../src/validation/label-dependencies.ts) determines which
annotations an author must supply. The [released contract](../harness/release.md#srcscriptsvalidate-label-lensests)
activates a classifier lens from the presence of a gold member. These mechanisms
already agree for a strictly required, nonempty lens. They cannot currently
express an active lens with zero correct members.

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

For each rendering, combine the lenses present in its final gold with the lenses
whose complete coverage is guaranteed by the reviewed task domain. The dataset
computes that union using resolved Areas, the verified selection and the actual
view. Predictions never influence activation.

| Lens active? | Explicit members in gold | Training and scored evaluation |
| --- | --- | --- |
| Yes | One or more | Compare the exact set. Missing or extra members are errors. |
| Yes | None | Every prediction in that lens is an error. |
| No | None | Ignore the lens for that image. |
| No | One or more | Invalid export. Supplied lenses always remain active. |

An active empty set is valid only when the domain contract establishes that
the task has no claim in that family. If the task requires a nonempty answer,
missing gold fails dataset validation. If coverage is unresolved, keep an
absent lens inactive. An exemption, a failed trigger or incomplete provenance
cannot certify an empty set. Keep invalid contexts and contradictions blocking.

These outcomes carry the information requested in #31. The proposed release
needs only active lens IDs alongside the existing catalog and gold. Keep the
reason and supporting rule IDs in the audit. No separate negative annotations
or second set of mathematical rules in Python is needed.

## Agreed coverage rules

Apply the [Area boundary](../../src/validation/label-dependency-activation.ts)
to each rendering. At least one resolved Area must be within Arithmetic or
IntuitiveMathematics. All must be within those branches or FormalMathematics.
An accompanying Equation is allowed. FormalMathematics alone does not qualify.
Outside the boundary, retain supervision for every supplied family.

Use three outcomes inside this boundary. Require a complete set when the task
makes a claim. Activate the empty set when the task establishes there is no
claim. Exempt an unresolved or explicitly excluded case from mandatory coverage
and keep an absent lens inactive. Always check supplied labels for precision
and conflicts. For mixed tasks, include every applicable claim the learner
must process, once per distinct label.

### Quantities and notation

| Lens | Required coverage and exemptions |
| --- | --- |
| `numberKind` | Cover all task-relevant number kinds and applicable refinements, including fractions and decimals. A purely qualitative task with no mathematical quantities has an empty set. |
| `numberRepresentation` | Include every visible form that communicates a task quantity, even when interpreting it is incidental to the objective. Include Arabic numerals, words or diagrams as warranted. Ignore identifiers and decorative numbers. Check question and solution separately. |
| `base` | Require `Base10` for ordinary Hindu-Arabic numerals unless another base is indicated, including single digits. Include every applicable base in mixed tasks. Keep the existing positional and decimal triggers. No applicable base gives an empty set. |
| `range` | Use the tightest supported inclusive upper bound on absolute values and strongest informative lower bound across assessed inputs, necessary intermediates and required results, including hidden results. Keep LD-ALGEBRA-RANGE-01 for algebra and variables. Exempt verified overflow. Resolve the 97 advisory cases before making coverage strict. |
| `sign` | Require exactly one of `NumbersWithNegatives` and `NumbersWithoutNegatives` for a numeric task, including negative inputs, exponents, necessary intermediates and hidden results. Keep LD-ALGEBRA-POLARITY-01. |
| `zero` | Require exactly one of `NumbersWithZero` and `NumbersWithoutZero` over the same quantities and with the same exemption. Count zero as a value. A zero digit in 10 does not qualify. Include a remainder only when assessed. |

Purely qualitative tasks with no applicable quantities have empty numeric
sets. A generic parent alone cannot satisfy a concrete sign or zero requirement.
Use generator evidence for hidden quantities. The validator need not solve
arbitrary equations to establish a range.

### Operand count and widths

- **`operandCount`** covers each assessed expression. Count explicit operand
  occurrences across nested operations, including repeated values, unknown
  operands and exponents. A fraction used as one quantity counts once. Exclude
  the expression's result, composite intermediates and repeated solution steps.
  Use the exact count for two through four, then `MultipleOperands` for five
  or more while four is the largest exact label. Do not emit an ancestor
  alongside its own exact count for the same expression. Pure comparisons
  have an empty set. A symbolic operand can still be counted.
- **`smallestOperandDigits` and `largestOperandDigits`** are independently
  required for every applicable integer expression, including division. Pick
  the smallest and largest operands by absolute value. Exclude results and
  computed intermediates. Exempt expressions with fractional, decimal, mixed
  or symbolic operands where integer widths are undefined. A pure comparison
  or other task with no assessed operation has two empty sets.
- **All four width lenses** count digits of the absolute integer, ignoring
  signs and leading zeros. Zero has one digit. Use the most precise available
  label. Fall back to the corresponding `MultipleDigit…` label beyond the
  last exact width. In the baseline, the largest operand and dividend have
  exact labels through four digits. The smallest operand and divisor have
  exact labels through three. One role cannot satisfy another role's requirement.

### Division types and widths

First establish the assessed operation from the resolved Areas and the
generator and view contracts. Include division within compound expressions,
known-fact derivation, partial quotients and standard algorithms. Check sharing
and grouping tasks for an assessed division. A literal `Division` label alone
cannot identify every case. Use the original operands of the assessed division.
Exclude partial dividends produced solely by executing an algorithm.

| Lens | Coverage for each assessed division |
| --- | --- |
| `dividendType` | Require the concrete form of the quantity being divided, one of `IntegerDividend`, `FractionDividend` or `DecimalDividend` whenever expressible. |
| `divisorType` | Independently require the concrete form of the quantity dividing it, one of `IntegerDivisor`, `FractionDivisor` or `DecimalDivisor` whenever expressible. |
| `dividendDigits` | Require the dividend width for integer-only division or an explicit `IntegerDividend`. Exempt a fractional, decimal or undetermined dividend. |
| `divisorDigits` | Require the divisor width for integer-only division or an explicit `IntegerDivisor`. Exempt a fractional, decimal or undetermined divisor. |

For a task with **no assessed division**, all four sets are active and empty.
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

| Task | Dividend type | Divisor type | Dividend width | Divisor width |
| --- | --- | --- | --- | --- |
| 16 ÷ 4 | IntegerDividend | IntegerDivisor | TwoDigitDividend | SingleDigitDivisor |
| 12 ÷ ½ | IntegerDividend | FractionDivisor | TwoDigitDividend | Exempt |
| ½ ÷ 12 | FractionDividend | IntegerDivisor | Exempt | TwoDigitDivisor |
| 1.5 ÷ 3 | DecimalDividend | IntegerDivisor | Exempt | SingleDigitDivisor |
| 3 ÷ 1.5 | IntegerDividend | DecimalDivisor | SingleDigitDividend | Exempt |
| (8 + 4) ÷ 3 | IntegerDividend | IntegerDivisor | TwoDigitDividend | SingleDigitDivisor |
| 12 × 3 | Empty | Empty | Empty | Empty |

The compound example uses 12 as the quantity being divided. Its general
operand count and extrema still use 8, 4 and 3.

### Reference frames under review

The fourteenth lens, `referenceFrames`, has a conflict check but no mandatory
coverage rule. All 164 supplied in-domain labels and 52 outside are
`SingleFrameOfReference`. The other 4,062 in-domain rows need a decision
about applicability before an absent frame can be scored as empty.

**Agreed for the five same-whole standards.** Only the two comparison Areas
used by 3.NF.A.3d justify a new shared presence rule. Either
`FractionCommonNumeratorComparison` or `FractionCommonDenominatorComparison`
requires one concrete frame label. Keep the existing same-whole requirements
for 4.NF.B.3a, 4.NF.B.3d, 4.NF.C.7 and 5.NF.A.2 in their targets and
generators or views. See the [decision and removal test](reference-frames.md#same-whole-requirements).

**Remaining proposals.** Count the reference systems the learner must use.
Keep LD-FRAME-CONFLICT-01. A justified annotation can be supplied without
a general presence rule. Only a confirmed absence of a relevant frame
justifies an active empty set.

| Evidence | Proposed outcome |
| --- | --- |
| One shared whole, one measurement scale or one coordinate system | `SingleFrameOfReference`, even across diagrams, partitions or notation changes |
| Different wholes, conversion between measurement scales or coordination of distinct coordinate systems | `MultipleFramesOfReference` |
| The exercise requires no reference system, such as a bare integer sum | Active, empty |
| The same or different reference systems cannot be established | Review the task contract and exempt unresolved cases |

The [reference-frame review](reference-frames.md) and its
[configuration list](reference-frame-configurations.csv) cover every in-scope
generator and view pair in the pinned CCSS and KMK snapshot. The initial
inventory describes candidate answers. A fixed answer for a view alone does
not justify a shared annotation rule. Keep unresolved omissions inactive.
The percentage example has identical labels for two different reference-frame
requirements.

Use these cases to test coverage independently of existing frame annotations.

- All 394 eligible [same-unit word problems](../../src/visuals/views/measurement/measurement-word-problem-same-unit/checklist.md)
  lack a frame label. The view guarantees one measurement unit. Check for
  `SingleFrameOfReference` here and on the [common-whole bars](../../src/visuals/views/fractions/fractions-equivalence-unit-scaling/checklist.md).
- All 176 eligible renderings under `UnitConversion`, including its structural
  descendants, lack a frame label. Check each view before adopting this Area
  as a trigger for `MultipleFramesOfReference`. The [conversion tables](../../src/visuals/views/measure/measure-conversion-table/checklist.md)
  include hours to minutes, so counting labels ending in `Scale` would miss cases.
- The [removal review](reference-frames.md#review-of-the-58-potential-removals)
  records the decision to score the frame lens as empty for six notation
  conversions and four meter-based rewrites. Preserve the separate number-line task.

## Work in order

### 1. Establish which domains are complete

- [x] Audit the twelve released lenses against both standards, the pinned
  physical union, removal tests and saved CCSS predictions.
- [x] Agree on the first eleven lenses and the two division type lenses.
  Record the ontology dependencies and coverage decisions above.
- [x] Inventory all 254 eligible generator and view pairs for reference frames.
  Split the seven pairs with distinct configuration branches.
- [ ] Review the [proposed rules and remaining decisions](reference-frames.md).
  Check all supported draws before requiring a frame or scoring an empty set.
- [ ] Verify the released ontology, pin it and resolve the fourteen families.
  Check disjoint membership, concrete leaves, eligibility and exact-count
  ancestry. Recheck decimal forms such as 3.0 against the published definitions.
  Update the [policy inventory](../harness/checks.md#human-approval-for-policy-changes)
  for the planned declaration, test, documentation and validation changes.
- [ ] Re-run the [baseline checks](lens-supervision-audit.md) for all fourteen
  families. Include joint removals of roles, widths and counts. Check the
  12 numeric and 266 count cases where removing related annotations can
  disable their own coverage check. Review deferred jug and shape tasks,
  visible quantity representations and the 3,218 voluntary base labels.

### 2. Complete one arithmetic domain end to end

Start with direct, single-step operations on two integers where the learner finds
the result. The [pair generator](../../src/generators/arithmetic/arithmetic-ops-pairs/spec.ts)
with [boxes](../../src/visuals/views/operations/operations-boxes/checklist.md) or
[vertical calculations](../../src/visuals/views/operations/operations-vertical/checklist.md)
provides 134 candidate renderings with just one operation Area. All currently
supply only largest width. These counts describe the current snapshot.

| Operation | Train | Validation | Expected division types and widths after repair |
| --- | ---: | ---: | --- |
| Addition | 52 | 12 | All four empty |
| Subtraction | 30 | 4 | All four empty |
| Multiplication | 16 | 0 | All four empty. Add a test fixture for the missing validation case. |
| Division | 16 | 4 | Both integer types and both widths required |

- [ ] Verify every admitted configuration and both modes. Prove the operation
  and direct result task from the complete selection and view contract. A single
  Area match, module name or missing literal Division cannot establish this.
- [ ] Complete smallest and largest widths independently on all 134 candidates.
  Supply the two integer types and both role widths for division at the
  generator under [SPEC-G3](../spec-generator.md#spec-g3--declare-the-area-and-scope-capabilities-the-math-produces)
  and [SPEC-13](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).
  Check the supported draws when widths can vary. Reject missing required roles,
  spurious supplied roles and labels that contradict the selected task.
- [ ] Remove each required type and width separately and together. Require
  failure even when both operand extrema remain. Inject a divisor type or
  width into a direct addition and require rejection. Test the two example
  predictions above at the individual label level. Review existing positives
  against the domain before enabling it.
- [ ] Treat gold repairs separately from the export. Predict and measure effects
  on draws, metadata, QA inputs and the evidence pin using the
  [harness guide](../harness/harness-changes.md). Preserve atomic splits and
  image identities wherever the underlying task is unchanged. Review any churn
  before accepting a new baseline.

### 3. Check boundaries before expanding

The v0.40.0 review set contains 610 eligible renderings across `Division`,
`DivisionKnownFactDerivation`, `DivisionPartialQuotients`,
`DivisionStandardAlgorithm`, `PartitiveDivision` and `QuotativeDivision`.
The learner action still determines whether a division is assessed.

| Baseline group | Renderings | Review needed |
| --- | ---: | --- |
| Covered by LD-OPERANDS-02 | 392 | None supplies either type. 382 lack dividend width and 308 lack divisor width. |
| Both types supplied | 104 | 42 integer dividends and 44 integer divisors lack their respective widths. The two counts overlap. |
| Remaining candidates | 114 | Both types absent. Check the task and operand evidence for each role, including the 24 existing divisor widths. |

- [ ] Verify partial quotients and integer standard algorithms as distinct
  division contexts. Keep LD-SYMBOLIC-WIDTH-01 effective. Cover known-fact
  derivation, inversion, mixed operations, specialized Areas, fractions,
  decimals and symbolic tasks with separate fixtures.
- [ ] Review the 98 measurement divisions separately. Preserve the supplied
  divisor width across 74 integer-only, 12 mixed integer/fraction and 12 decimal
  rows. Determine both types from the operands and verify each required width.
  Test reversed mixed operands, missing types, a decimal on either side,
  multiple divisions, unknowns and a known integer with an unknown counterpart.
- [ ] Test count precision for repeated inputs, nested operations and counts
  above four. Verify the two- through four-operand labels belong to
  `MultipleOperands`. Reject a generic `OperandCardinality` as a substitute.
- [ ] Extend the agreed coverage to the remaining domains. Check each lens
  independently for missing, incomplete, extra and conflicting annotations.
  Keep the range overflow exception separate from omissions requiring repair.
- [ ] Include the 55° + 75° diagram as an outside-domain control, the eight
  out-of-scope partial-quotients positives, and the multiplication pair with
  different range annotations in question and solution. Do not derive coverage
  from the other rendering or a curriculum alias.

### 4. Export and verify the agreed mask

- [ ] Keep declarations in `src/validation/`, contracts in `src/types/` and
  evaluation in `src/lib/`. Reuse the existing dependency evaluation, coverage
  and registry. Preserve the distinction between supplied lenses and the final
  supervision set. Carry the result from the physical audit to the
  [eligible release selection](../../src/lib/evidence-release.ts) before compact
  metadata drops the resolved context.
- [ ] Propose a versioned `lens-supervision.json` with one row per public
  `(split, file_name)` and sorted unique `active_lens_ids`. Use `train` and
  `validation` and deterministic path order. Keep the existing metadata shape
  and publish the fourteen-lens catalog with the new release. Preserve the
  original catalog and scoring of legacy releases.
- [ ] Bind the revision, source SHA, locked ontology, catalog checksum, supervision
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
