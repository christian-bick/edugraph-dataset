# Reference frames for issue #31

The [implementation plan](lens-supervision.md#reference-frames-under-review)
needs a way to tell when an exercise requires a frame of reference, including
on examples that currently have no frame label. This is a **proposal for
review**. The [full configuration list](reference-frame-configurations.csv)
gives the generator, view, distinguishing condition, proposed outcome,
selection and rendering counts, rationale and path to the view checklist.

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
`FractionReferenceComparison` trigger for benchmark tasks. Neither a visual
fraction model alone nor `MeterScale` with `DecimalEquivalence` is sufficient.

In an in-memory removal test on the pinned snapshot, the two comparison
Areas identified exactly 46 CCSS selections and 10 physical renderings.
No KMK selections triggered. Restoring the concrete single-frame label
satisfied all 56 checks. The generic parent satisfied none.

## Review of the 58 potential removals

These decisions supersede the corresponding suggestions in the initial
configuration list. A missing trigger alone cannot establish that a positive
is wrong. Keep target matching intact when changing generator or view capabilities.

| Group | Renderings | Decision for implementation |
| --- | ---: | --- |
| Fraction and decimal notation, including lengths in meters | 10 | Remove the frame label and supervise the empty set |
| Fraction decomposition | 6 | Remove the frame label and supervise the empty set |
| Multiplication involving fractions | 12 | Remove the frame label and supervise the empty set |
| Fraction addition and subtraction | 16 | Remove the frame label and supervise the empty set |
| Fraction equivalence and scaling | 14 | Under review |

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
14 renderings use bars or grids. Two ask for an equivalence judgment,
ten ask the learner to complete and explain an equivalent fraction, and
two ask for a missing numerator only. The [grade 3 targets](../../src/spec/ccss/grade-03.ts)
receive the label from the views. The grade 4 scaling and tenths-to-hundredths
targets explicitly require it. Review only the visual-model variants here.
The separate number-line variant of 4.NF.A.1 shares the scaling target builder.

## What the learner must coordinate

Identify the whole, scale, origin or spatial reference that gives the
quantities or relations their meaning. Then ask whether the learner must
move between different references to complete the task.

| Inventory outcome | Proposed answer when justified | Example |
| --- | --- | --- |
| `single` | `SingleFrameOfReference` | Compare fractions on two bars representing the same whole. |
| `multiple` | `MultipleFramesOfReference` | Express a length in meters and centimeters, or compare fractions of different wholes. |
| `empty` | Activate the lens with no correct members. Reject either frame label. | Evaluate a bare integer expression. |
| `per rendering` | The selection admits different answers. Use the actual problem and view to distinguish them. | A second percentage may apply to an updated price or to the original principal. |
| `review` | Resolve the interpretation or establish stronger evidence before extending coverage. | Decide whether computing a rate requires changing a reference system. |

The last two entries describe work for the dataset owner. They add no labels
or classifier states. Until resolved, keep an absent lens inactive. Always
retain supplied positives and reject contradictory labels under
LD-FRAME-CONFLICT-01. The generic `ReferenceFrameComplexity` cannot satisfy
a required concrete answer.

## Inventory and scope

The [pinned v0.40.0 audit](lens-supervision-audit.md#reproduction-and-limits)
has 151 eligible generators and 231 eligible views in **254 distinct pairs**.
Seven pairs need separate configuration rows, giving 262 rows in the list.
Every in-scope pre-draw selection and physical rendering matched one row.
The inventory is exhaustive for this snapshot. The proposed outcomes still
need review and tests over the draws each configuration permits.

| Proposed outcome | List rows | CCSS selections | KMK selections | Distinct renderings | Already labeled single |
| --- | ---: | ---: | ---: | ---: | ---: |
| Single | 89 | 7,912 | 1,256 | 1,314 | 164 |
| Multiple | 10 | 152 | 44 | 184 | 0 |
| Empty | 133 | 2,492 | 473 | 2,488 | 0 |
| Per rendering | 2 | 19 | 1 | 20 | 0 |
| Review | 28 | 2,353 | 792 | 220 | 0 |
| **Total** | **262** | **12,928** | **2,566** | **4,226** | **164** |

The first two groups contain 1,334 unlabeled candidates. The inventory
alone creates no obligation to supply them. The 2,488 empty cases are
candidates for rejecting extra predictions. Do not treat the other 240
renderings as negatives.

Apply the [Area boundary](../../src/validation/label-dependency-activation.ts)
first. Fifty outside renderings use generator and view pairs also seen inside
it. Preserve the 52 existing outside positives on measurement line plots.
Questions and solutions are separate renderings. Shared CCSS and KMK images
count once in the rendering column. Selection counts are separate per standard.

## Where a fixed decision looks possible

These are the proposed rules behind the fixed rows. Each example depends on
the learner action and evidence that the generator and view guarantee.

| Required reference | Renderings | Why |
| --- | ---: | --- |
| One measurement scale or benchmark | 766 | 714 fixed-scale tasks, 48 centimeter stories and 4 banknote-only stories. A named unit can be sufficient without a graduated instrument. |
| One number axis | 238 | Locating, reading, moving, estimating or rounding on a scale. A magnified interval keeps the same unit and origin. |
| One whole or consistently partitioned amount | 210 | 142 shared-whole and 68 equal-part or division models. Equivalent fractions, multiple copies and alternative notation can preserve the whole. |
| One time scale | 58 | Clock readings and elapsed times stay on one timeline. |
| One signed reference | 20 | A contextual zero, a fixed elevation or temperature scale, or a change relative to the same datum. |
| One spatial reference | 14 | Four single-grid tasks and ten positions relative to a fixed object. Both coordinate axes belong to one system. |
| One percentage base | 8 | Find a percentage, recover its whole or compare a difference with the original or accepted value. |
| Multiple measurement scales | 184 | 176 under `UnitConversion`, 4 comparing unit sizes for one extent and 4 converting an input for a [calculation chain](../../src/generators/measurement/dimensioned-quantity-models/generator.ts). |

Changing the partitions on [fraction bars](../../src/visuals/views/fractions/fractions-equivalence-unit-scaling/checklist.md)
preserves the whole. Comparing [two unit sizes](../../src/visuals/views/measure/measure-unit-scale-relation/checklist.md)
asks the learner to relate two measuring units. The drawings can look alike.
The requested reasoning distinguishes them.

The proposed **empty** cases comprise 1,038 symbolic calculations and number
relations, 914 object counts and grouping tasks, 416 place-value or notation
tasks, 58 pattern tasks, 24 uncalibrated comparisons and attribute or tool
choices, 20 shape tasks and 18 place-value area models. A quantity, diagram,
table, second representation or word problem alone does not establish a frame.

## Seven pairs that need configuration tests

The CSV uses exact generator and view IDs. Within the pinned configurations,
`all` means every in-scope selection of that pair. For the other rows, test
the following positive evidence. Recheck the coverage of each branch when a
configuration changes. Never infer the object-story branch from an accidentally
omitted scale annotation.

| Generator and affected views | Evidence and proposed result |
| --- | --- |
| `arithmetic-ops-pairs` with `operations-word-problem-within-100` or its `-inversion` view | [Length context](../../src/visuals/views/operations/operations-word-problem-within-100/spec.ts) with `CentimeterScale` gives single (24 + 24). Confirmed object stories give empty (44 + 40). |
| `proportionality-candidates` with `proportional-relationship-classification` | A Cartesian graph gives single (4). A table (4) needs the ratio decision below. |
| `rational-operation-contexts` with `rational-operation-context-interpretation` and `rational-problem-calculations` with `rational-context-problem` | Signed addition or subtraction stays on one scale (2 + 4). Multiplication or division involving rates needs review (4 + 12). |
| `currency-arithmetic` with `currency-word-problem` | Banknotes alone give single (4). Coins alone need the printed and requested units (18). Mixed coins and notes need a decision on the role of the pictures (20). |
| `multistep-percent-relations` with `multistep-percent-problem` | Rate determination uses one base (4). The application branch (2) admits both fixed and changing bases. |

### Two cases that labels alone cannot settle reliably

- **Percentages.** In training instance 0 of `7.RP.A.3-multistep-percent~b2499def`,
  both renderings have identical labels. The question marks up $50 by 20%
  and discounts the new $60 price by 10%. The solution independently draws
  three years of simple interest on the same $60 principal. The proposed
  answers are multiple and single, respectively. The [generator](../../src/generators/ratio/multistep-percent-relations/generator.ts)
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

## Decisions still needed for 220 renderings

The following recommendations are deliberately separate from fixed coverage.
An unresolved case stays open even when a neighboring view has a clear answer.

| Cases | Renderings | Proposed test for review |
| --- | ---: | --- |
| Running score | 76 | Use empty if the score merely supplies a calculation. Require single if the learner interprets changes on a fixed score scale or relative to a stated zero. |
| Rates, derived units and signed rate stories | 46 | Test whether the task actually changes a reference. A fixed speed can relate distance and time without converting either. Flag conversions within a dimension as multiple. |
| Contextual fraction division | 22 | Inspect the chosen model and the information the view exposes. Sharing a fixed amount can stay single. Check rate stories and missing rectangle sides separately. |
| Ratio tables, language, proportionality tables and batch scaling | 22 | A common consequent can align two ratios. Decide whether the original quantities or batches serve as separate reference wholes. |
| Mixed banknotes and coins | 20 | If dollars alone suffice and the pictures are redundant, use single. Require multiple when the learner must translate cent values to dollars. |
| Decompositions and multiplicative comparisons | 12 | Require single when the original collection or comparison quantity is an explicit reference whole. Otherwise use empty. |
| Decimal division and multiplication models | 6 | Check whether a divisor-sized group becomes a new whole. For example, 39 hundredths divided into groups of 16 leaves 7/16 of a group. Check whether a grid fixes one whole throughout multiplication. |
| Choosing or interpreting formula units | 6 | Inspect the recorded and required units. The generator can draw meters or kilometers. A unit conversion matters only if the learner must carry it out. |
| Choice of rational form and nested decimal intervals | 10 | An equivalent rewrite alone gives empty. A task that requires a shared whole or an explicit axis gives single. |

## How to verify before enforcement

1. Reproduce the [baseline](lens-supervision-audit.md#reproduction-and-limits).
   In each strict audit, join the checked selection IDs to the subject records.
   Count the 12,928 CCSS and 2,566 KMK selections separately. For stored images
   use the physical union of checked renderings. Keep resolved Areas and mode.
2. Match by generator, view and the reviewed configuration condition, ignoring
   all frame labels. Require exactly one inventory row per eligible subject and
   flag stale or new cases for review. The inventory is a planning checklist.
   Implement the eventual checks in the existing validation machinery.
3. Verify that every supported draw satisfies a proposed fixed rule. Test
   question and solution separately. Include equal and different wholes,
   a zoomed line, a graph versus a table, both currency cases and both
   percentage bases. Do not copy the other rendering's decision.
4. Remove a required label, substitute its opposite, supply only the parent
   and supply both. Each must fail. Inject either member into an active empty
   case and require failure. Check that exempt omissions remain unscored and
   existing positives stay visible. A new or unrecognized configuration
   cannot silently default to an empty set.
