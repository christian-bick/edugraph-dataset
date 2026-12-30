# Reference frames for issue #31

The [supervision plan](lens-supervision.md#reference-frames) separates two
questions. **Do other annotations require a frame?** If so, **which frame
does this rendering use?** All seven groups of presence rules and the
disposition of existing labels are agreed. The [presence rule](../../src/validation/label-dependencies.ts)
requires a concrete frame and the [conflict check](../../src/validation/label-lenses.ts)
rejects a conflicting pair. The [reviewed task rules](../../src/validation/lens-supervision.ts)
check the frame claims. The agreed domain-wide default also supervises
empty sets on tasks without a specific rule. Counts below describe the
v0.40.0 baseline before the gold repairs.

## Decision for each rendering

Apply the [Area boundary](../../src/validation/label-dependency-activation.ts)
first. At least one resolved Area must belong to Arithmetic or
IntuitiveMathematics. All must belong to either branch or FormalMathematics.
Outside this boundary, preserve supplied positives, including the 52 on
measurement line plots. Leave an absent lens inactive there.

Inside the boundary, the frame lens is active by default. Check the
following evidence independently of the prediction. Evaluate the
question and solution separately.

| Evidence | Dataset requirement | Training and scoring |
| --- | --- | --- |
| A shared trigger matches or the authored task requires a reference | Require exactly one concrete member. Missing gold fails validation. | Require that member and reject the other. |
| A task supplies a justified frame without a shared trigger | Verify the claim against the task and retain it. | Score the supplied member exactly. |
| The task uses no meaningful reference | Require an empty set. | Reject either frame prediction. |
| Applicability is unresolved and no member is supplied | Flag the evidence gap for dataset review. | Resolve the case before exporting the mask. |

The absence of a shared trigger leaves the lens active. Check for any
task-specific requirement. If no reference is relevant, export the active
lens ID with no frame labels. No explicit negative label is needed. A supplied
positive always receives supervision. Keep LD-FRAME-CONFLICT-01, which
forbids both members together. The parent `ReferenceFrameComplexity`
cannot satisfy a concrete requirement.

**Choosing the member.** Count the references the learner must actually
use. Choose `SingleFrameOfReference` for one shared whole, scale, baseline
or coordinate system. Choose `MultipleFramesOfReference` when the learner
must coordinate different wholes, scales, bases or coordinate systems.
Two axes on the same grid still form one system. Changing partitions,
notation or the number of pictures does not by itself establish any frame.

**Running scores.** For the 76 score renderings, use active empty when the
score merely supplies arithmetic context. Require single when the learner
must interpret the score relative to a meaningful fixed baseline. Zero or
a signed number alone cannot decide this. Check the actual task before
assigning either outcome. Bare arithmetic without a reference is active empty.

## Shared presence rules

Each row is independently sufficient. Match a resolved Area
including its structural descendants, or the specified Scope annotation.
Require only one member even when several conditions match. Curriculum IDs,
generator names and view names never trigger this check. The counts come
from the [pinned v0.40.0 audit](lens-supervision-audit.md#reproduction-and-limits).

| Other annotations requiring one concrete member | Renderings | Already labeled | Missing |
| --- | ---: | ---: | ---: |
| Area `FractionReferenceComparison` | 16 | 16 | 0 |
| Area `FractionCommonNumeratorComparison` or `FractionCommonDenominatorComparison` | 10 | 10 | 0 |
| Scope `Numberline` | 236 | 46 | 190 |
| Scope `CartesianCoordinateSystem` | 4 | 0 | 4 |
| Area `SpatialPosition` | 10 | 0 | 10 |
| Area `UnitConversion` or `UnitScaleRelation` | 180 | 0 | 180 |
| Area `PercentageRateApplication` or `PercentageRateDetermination` | 10 | 0 | 10 |
| **Distinct renderings** | **466** | **72** | **394** |

The unit row counts 176 conversion cases and four further unit-scale cases.
Of these 180, 172 match both Areas. The trigger requires presence even when
the other annotations cannot decide single versus multiple. For instance,
two rates can use the same principal or successively updated prices.

The in-memory test removed all frame labels before evaluating the seven
groups together. The existing dependency evaluator then required a member
on 6,157 CCSS selections, 1,928 KMK selections and 466 distinct renderings.
Supplying only the parent resolved none of those checks. Either concrete
member satisfied the presence check in all 8,551 cases. The task must still
verify which one is accurate. None of the 58 planned removals triggered.

## Disposition of existing labels

Of 4,226 in-domain renderings, 164 currently carry `SingleFrameOfReference`.
**Keep 106 and remove 58.** The 106 comprise 26 fraction comparisons,
46 number-line cases and 34 task-specific requirements below. Repairing the
394 omissions brings the expected count to **500 labeled renderings** on
this snapshot. Review the other unlabeled cases independently.

## Same-whole requirements

Of the five CCSS cases reviewed together, **only 3.NF.A.3d adds a shared
presence rule**. Apply it inside the existing Area boundary whenever either
`FractionCommonNumeratorComparison` or `FractionCommonDenominatorComparison`
is resolved. The rule uses the mathematical comparison, independent of the
standard ID, generator, view and existing frame labels. Require exactly one
concrete member. The current tasks compare fractions of one whole and
therefore supply `SingleFrameOfReference`.

| CCSS requirement | In-domain renderings | Enforcement |
| --- | ---: | --- |
| 3.NF.A.3d, common numerator or denominator | 10 | New shared presence rule plus existing target requirement |
| 4.NF.B.3a, interpreting fraction addition and subtraction | 4 | Retain the same-whole target and its supporting capabilities |
| 4.NF.B.3d, fraction word problems | 6 | Retain the same-whole target and its supporting capabilities |
| 4.NF.C.7, comparing decimals | 8 | Retain the same-whole target and its supporting capabilities |
| 5.NF.A.2, fraction word problems | 16 | Retain the same-whole target and its supporting capabilities |

The other 34 annotations stay supervised. The task requirements establish
the shared whole. Combinations of operation, learner action, operand count
or decimal notation alone do not establish it generally. Keep the separate
`FractionReferenceComparison` trigger for benchmark tasks and comparisons
of unlike fractions. Neither a visual fraction model alone nor `MeterScale`
with `DecimalEquivalence` is sufficient.

In an in-memory removal test on the pinned snapshot, the two comparison
Areas identified exactly 46 CCSS selections and 10 physical renderings.
No KMK selections triggered. Restoring the concrete single-frame label
satisfied all 56 checks. The generic parent satisfied none.

## Agreed removals

Remove `SingleFrameOfReference` and score the lens as **active empty** in
all five groups. These decisions supersede the initial inventory. Each
applies to the reviewed tasks only. Preserve independently required labels
when a generator or target builder serves several tasks.

| Group | Renderings | Why the frame is incidental |
| --- | ---: | --- |
| Fraction and decimal notation, including lengths in meters | 10 | Rewrite one given value. |
| Fraction decomposition | 6 | Regroup a quantity with a fixed fractional unit. |
| Multiplication of a fraction by a whole number | 12 | Count equal copies. |
| Fraction addition and subtraction | 16 | Calculate with an already supplied whole. |
| Fraction equivalence and scaling | 14 | Recognize or construct an equivalent partition. |
| **Total** | **58** | |

**Notation (4.NF.C.6).** The learner rewrites the same value. The meters
example supplies the length and retains its unit. Remove
`SingleFrameOfReference` from the two conversion variants and one measurement
variant of the [targets](../../src/spec/ccss/grade-04.ts) and from the
[decimal-to-fraction](../../src/visuals/views/numbers/numbers-decimal-to-fraction/spec.ts),
[fraction-to-decimal](../../src/visuals/views/numbers/numbers-fraction-to-decimal/spec.ts)
and [measurement](../../src/visuals/views/numbers/numbers-decimal-measurement/spec.ts)
views. Preserve the separate number-line task. Verify that the three affected
variants still match after the coordinated change.

**Decomposition (4.NF.B.3b).** Two renderings use a proper fraction and
four use a mixed number. The learner regroups a given quantity into two sums
while the fractional unit stays fixed. Remove `SingleFrameOfReference` from
both [decomposition targets](../../src/spec/ccss/grade-04.ts) and from the
`decompose-proper` and `decompose-mixed` profiles. The [fraction arithmetic
generator](../../src/generators/fraction/fraction-arithmetic/spec.ts) currently
supplies the label unconditionally. Make it conditional and verify that the
same-whole tasks above still match.

**Multiplication (4.NF.B.4a–c).** Two renderings ask how many copies of a
unit fraction form a quantity. Four ask for a whole-number product using
unit fractions. Six ask for the total length of ribbon for identical kits.
The given unit stays fixed as the learner counts equal copies. Remove
`SingleFrameOfReference` from all five [target variants](../../src/spec/ccss/grade-04.ts)
and the `unit-fraction-multiple`, `whole-number-fraction-product-proper` and
`whole-number-fraction-product-improper` profiles. Preserve the frame label
on the addition and subtraction stories that require a shared whole. This
decision covers multiplication by a whole number only.

**Addition and subtraction (4.NF.B.3c, 4.NF.C.5 and 5.NF.A.1).** Four
renderings use mixed numbers with like denominators, two add tenths and
hundredths, and ten require a common denominator. The exercise supplies
the whole. Rewriting the fractions changes the partition of that whole.
Remove `SingleFrameOfReference` from the two mixed-number targets and the
tenths addition target in [grade 4](../../src/spec/ccss/grade-04.ts).
The [5.NF.A.1 targets](../../src/spec/ccss/grade-05.ts) already omit it.
Stop supplying it for these [calculations](../../src/visuals/views/fractions/fractions-operation-model/checklist.md).
Preserve the interpretation and [word problem](../../src/visuals/views/fractions/fractions-word-problem/checklist.md)
requirements in 4.NF.B.3a, 4.NF.B.3d and 5.NF.A.2. Test the same operands
and operation in both calculation and story contexts.

**Equivalence and scaling (3.NF.A.3a–b, 4.NF.A.1 and 4.NF.C.5).** The
bars or grids already align the wholes. Two renderings ask for recognition,
four for generation and explanation, four for scaling and four for rewriting
tenths as hundredths. The learner judges or constructs an equivalent fraction
without having to establish a common reference.

- Remove the label from the [recognition](../../src/visuals/views/fractions/fractions-equivalence-model/spec.ts),
  [explanation](../../src/visuals/views/fractions/fractions-equivalence-explanation-model/spec.ts)
  and [completion](../../src/visuals/views/fractions/fractions-equivalence-completion-model/spec.ts)
  views and adjust their tests. The [grade 3 targets](../../src/spec/ccss/grade-03.ts)
  already omit it.
- In [grade 4](../../src/spec/ccss/grade-04.ts), move the shared requirement
  in `equivalentFractionScalingBuilder` onto its `Numberline` variant only.
  Preserve those six number-line renderings. Remove the requirement from
  `tenthsToHundredthsBuilder`. Leave the separate grade 5 unit-scaling
  view and the same-whole comparison tasks unchanged.

## Reading the configuration inventory

The [configuration list](reference-frame-configurations.csv) covers 151
generators and 231 views in 254 distinct pairs. Seven pairs have separate
conditions, giving 262 rows. Every checked selection and in-domain rendering
matched one row. The count of 12,928 CCSS and 2,566 KMK selections is per
standard. Count each shared physical rendering once, with separate rows for
question and solution. Fifty out-of-domain renderings share generator and
view pairs with eligible ones. Apply the Area boundary before matching.

Use the last three columns for this review. `retain_single` and
`remove_single` split `existing_single`. `required_additions` counts
unlabeled renderings covered by the agreed triggers. A zero in this
column says nothing about whether an absent lens is active. The
`initial_proposal` and `initial_evidence` columns preserve the exploratory
audit for comparison. They do not determine supervision.

The [same-unit word problems](../../src/visuals/views/measurement/measurement-word-problem-same-unit/checklist.md)
are a useful control. Their 394 unlabeled renderings are **disjoint** from
the 394 required additions. A named unit, drawing, table or story alone
does not require a frame. A conversion such as hours to minutes in the
[conversion tables](../../src/visuals/views/measure/measure-conversion-table/checklist.md)
requires coordinating scales even without two labels ending in `Scale`.

### Configuration checks

Within the inventory, `all` means every in-scope selection of that pair.
The seven split pairs use the following evidence. A condition locates the
task for inspection. Recheck each branch when a configuration changes.

| Generator and affected views | Evidence to verify |
| --- | --- |
| `arithmetic-ops-pairs` with `operations-word-problem-within-100` or its `-inversion` view | Distinguish [length](../../src/visuals/views/operations/operations-word-problem-within-100/spec.ts) (24 + 24) and object stories (44 + 40). Verify the context independently of an omitted scale label. |
| `proportionality-candidates` with `proportional-relationship-classification` | Check the Cartesian graph (4) and the table (4) separately. |
| `rational-operation-contexts` with `rational-operation-context-interpretation` and `rational-problem-calculations` with `rational-context-problem` | Distinguish signed addition or subtraction (2 + 4) and multiplication or division involving rates (4 + 12). |
| `currency-arithmetic` with `currency-word-problem` | Check the printed and requested units for banknotes (4), coins (18) and mixed stories (20). |
| `multistep-percent-relations` with `multistep-percent-problem` | Check the base in rate determination (4) and application (2). The latter permits fixed and changing bases. |

### Two cases that labels alone cannot settle reliably

- **Percentages.** In training instance 0 of `7.RP.A.3-multistep-percent~b2499def`,
  both renderings have identical labels. The question marks up $50 by 20%
  and discounts the new $60 price by 10%. The solution independently draws
  three years of simple interest on the same $60 principal. Use multiple for the question
  and single for the solution. The [generator](../../src/generators/ratio/multistep-percent-relations/generator.ts)
  already distinguishes linked adjustments from simple interest. Use that
  distinction and check which amount each rate uses.
- **Money.** In training instance 0 of `2.MD.C.8-currency-word-problems~2214006a`,
  the question asks for $1 minus 75¢ in cents. The solution uses 50¢ minus
  25¢. Both use the same coin profile. The [formatting helper](../../src/visuals/views/currency/currency-word-problem/helpers.ts)
  can switch units at 100¢. Compare the units of the givens and required
  response. The internal storage unit alone cannot decide the frame.

For these two branches, either split the allowed choices so each guarantees
one outcome or derive it from the actual typed problem and view before
export. A script working only with the released labels cannot reconstruct
these choices in general.

### Other configurations to check

Of the initial 220 renderings marked `review`, the 76 running scores now
have a decision criterion. For the other 144, use these questions to check
the task evidence. These are inspection counts and can overlap with agreed
triggers. A trigger can establish presence while the choice of member still
requires inspection.

| Cases | Renderings | Test for review |
| --- | ---: | --- |
| Rates, derived units and signed rate stories | 46 | Test whether the task actually changes a reference. A fixed speed can relate distance and time without converting either. Flag conversions within a dimension as multiple. |
| Contextual fraction division | 22 | Inspect the chosen model and the information the view exposes. Sharing a fixed amount can stay single. Check rate stories and missing rectangle sides separately. |
| Ratio tables, language, proportionality tables and batch scaling | 22 | A common consequent can align two ratios. Decide whether the original quantities or batches serve as separate reference wholes. |
| Mixed banknotes and coins | 20 | Does the learner need to translate cents into dollars, use a single scale or simply calculate with given amounts? |
| Decompositions and multiplicative comparisons | 12 | Does the learner need to interpret a quantity relative to the original collection or comparison quantity? A given collection alone is insufficient. |
| Decimal division and multiplication models | 6 | Check whether a divisor-sized group becomes a new whole. For example, 39 hundredths divided into groups of 16 leaves 7/16 of a group. Check whether a grid fixes one whole throughout multiplication. |
| Choosing or interpreting formula units | 6 | Inspect the recorded and required units. The generator can draw meters or kilometers. A unit conversion matters only if the learner must carry it out. |
| Choice of rational form and nested decimal intervals | 10 | An equivalent rewrite alone gives empty. A task that requires a shared whole or an explicit axis gives single. |

## How to verify before enforcement

1. Reproduce the [baseline](lens-supervision-audit.md#reproduction-and-limits)
   and the counts above. Check the Area boundary and the configuration row
   for every selection and physical rendering with all frame labels removed.
   Flag new or stale configurations. Use the existing dependency evaluator
   for shared triggers. The CSV is an audit record.
2. Coordinate changes to the 15 CCSS target variants that request the label
   and the capabilities supplying all 58 labels. The six other affected
   variants already omit it. Compare matches by task and variant before and
   after the change, accounting for regenerated label hashes. Check for
   unsupported targets, unintended rerouting, changed aliases and split or
   image churn. Run strict CCSS and KMK audits, including shared benchmarks.
3. Supply the correct concrete member for each of the 394 omissions using
   the generator and view evidence. Verify that every triggered rendering
   has exactly one member and that the 58 removals remain active empty.
   Reconcile the expected 500 in-domain positives against the new snapshot
   and explain any changes to the task population.
4. Check all supported draws before enabling each rule. Test both modes,
   equal and different wholes, number lines versus partitioned bars, a graph
   versus a table, both currency cases, both percentage bases and both
   score contexts. Verify the 106 retained positives and 52 outside positives.
5. For a required frame, remove the label and then try the parent alone.
   Both must fail coverage. Supply both concrete labels to test the conflict.
   Substitute the wrong member to test the task-specific check and scoring.
   Inject either member into an active empty case and require rejection.
   Verify that an eligible task without a shared trigger or a dedicated
   task rule still rejects spurious frames. Flag unresolved omissions for
   review and verify that none silently disables the lens.
