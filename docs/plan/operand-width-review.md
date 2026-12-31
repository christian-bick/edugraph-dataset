# Operand width review for issue #31

The [shared dependency](lens-supervision.md#require-both-operand-widths)
is agreed. The **282 images below** each lack one of the two operand
width families. All nine groups have agreed repairs. Implementation and
verification are pending. The 22 decimal conversion stories and six
coin additions discussed below fall outside the original 282. No group
name, generator or view ID enters the shared rule.

| Group | Images | Missing smallest | Missing largest | Treatment |
| --- | ---: | ---: | ---: | --- |
| [1. One-digit minimum](#1-one-digit-minimum) | 64 | 64 | 0 | **Agreed.** Declare a one-digit smallest operand. |
| [2. Two-number calculations](#2-two-number-calculations) | 48 | 28 | 20 | **Agreed.** Use the original pair and preserve draw probabilities. |
| [3. Expanded sums and long multiplication](#3-expanded-sums-and-long-multiplication) | 22 | 16 | 6 | **Agreed.** Use nonzero terms or original factors and refine generic widths. |
| [4. Strategy steps](#4-strategy-steps) | 46 | 34 | 12 | **Agreed.** Include each equation the learner must complete. |
| [5. Number patterns](#5-number-patterns) | 42 | 0 | 42 | **Agreed.** Use the requested transition and any required property explanation. |
| [6. Scaling by powers of ten](#6-scaling-by-powers-of-ten) | 4 | 4 | 0 | **Agreed.** Collect widths across all five multiplications. |
| [7. Conversion and time](#7-conversion-and-time) | 34 | 34 | 0 | **Agreed.** Count both conversion equations and use minutes after the starting hour for time intervals. |
| [8. Currency](#8-currency) | 16 | 14 | 2 | **Agreed.** Compare monetary value, then count the digits in the displayed unit. |
| [9. Multiplicative comparisons](#9-multiplicative-comparisons) | 6 | 2 | 4 | **Agreed.** Select the unknown before resolving widths. |
| **Total** | **282** | **196** | **86** | |

The [per-image inventory](operand-width-review.csv) lists the current width,
missing family, assessed inputs and agreed final sets. Each bracketed list
contains operands for one calculation. A vertical bar separates lists or
distinct labels. Read the sets independently for each rendering. Group 4
shows the effect of including separately requested steps.

## 1. One-digit minimum

Declare `SingleDigitSmallestOperand` in the four generators below. For
property exercises, add it only to the integer profiles. Preserve the
existing largest width on all 64 images. The minimum has one digit for
every supported draw in these profiles, so keep the mathematical inputs
and sampling logic unchanged.

| Task | Images | Reason |
| --- | ---: | --- |
| [Integer property exercises and score stories](../../src/generators/arithmetic/rational-property-relations/domain.ts) | 50 | The original three operands include one- and two-digit magnitudes. In `(3 + (−24)) + (−6)` they are 3, 24 and 6. The final adjustment is also one digit. Restrict the declaration to the integer profiles. |
| [Decomposing a whole number](../../src/generators/arithmetic/arithmetic-decompose/generator.ts) | 6 | Both positive addends are below 10, including in `10 = 7 + 3 = 2 + 8`. The total is a result. |
| [Operation tables](../../src/generators/arithmetic/arithmetic-operation-table/domain.ts) | 6 | The highlighted row uses 2–5 with inputs 0–6. Outputs such as 30 do not change either width. |
| [Power notation](../../src/generators/place-value/powers-of-ten/spec.ts) | 2 | The requested power has base 10 and exponent 0, 1 or 2. In `10²`, the exponent is the smaller operand. |

## 2. Two-number calculations

Use the two inputs to the original operation. Keep every
existing width. A width is fixed when all legal draws for the selected
configuration give the same missing label. The counts below are images,
so a configuration can occur more than once.

| Task | Missing family | Fixed | Varies | Widths in the actual preview draws |
| --- | --- | ---: | ---: | --- |
| [Equation judgments](../../src/generators/arithmetic/arithmetic-equation-judgment/domain.ts) | Smallest | 12 | 2 | 13 one-digit, 1 two-digit |
| [Counting on](../../src/generators/arithmetic/canonical-counting-strategy.ts) | Largest | 10 | 4 | 10 one-digit, 4 two-digit |
| [Counting back](../../src/generators/arithmetic/canonical-counting-strategy.ts) | Largest | 4 | 2 | 4 one-digit, 2 two-digit |
| [Offsets of ten](../../src/generators/counting/place-value-offset-domain.ts) | Smallest | 10 | 0 | All two-digit |
| [Offsets of one hundred](../../src/generators/counting/place-value-offset-domain.ts) | Smallest | 4 | 0 | All three-digit |
| **Total** | | **40** | **8** | |

Declare the missing width directly on fixed choices. For variable choices,
group the legal pairs by width before drawing. Weight each group by its
original probability so all existing exercises remain possible at the
same frequency. Check these boundaries across the full supported domain.

- **Equation judgments.** In `10 − 9 = 0` and `10 − 10 = 0`, the smallest
  operand changes from 9 to 10. The proposed answer still contributes to
  range and zero coverage. Only the two inputs determine operand widths.
- **Counting.** The same addition choice admits `9 + 2` and `10 + 1`.
  The same subtraction choice admits `6 − 1` and `10 − 1`. Use the original
  pair when the solution displays a sequence of unit steps. Include any
  [steps the learner must complete](#4-strategy-steps) independently.
- **Offsets.** In `74 − 10` and `873 − 10`, the smaller operand is 10.
  The 14 selected profiles constrain the start to be at least the step.
  In unrestricted profiles the start can be smaller. Compare both values
  before assigning a fixed width to an entire profile.

## 3. Expanded sums and long multiplication

Supply the missing family in every image and refine the
existing generic label wherever an exact width exists.

| Task | Images | Fixed pair | Variable pair | Existing generic labels to refine |
| --- | ---: | ---: | ---: | ---: |
| Expanded sums | 16 | 16 | 0 | 10 largest |
| Long multiplication | 6 | 1 | 5 | 6 smallest |
| **Total** | **22** | **17** | **5** | **16** |

**Expanded sums.** Compare the nonzero place-value terms, including terms
the learner must fill in. In `104 = 100 + 4`, the smallest has one digit.
In `110 = 100 + 10`, it has two. Across all 50 feasible combinations of
range and term count, each of the 29 [range choices](../../src/generators/place-value/place-value-expanded/range-profile.ts)
determines both catalog labels. Attach them to that choice and preserve
the existing [selection of numerals](../../src/generators/place-value/place-value-expanded/domain.ts).

Use the fallback independently for each family. Six largest terms exceed
the four-digit limit. In `708,000 = 700,000 + 8,000` the smallest term also
exceeds its three-digit limit, so keep `MultipleDigitLargestOperand` and
add `MultipleDigitSmallestOperand`.

**Long multiplication.** Compare the original factors. Ignore partial
products, shifted rows and carries. For `3,291 × 83`, use
`TwoDigitSmallestOperand` and `FourDigitLargestOperand`.
The [generator](../../src/generators/arithmetic/standard-algorithm-multiplication/domain.ts)
admits 8,975,330 ordered pairs across five product ranges. Two ranges
have a fixed width pair and three need weighted choices. The preview
includes one product above 1,000,000 with a fixed three- and four-digit
pair. Label that [fifth range](lens-supervision.md#long-multiplication-above-one-million)
with `NumbersSmaller10000000`. The other five images share a range
admitting two and four, three and three, or three and four digits.

Keep each of the five ranges equally likely for the unrestricted CCSS
target. Group the pairs by their widths within each range. Use the original
combined weight of each group, then preserve the relative weights of its
pairs. Verify that both exact smallest widths satisfy the
[5.NBT.B.5 target](../../src/spec/ccss/grade-05.ts) and that CCSS and KMK
still match. Retain only the most specific justified labels in final gold.

## 4. Strategy steps

Count the original operation and every equation the
[strategy view](../../src/visuals/views/operations/operations-add-subtract-strategy-view.tsx)
asks the learner to complete. Determine widths per equation, then retain
the distinct labels in each family. Apply the same interpretation to the
corresponding solution. Exclude worked examples, incidental intermediate
values and repeated explanations.

| Equation in one preview question | Operands | Smallest width | Largest width |
| --- | --- | ---: | ---: |
| `19 − 13 = ?` | 19 and 13 | 2 | 2 |
| `13 = 9 + ?` | 9 and 4 | 1 | 1 |
| `19 − 9 = ?` | 19 and 9 | 1 | 2 |
| `10 − 4 = ?` | 10 and 4 | 1 | 2 |

The hidden addend 4 is an operand. The 10 from `19 − 9` counts when
it becomes an input to the last equation.
Both width families therefore contain one- and two-digit labels. Every
requested equation has two operands, so the count remains `TwoOperands`.

| Effect of including the requested steps | Images |
| --- | ---: |
| Additional widths in both families | 15 |
| Additional smallest widths only | 15 |
| Additional largest widths only | 12 |
| Same widths as the original pair | 4 |

Refine 31 generic largest labels.
The [strategy generator](../../src/generators/arithmetic/integer-add-subtract-strategies/domain.ts)
has 38 supported strategy and range combinations. Twelve preview images
have fixed width sets within their current configuration and 34 vary.
Group legal draws by their complete sets and preserve existing weights.
Keep target constraints on the original pair distinct from the additional
step labels. For example, a near-double with two multi-digit addends
still uses a one-digit adjustment in the final step.

**Boundary with [Group 2](#2-two-number-calculations).** The counting
derivation view supplies the steps and asks for the operator alone.
The strategy view can also ask learners to fill in counting steps.
For `9 + 2` they complete `9 + 1` and `10 + 1`. Including the last
equation adds a two-digit largest operand only when the step is
assessed. This distinction leaves all 48 Group 2 width decisions
unchanged. Test crossings of ten in the full counting domain.

## 5. Number patterns

Use the calculation required to fill the blank and any
property equation the learner must explain. Keep the whole sequence for
range coverage. A term displayed solely as context adds no operand width.
Keep `SingleDigitSmallestOperand` on all 42 preview images.

| Learner task | Images | One-digit largest only | Two-digit largest only | Both |
| --- | ---: | ---: | ---: | ---: |
| Fill the blank | 14 | 3 | 11 | 0 |
| Fill the blank and classify the pattern | 6 | 1 | 5 | 0 |
| Explain a property | 12 | 12 | 0 | 0 |
| Fill the blank and explain a property | 10 | 8 | 0 | 2 |
| **Total** | **42** | **24** | **16** | **2** |

- In `5, 20, 80, ?, 1,280`, multiplying by four requires `80 × 4`.
  The answer 320 and the later term 1,280 do not enter this calculation.
  Moving the blank to the fifth position requires `320 × 4` and a
  three-digit largest label. For a rule based on position, multiply the
  position by the factor.
- In `2, 6, 18, ?, 162`, the learner computes `18 × 3` and explains
  `(2 × 3) × 3 = 2 × (3 × 3)`. The first calculation contributes a
  two-digit largest operand and the second contributes a one-digit one.
- On explanation-only tasks, the [current count declarations](../../src/generators/arithmetic/arithmetic-patterns/spec.ts)
  include the binary pattern rule alongside the property equation.
  Retain `TwoOperands` where the learner must explain that rule. Check
  the six associative and two distributive cases separately, since the
  displayed property alone has three or four operand occurrences.

The [two generation views](../../src/visuals/views/operations/pattern-table-helpers.ts)
currently choose the third, fourth or fifth position independently. Across
the 36 sequences without a property, moving the blank changes the largest
width in 16. Both feature views with blanks use the fourth position.
Explanation-only tasks have no blank.

Have the [generator](../../src/generators/arithmetic/arithmetic-patterns/domain.ts)
select the sequence and blank position together, preserving their
probabilities. Declare the widths before rendering and have the view
use the selected position.
Across the current task and generator configurations, 31 preview images
have fixed width sets and 11 allow different sets. Test every supported
position, including the three-digit case absent from this preview. Verify
the same requested term remains identifiable in solution mode.

## 6. Scaling by powers of ten

Count all five multiplications in each
[series](../../src/generators/place-value/whole-number-power-ten-scaling/generator.ts).
The [prompt](../../src/visuals/views/numbers/numbers-power-ten-zero-pattern-explanation/view.tsx)
asks the learner to explain the pattern across the three powers of ten,
an input that already ends in zero and zero itself. The equations are
complete in both modes. The solution adds the reasoning.

| Multiplication | Smallest width | Largest width |
| --- | ---: | ---: |
| `78 × 1` | 1 | 2 |
| `78 × 10` | 2 | 2 |
| `78 × 100` | 2 | 3 |
| `780 × 10` | 2 | 3 |
| `0 × 100` | 1 | 3 |

Count 780 when it becomes an input. The product 7,800 contributes to
range only. Zero has one digit. The powers and repeated factors shown
alongside the rows contribute no additional widths.

All four preview images and all 81 supported starting numbers give the
same sets. Keep `TwoOperands` and `ThreeDigitLargestOperand`. Add
`SingleDigitSmallestOperand`, `TwoDigitSmallestOperand` and
`TwoDigitLargestOperand` to the [fixed generator labels](../../src/generators/place-value/whole-number-power-ten-scaling/spec.ts).
Update the [label assertion](../../src/generators/place-value/whole-number-power-ten-scaling/spec.test.ts)
and verify both sets in the [existing exhaustive test](../../src/generators/place-value/whole-number-power-ten-scaling/generator.test.ts).
Keep the target, draws and view unchanged.

## 7. Conversion and time

### Conversion stories

Apply the [strategy-step decision](#4-strategy-steps) to
both equations the [question](../../src/visuals/views/measurement/measure-conversion-problems/view.tsx)
asks the learner to write. The converted value is an input to the
addition. Collect widths across both equations in both modes.

| Conversion | Addition | Smallest widths | Largest widths | Images |
| --- | --- | --- | --- | ---: |
| `3 × 60 = 180` | `180 + 18 = 198` | 1, 2 | 2, 3 | 1 |
| `7 × 16 = 112` | `112 + 4 = 116` | 1 | 2, 3 | 2 |
| `6 × 100 = 600` | `600 + 50 = 650` | 1, 2 | 3 | 2 |
| `6 × 1,000 = 6,000` | `6,000 + 500 = 6,500` | 1, 3 | 4 | 6 |
| `300 ÷ 60 = 5` | `5 + 4 = 9` | 1, 2 | 1, 3 | 5 |
| `900 ÷ 100 = 9` | `9 + 4 = 13` | 1, 3 | 1, 3 | 2 |
| `5,000 ÷ 1,000 = 5` | `5 + 2 = 7` | 1, 4 | 1, 4 | 2 |

Each row gives one example per operation and factor. Using only the
combined expression misses a width in all 20 images. Eighteen need two
smallest widths and twelve need two largest widths. Both sets expand
in ten images. Use `MultipleDigitSmallestOperand` for the four-digit
minimum in the last row.

**Operand count.** Replace `ThreeOperands` with `TwoOperands` and keep
`MultiStep` in both modes. Each requested equation has two operands.
The question asks for the total as a value. The combined equation in
the solution, such as `300 ÷ 60 + 4 = 9`, summarizes those same two steps.

**Operation and roles.** Keep the [generator's](../../src/generators/measurement/measurement-conversion-problems/spec.ts)
addition and scaling claims for both directions. Declare the numerical
operation for the chosen direction in both modes. In the 20 integer
stories, add `Area.Multiplication` for the 11 conversions into smaller units and
leave all four division lenses active and empty. Add `Area.Division`
for the nine conversions into larger units. Require `IntegerDividend`,
`IntegerDivisor` and their [independent widths](lens-supervision.md#division-types-and-widths).
The five divisions by 60 need a three-digit dividend and two-digit
divisor. The two by 100 need three digits for each role. The two by
1,000 need `FourDigitDividend` and `MultipleDigitDivisor`.

**Related cases outside the 282.** Apply the same operation and count
rules to the 22 decimal stories from this generator. Eight multiply and
14 divide. Twelve divide two integers, such as
`210 ÷ 60 = 3.5`, so both operand widths and all four division labels
apply to that step. Two divide a decimal by 16. Use `DecimalDividend`,
`IntegerDivisor` and `TwoDigitDivisor` there and exempt only the dividend
width among the division lenses. Check each equation independently.

Refine the [numeric profiles](../../src/generators/measurement/measurement-conversion-problems/range-profile.ts)
by operation and supported label sets before sampling. Across the seven
unit pairs, five of 15 integer profiles and all 17 decimal profiles
currently allow both conversion directions. Preserve relative
weights and verify every [legal input](../../src/generators/measurement/measurement-conversion-problems/numeric-domain.ts)
across 560 integer and 15,750 decimal combinations. Check that the existing
[5.MD.A.1 targets](../../src/spec/ccss/grade-05.ts) still match in both directions.

### Time intervals

Use minutes after the starting hour as requested in the
[clock prompt](../../src/visuals/views/time/time-interval-word-problem/view.tsx).
The six addition images use start offset plus duration, such as
`46 + 36`. The eight subtraction images use end offset minus start
offset. From 6:35 to 7:19 the equation is `79 − 35 = 44` relative to 6:00.

The [generator](../../src/generators/time-interval-arithmetic/generator.ts)
produces starts of 35–54 minutes, ends of 65–90 minutes and durations
of 11–55 minutes. Add `TwoDigitSmallestOperand` to the fixed labels.
Keep `TwoDigitLargestOperand` and `TwoOperands`. Extend the
[9,360-case test](../../src/generators/time-interval-arithmetic/generator.test.ts)
to verify both widths. Keep the clock views and sampling unchanged.

## 8. Currency

Use the two amounts in the [displayed equation](../../src/visuals/views/currency/currency-word-problem/view.tsx).
Keep `TwoOperands` and `SingleStep` in both modes. The pictures represent
the same amounts. The question asks for no separate calculation of coin
counts, denominations or a conversion.

Compare monetary values in cents to identify the smaller and larger
amounts. Count the digits of each amount in its [displayed unit](../../src/visuals/views/currency/currency-word-problem/helpers.ts).
In `$1 − 75¢`, the smaller amount is `75¢` and the larger is `$1`. Use
`TwoDigitSmallestOperand` and `SingleDigitLargestOperand`. The answer
unit indicates how to report the result. The learner receives the
equation with both input units already specified.

| Example | Smallest width | Largest width | Images in the 282 |
| --- | ---: | ---: | ---: |
| `$4 + $3` or `2¢ + 3¢` | 1 | 1 | 8 |
| `15¢ − 5¢` | 1 | 2 | 3 |
| `$1 − 75¢` | 2 | 1 | 1 |
| `50¢ − 25¢` or `10¢ + 30¢` | 2 | 2 | 4 |

Preserve the existing width on all 16 images. Fourteen missing widths
follow from the current selections. Two nickel images, `15¢ − 5¢` and
`10¢ + 30¢`, use selections that allow different smallest widths.

**Six additional images outside the 282.** The [generator](../../src/generators/currency/currency-arithmetic/spec.ts)
omits `IntegerNumbers` for coin-only dime and quarter additions. The
[view](../../src/visuals/views/currency/currency-word-problem/spec.ts)
supplies `DecimalNumbers` for base-ten notation. That label alone does
not trigger the [shared width check](lens-supervision.md#require-both-operand-widths).
Both inputs are integers in all six additions, including `50¢ + 25¢ = 75¢`
and `75¢ + 50¢ = $1.25`. Add `IntegerNumbers`, `TwoDigitSmallestOperand`
and `TwoDigitLargestOperand` to these six preview images. Keep
`DecimalNumbers`. Apply the displayed-unit rule to every supported draw,
including the one-dollar input below. The 20 other currency images combine
coins and banknotes and have fractional dollar inputs. Leave their
integer width sets empty.

**Supported draws.** Across the 18 [2.MD.C.8 targets](../../src/spec/ccss/grade-02.ts),
252 of 900 original count combinations have integer operands. Seventeen
of the 21 integer profiles have fixed widths. Split the four variable
profiles below by width before drawing. The counts include repeated
outcomes from the [equal-count adjustment](../../src/generators/currency/currency-arithmetic/numeric-domain.ts).
Preserve the probability of each range and the relative weights within it.

| Coins and operation | Range | Role that varies | One digit | Two digits |
| --- | --- | --- | ---: | ---: |
| Nickel addition | 5–100 | Smallest | 6 | 25 |
| Nickel subtraction | 5–20 | Smallest | 4 | 8 |
| Nickel subtraction | 5–100 | Smallest | 4 | 17 |
| Quarter addition | Upper bound 100 only | Largest | 1 | 5 |

The one-digit largest case in quarter addition is `$1 + 75¢`. Test it
alongside `$1 − 75¢` and ordinary two-digit quarter pairs. Revise the
[spec assertions](../../src/generators/currency/currency-arithmetic/spec.test.ts)
that reject integer dime and quarter additions or a two-digit largest
operand for every quarter subtraction. Verify both width families in the
[currency integration tests](../../src/generators/currency/currency-label-declarations.it.test.ts)
and keep all existing targets and views.

## 9. Multiplicative comparisons

Apply the [agreed repair](lens-supervision.md#agreed-follow-up-for-multiplicative-comparisons)
to four products and two divisions. The current division images show
`18 ÷ 2` and `6 ÷ 2`. Both need a one-digit smallest operand. Cover both
choices of unknown across all supported draws.

## Reproduction and limits

Use preview pin `aee47c7a3e4b71cdcad0a8f909d035080566275f8bff02e40706f241b9a0492a`.
Evaluate the [agreed condition](lens-supervision.md#require-both-operand-widths)
on the resolved Areas and final labels of each physical image. Of 4,280
eligible images, 2,536 trigger both checks. Of these, 2,254 already supply
both families. The remaining 282 comprise 222 training and 60 validation
images, with 141 questions and 141 solutions.

Replay the recorded plans, selections and actual draw origins, including
five solutions that reuse a question draw. All 282 reproduced their
stored labels. The inventory covers this pin. Exact width repairs for
47 generic labels in groups 3 and 4 overlap the 282. Recheck the full
supported choices and both modes when implementing the agreed repairs.
