# Fraction arithmetic before and after

The [spec](../../../src/generators/fraction/fraction-arithmetic/spec.ts)
pairs target conditions with named alternatives. The local
[profile builder](../../../src/generators/fraction/fraction-arithmetic/profiles.ts)
owns task IDs, ranges and weighted choices. The
[generator](../../../src/generators/fraction/fraction-arithmetic/generator.ts)
still uses the public exports from the spec and selects a candidate from
the same profile object.

## Does this reduce complexity?

The builder now constructs the supported operations directly and groups
candidates once. The spec keeps all 19 restrictions. A reviewer can read
the target conditions without knowing how the generator spells its task IDs.

| Version | `spec.ts` | `profiles.ts` | Total lines |
| --- | ---: | ---: | ---: |
| Before the split at `49f9b4cd` | 326 | — | 326 |
| First split proposed at `4f0296fd` | 73 | 271 | 344 |
| Named alternatives proposed at `3fb4333e` | 70 | 294 | 364 |
| Implemented split | 70 | 267 | 337 |

The simpler builder saves 27 lines over the preceding draft. The two
files together cost 11 lines more than the original. Counts include
imports, comments and blank lines.

**What moved?** The first 204 lines of `profiles.ts` cover imports,
task resolution, ranges and the native schema. Direct calls still use
these rules. The smaller `operationChoices` function only needs to handle
the 14 canonical task bundles used to build profiles.

**What does naming the alternatives buy us?** Four restrictions used to
infer membership from a prefix or substring of a task ID. Their groups
now list the members explicitly and TypeScript checks each ID. Eight
other names each stand for a single task. Those names add a lookup when
tracing an exercise. The remaining seven restrictions select by label.

## How the profiles are built

### Choose the operations directly

The builder at `49f9b4cd` tried four combinations of operation labels for each of 14 task bundles.
Of the 56 pairs, three failed task resolution and `permitsArithmeticCell`
rejected another 31. `operationChoices` produces the same 22
accepted pairs in order. The [range rules](../../../src/generators/fraction/fraction-arithmetic/numeric-domain.ts)
then give 64 combinations of task, operation and range.

| Canonical tasks | Bundles | Operation labels per bundle | Pairs | With ranges |
| --- | ---: | --- | ---: | ---: |
| Tenths and hundredths | 1 | Addition and multiplication together | 1 | 1 |
| Decompositions | 2 | Addition | 2 | 6 |
| Whole number times a fraction | 3 | Multiplication | 3 | 7 |
| Like denominators | 2 | Addition or subtraction | 4 | 10 |
| Unlike denominators | 6 | Addition or subtraction | 12 | 40 |
| **Total** | **14** | | **22** | **64** |

Only the two decompositions have `ThreeOperands` in this list. Adding a
different three-operand task would mean revisiting that branch. For
products, the [case builder](../../../src/generators/fraction/fraction-arithmetic/cases.ts)
uses the task itself to select multiplication. Its addition/subtraction
argument only matters for binary sums and differences.

### Group once and keep every draw

Within each combination, `profilesFor` divides each candidate's weight
by the total for that combination. Candidates with the same labels share
a profile. The profile's weight is the sum of their normalized weights.

For example, addition of fractions with a common denominator and upper
bound 5 gives ten rows with a total weight of 0.6. They form seven
profiles. Two rows share the labels for thirds that add up to one.

| Exercise | Original weight | Weight after division by 0.6 | Chance once this profile is selected |
| --- | ---: | ---: | ---: |
| 1/3 + 2/3 | 0.05 | 1/12 | 1/3 |
| 2/3 + 1/3 | 0.10 | 1/6 | 2/3 |

The profile has weight 1/4. Drawing uniformly from these two rows would
change the distribution. Even identical exercises can occur along
different paths. The builder keeps all 10,581 rows in order and adds
their weights one at a time to preserve floating-point rounding.

The old builder grouped again across combinations. **That second
pass merged zero profiles.** The first pass produced 1,500 profiles
with 1,500 distinct label sets. If two future combinations yield the
same label set, the [exact resolver](../../../src/lib/resolvers.ts)
will reject the duplicate. The old builder would have combined their
candidates and weights.

## Two examples from the draw lock

| Target condition in the spec | Named alternatives in the profile file | Recorded training question |
| --- | --- | --- |
| Addition, multiplication and tenths | `tenthsHundredthsAddition` selects one task with 7 profiles. | 6/10 + 4/100 uses 60/100 + 4/100 to give 64/100. |
| Mixed numbers and unlike denominators | `unlikeMixedOperations` selects two tasks with 284 profiles between them. | 1¼ + 1⅝ uses 20/16 + 26/16 to give 2⅞. |

The first example shows the cost of a new name. The old test was already
an exact comparison against `'tenths-hundredths-addition'`. The second
shows the benefit. The old test used `startsWith('unlike-mixed-operation')`.
The group lists the ordinary and equivalence variants together. Other
conditions on the [Grade 5 request](../../../src/spec/ccss/grade-05.ts)
`5.NF.A.1-unlike-denominator-arithmetic~4d3cd66e` narrow those 284 profiles
to 58 choices in the plan.

The groups overlap intentionally. For instance, `properFractionTasks`
also includes decomposition and product tasks. For unlike fractions,
the planner intersects that group with `unlikeFractionOperations`.
`forTasks` filters the original sequence once per group. Concatenating
separate lists for each task could reorder the choices in a seeded draw.

## What the comparison established

We compared the implementation with the module at `49f9b4cd`. The
[matching](../../../src/lib/matching.ts) comparison excluded only the
source-dependent `inputHash`. The [draw comparison](../../../src/lib/planned-generation.ts)
kept the original sample keys and seeds.

| Comparison | Result |
| --- | --- |
| Public exports | TypeScript matched all seven names, value types, readonly properties and both configuration types. |
| Direct calls | All 16,384 task and 81,920 range resolutions agreed. |
| Choices | All 1,500 profiles, 10,581 candidate rows and 19 restrictions matched, including order and weights. |
| CCSS | 2,535 normalized requests across four compatible views gave the same 24 matches, generation plans and 10,116 rejections. |
| KMK | 603 normalized requests across the same views gave the same 2,412 rejections and zero matches. |
| [Draw lock](../../../data/release/draw-lock.json) | All 64 draws and the three earlier attempts matched, including selections, payloads, labels, prepared views and random state. |
| [Canonical rendering](../../../src/lib/evidence-render.ts) | Regenerating all 24 paths produced 32 question and 32 solution PNGs identical byte for byte to the pinned images. All 64 visual review keys matched. |

The [thirds example](../../../src/generators/fraction/fraction-arithmetic/profiles.test.ts)
checks profile identity, candidate order and unequal weights. The
[full profile test](../../../src/generators/fraction/fraction-arithmetic/profiles.proof.test.ts)
checks that each of the 64 combinations retains total weight one.
