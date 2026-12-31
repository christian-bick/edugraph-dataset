# Reducing the work of writing a spec

**Open design question after [PR #37](https://github.com/christian-bick/edugraph-dataset/pull/37).**
Can someone read a generator spec and see what it offers, which choices
go together and what the generator receives? Keep the existing exports,
inferred types and schema fields. The same requests must match the same
pairs, and the same seeds must produce the same exercises and annotations.

The [fraction arithmetic split](spec-authoring-complexity/fraction-arithmetic.md)
was the first implementation. Its spec pairs target conditions with named
alternatives. A local profile file defines the groups and preserves the
order and weights of the choices. We applied the same principle to 19
more generators. The [helper assessment](#which-helpers-are-worth-sharing)
compares all 20. The [weighted field comparison](spec-authoring-complexity/weighted-field-assembly.md)
covers the first shared helper. The [last three local changes](#should-we-refactor-smaller-specs)
bring the total to 27 distinct generator specs.

## High-value refactoring targets

After fraction arithmetic, we screened 358 generator specs. The first
priority was to make the restrictions visible where a reader had to work
through calculations to find them. We also looked for duplicate decisions
and for assumptions hidden in task names. All 16 splits below are complete.
Each link opens the local code that now owns the calculation or table.

| Priority | Generators | What changed |
| --- | --- | --- |
| 1 | [Multi-digit division](../../src/generators/arithmetic/multi-digit-division/profiles.ts), [standard division](../../src/generators/arithmetic/standard-algorithm-division/profiles.ts), [multi-digit multiplication](../../src/generators/arithmetic/multi-digit-multiplication/profiles.ts) | Keep the rules and schema together. Compute feasible widths, zero choices and ranges locally for each algorithm. |
| 1 | [Known-fact derivation](../../src/generators/arithmetic/arithmetic-known-fact-derivation/profiles.ts), [estimation](../../src/generators/arithmetic/arithmetic-estimation/profiles.ts), [integer rounding](../../src/generators/place-value/integer-rounding/profiles.ts) | Resolve which ranges work for a strategy, operand width or rounding place. Rounding now uses the same range check in both the resolver and the compatibility rule. |
| 1 | [Place-value arithmetic](../../src/generators/place-value/place-value-arithmetic/operation-profile.ts), [rational properties](../../src/generators/arithmetic/rational-property-relations/profiles.ts), [plane transformations](../../src/generators/geometry/plane-transformation-relations/profiles.ts) | Group alternatives by the operation, law or motion they support. Leave the conditions that select a group in the spec. |
| 2 | [Algebraic expressions](../../src/generators/algebra/algebra-expressions/range-profile.ts), [fraction division](../../src/generators/fraction/fraction-division-relations/number-profiles.ts) | Use explicit frame labels and operand properties. Renaming a task no longer changes what the spec infers from its spelling. |
| 2 | [Measurement data](../../src/generators/statistics/measurement-data/profiles.ts), [measurement stories](../../src/generators/measurement/measurement-word-problems/fraction-profiles.ts) | Keep frame choices with the data profiles and operation-specific fraction weights with the feasible operands. |
| 3 | [Letter equations](../../src/generators/arithmetic/arithmetic-word-problems-letter-equation/domain.ts), [two-step stories](../../src/generators/arithmetic/arithmetic-word-problems-two-step/domain.ts), [rounding stories](../../src/generators/arithmetic/arithmetic-word-problems-rounding/domain.ts) | Put each ordered width table beside its calculation. Keep all 46, 23 and 28 keys respectively available through the original spec exports. |

**What got simpler?** Across this batch, `spec.ts` shrank from 1,199 to
712 lines compared with `2e40ae3c`. Counting the other production files
as well, the split added 152 lines. The clearest savings came from removing
duplicate decisions. The story changes only moved the lists. Authors still
maintain every key.

**What stayed the same?** The batch comparison against `2e40ae3c` covered
all 57 exports, 125,520 CCSS and KMK matching decisions and 1,640 locked
draws. The same 802 plans matched. The 667 affected paths needed new
source hashes. All 7,454 images, annotations and QA keys stayed identical.

### Completing the first 20 refactors

This batch focused on decisions repeated in short specs. A long
declaration that already shows the choices together needs no split.

| Generator | Repeated decision removed | Distinction preserved |
| --- | --- | --- |
| [Numerical power expressions](../../src/generators/arithmetic/numerical-power-expressions/spec.ts) | The existing numeric resolver decides which sign and zero combinations are possible. The spec no longer interprets an array position as a mathematical restriction. | A range can resolve on its own. Matching needs a complete numeric profile. |
| [Measurement line plots](../../src/generators/statistics/measurement-line-plot-problems/profiles.ts) | One ordered list pairs each denominator with its label for generation, matching and restrictions. | Reducing a measurement can introduce a different denominator from the original plot scale. |
| [Shape comparisons](../../src/generators/shape/shape-compare-attributes/spec.ts) | The domain owns the allowed ranges and feasible comparisons. Matching calls the same range resolver as the schema. | Either field can resolve first. A completed pair needs an unequal comparison in the selected range. |

Compared with `051209b0`, these specs went from 144 lines to 123. Their
production files together grew by four lines. The batch comparison found
the same 9,414 matching decisions across CCSS and KMK and the same 64
recorded draws on 28 physical paths.

## Which helpers are worth sharing?

**Five fraction specs now share weighted field assembly.** The
[before-and-after comparison](spec-authoring-complexity/weighted-field-assembly.md)
shows how [fraction division](../../src/generators/fraction/fraction-division-relations/spec.ts)
keeps its eight restrictions while passing the ordered profiles directly
to [`weightedNumberField`](../../src/lib/weighted-profiles.ts). The
original idea of accepting triples still required a conversion at
each call site. All five already produce `labels`, `value` and `mass`.

The five specs shrank from 125 lines to 106. The helper adds 11 lines
beside the existing resolver. The main gain is keeping the resolver's
inputs and the ordered alternatives together. The specs still own the
mathematical restrictions. We kept the helper limited to these five.

| Other candidate | Recommendation | Reason |
| --- | --- | --- |
| [Fraction arithmetic](../../src/generators/fraction/fraction-arithmetic/spec.ts), [algebraic expressions](../../src/generators/algebra/algebra-expressions/spec.ts), [measurement line plots](../../src/generators/statistics/measurement-line-plot-problems/spec.ts) | Compare with fraction division before adopting. | These specs also use choices or labels in their own rules. A shorter field may still leave both projections in the module. |
| [Measurement data](../../src/generators/statistics/measurement-data/spec.ts), [measurement stories](../../src/generators/measurement/measurement-word-problems/spec.ts) | Keep local. | Measurement data changes the matching relation and offers a subset of choices. The story resolver has an explicit integer default. |
| [Decimal division and whole fraction equivalence](#b-build-a-complete-field-from-one-list-of-profiles) | Keep local. | Both use `weight` and omit restrictions. Adapting their inputs would put a conversion back in each spec. |

The existing [`weightedProfiles`](../../src/generators/weighted-profiles.ts)
replaces planning metadata. [An empty default or equivalent values](#the-same-resolver-result-can-hide-different-planning-choices)
can therefore change which exercises are eligible. Compare those cases,
including choice order and weights, before adopting any conversion.

**Second choice — a canonical range resolver.** [Partial products](../../src/generators/arithmetic/multi-digit-multiplication/profiles.ts),
[partial quotients](../../src/generators/arithmetic/multi-digit-division/profiles.ts)
and [known-fact derivation](../../src/generators/arithmetic/arithmetic-known-fact-derivation/profiles.ts)
all resolve a canonical range, check it against a local predicate and
declare the same capability relation with resolved context. A helper
could take the ordered choices, context labels and predicate. First try
reusing the local resolver in the matching rule, as shape comparison now
does. If that leaves only a few lines of repetition, stop there.

**Keep the mathematical decisions local.** A shape comparison accepts a
partial request where a completed power match requires more information.
Line plots group by the original denominator and measurement data groups
by the original number kind. A common filter would still need each of
these rules. The three story specs already share [`storyCapabilities`](../../src/generators/arithmetic/story-width-capabilities.ts).
Their remaining differences are the width tables and the domains that
justify them.

## Should we refactor smaller specs?

**We refactored three more specs and stopped there.** Before this pass
we had changed 24 distinct generator specs, including fraction division
in both the initial 20 and the five weighted fields. Of the 334 remaining
specs, 252 had at most 30 lines and the median was 22. In each of the
three below, an existing local definition could replace a second copy
of a decision.

| Generator | What changed | What stayed the same |
| --- | --- | --- |
| [Parity grouping](../../src/generators/counting/parity-grouping/spec.ts) | The [counting schema](../../src/generators/counting/counting-quantity-schema.ts) supplies both the supported labels and the meaning of each parity choice. Moving an alias across the old three-entry boundary can no longer turn even into odd. | All nine alternatives retain their order. A singleton odd collection still has a zero group size. |
| [Expanded place value](../../src/generators/place-value/place-value-expanded/spec.ts) | The three-term check reads the [range profile](../../src/generators/place-value/place-value-expanded/range-profile.ts) instead of reconstructing ontology names. Matching and both resolvers use the same test for a feasible three-term range. | A partial request can resolve the operand count. Matching three terms still needs an upper bound. |
| [Decimal rounding](../../src/generators/place-value/decimal-rounding/spec.ts) | The [range profile](../../src/generators/place-value/decimal-rounding/range-profile.ts) supplies the labels for positive lower bounds and derives the ranges that allow zero. | An open request can select zero. A positive lower bound rules it out even before the upper bound is known. |

Compared with `f7559116`, the three specs shrank from 111 lines to 103.
Counting the two existing range profiles brings the total from 171 to
174. We added no shared helper. The batch comparison preserved all nine
exports and their types, 19,145 direct checks of resolution and
compatibility, 9,414 matching decisions across CCSS and KMK, and all 30
recorded draws on 14 physical paths. The renderer regenerated those 30
samples. Comparing by sample identity confirmed that all 7,454 samples
kept their image bytes, annotations, review keys and split assignments.

The [integer quotient](../../src/generators/arithmetic/integer-quotient-relations/spec.ts)
restriction on `alternatives[0]` could use a named tuple when next
edited. That one reference alone hardly justifies a separate pass.

Leave [fraction equivalence](../../src/generators/fraction/fraction-equivalence/spec.ts)
alone. Its two filters express the domain choices directly. The longer
[writing spec](../../src/generators/writing/spec.ts) also deserves care.
The original request and the selected labels can differ, and a range
that permits zero can still require a separate check for a positive
integer. Combining similar-looking conditions there could change matches.

## What remains open

| What gets in the way? | Smallest change worth comparing | What it costs |
| --- | --- | --- |
| The letter-equation domain has 46 width keys. | Show an example when the proof detects a missing key. | The author still maintains the list. |
| Decimal division spells out three ways to use one list of profiles. | Assemble the field once with the same weighted resolver. | A helper saves work only where several specs can use it unchanged. |

The original [A](#a-keep-the-lists-and-make-failures-explain-themselves)
improves diagnostics. Moving the list is a separate readability choice.
[B](#b-build-a-complete-field-from-one-list-of-profiles) can remove
repeated code. Both leave the author in charge of the choices and
their order. Deriving capabilities (C) and changing the planner (D)
remain outside this first discussion.

- [Why a single digit can change the annotation](#why-a-single-digit-can-change-the-annotation)
- [Where the work accumulated](#where-the-work-accumulated)
- [Four ways to simplify the specs](#four-ways-to-simplify-the-specs)
- [What a refactor could accidentally change](#what-a-refactor-could-accidentally-change)
- [How to decide what to adopt](#how-to-decide-what-to-adopt)

## Why a single digit can change the annotation

Start with two exercises from the same
[letter-equation generator](../../src/generators/arithmetic/arithmetic-word-problems-letter-equation/generator.ts).
Both ask for two divisions. Both have three original operands, the largest
with two digits and the smallest with one. Change just the first divisor
from 2 to 3.

![In the first exercise 24 and 12 are the dividends. In the second they are 24 and 8, adding a one-digit dividend.](spec-authoring-complexity/dividend-widths.svg)

A **profile** groups exercises that make the same set of claims for a
particular choice. Here the claim is about widths. Read the
[width key](../../src/generators/arithmetic/story-width-capabilities.ts)
`2/12/1` from left to right.

| Part | Question | Answer for `(24 ÷ 3) ÷ 2` |
| --- | --- | --- |
| `2` | How wide is the largest original operand? | 24 has two digits. |
| `12` | Which widths occur among the dividends? | 24 and 8 give two distinct widths, 1 and 2. |
| `1` | Which widths occur among the divisors? | 3 and 2 both have one digit. |

The middle `12` lists the widths 1 and 2 in ascending order, even though
24 comes before 8. The [width calculation](../../src/generators/arithmetic/story-operand-widths.ts)
uses `5` as a catch-all for five or more digits. The smallest original
operand has its own field, `smallestOperandDigits`. For a story with no
division, a key such as `2//` leaves both role lists empty.

The distinction matters for scoring. Predicting `SingleDigitDividend`
is an extra claim for the first exercise and a required claim for the
second. The intermediate counts even if the question hides it. In both
cases the division lenses are active. Changing the lens activation rule
cannot tell us which calculation was chosen.

### Why the spec needs to know before generation

Follow the division variant of the
[Grade 4 letter-equation target](../../src/spec/ccss/grade-04.ts),
`4.OA.A.3-multistep-letter-equations~cdc7a60d`. It requests division and
the upper band of 100. It leaves the operand widths open.

| Stage | What happens in this example | Who has the information? |
| --- | --- | --- |
| Match | The target can use this generator. A more specific target could ask for a one-digit dividend. | The spec advertises supported labels and which sets can occur together. |
| Plan | Two divisions and this range leave six possible width profiles. Suppose the planner selects `2/12/1`. | The shared planner checks the generator's constraints and records its selections. |
| Draw | `(24 ÷ 3) ÷ 2` is one of 37 draws for that profile. | The generator knows how to construct an equation from the selected group. |
| Supervise | The gold set for dividend width contains both `SingleDigitDividend` and `TwoDigitDividend`. | The shared lens evaluator determines coverage and activation from Areas, annotations and ontology relationships. |

A simpler-looking design would compute every width from the completed
equation. That would give accurate annotations for an unconstrained
draw. But a target asking for a one-digit dividend needs a guarantee
*during matching*. A label inferred only after generation cannot provide
it. This is the reason for the distinction between declared capabilities
and inferred annotations in [SPEC-12 and SPEC-13](../spec-general.md)
and for feasible choices in [SPEC-G3](../spec-generator.md).

The [lens evaluator](../../src/lib/label-dependency-coverage.ts) can
require a choice from a family without knowing the ID of any generator
or view. It has no reason to know what `2/12/1` means. Moving the width
tables there would tie classification to the mechanics of generating a
particular kind of story.

## Where the work accumulated

The shortest way to see the maintenance problem is to imagine extending
the [letter-equation spec](../../src/generators/arithmetic/arithmetic-word-problems-letter-equation/spec.ts).
Suppose a change in the allowed divisors makes a new width combination
possible. An author has to trace four pieces of code.

1. The [mathematical domain](../../src/generators/arithmetic/arithmetic-word-problems-letter-equation/domain.ts)
   decides which equations exist and partitions them at digit boundaries.
2. The same file lists the 46 width keys that matching may offer across
   all supported ranges and operations. The spec re-exports that list.
3. [Story capabilities](../../src/generators/arithmetic/story-width-capabilities.ts)
   translate keys to labels and check the requested operations, range and
   widths together.
4. The [domain proof](../../src/generators/arithmetic/arithmetic-word-problems-letter-equation/domain.proof.test.ts)
   independently collects reachable keys and compares them with the list.

The proof can catch a forgotten key. It also shows that we already know
how to compute much of what the author has to maintain by hand.
[Two-step stories](../../src/generators/arithmetic/arithmetic-word-problems-two-step/domain.ts)
and [rounding stories](../../src/generators/arithmetic/arithmetic-word-problems-rounding/domain.ts)
use the same helper with their own lists of 23 and 28 keys.

### What the changes actually measure

Across the generator specs touched by the PR, the files got shorter in
aggregate. The surrounding TypeScript grew substantially.

| Files changed from `039366b7` to `021565bc` | Files | Lines added | Lines removed | Net |
| --- | ---: | ---: | ---: | ---: |
| Generator specs | 68 | 591 | 761 | −170 |
| View specs | 76 | 163 | 109 | +54 |
| Generator implementations named `generator.ts` | 34 | 212 | 248 | −36 |
| Other generator TypeScript, including domain and profile helpers | 53 | 1,292 | 398 | +894 |

A longer comparison helps explain why writing a spec feels more involved
today. The earlier letter-equation spec simply reused a sibling's schema.

| Snapshot | Lines in the same 45 generator specs | Letter-equation spec alone |
| --- | ---: | ---: |
| `v0.31.0-01` | 1,519 | 13 |
| `v0.37.0-03` | 2,328 | 56 |
| PR base `039366b7` | 2,352 | 56 |
| PR snapshot `021565bc` | 2,114 | 28 |

These counts include unrelated changes and useful mathematical work.
They cannot isolate the cost of lenses. A better clue to what we can
share is the jump from **7 to 24 of the 68 generator specs** calling a
weighted choice helper. At the PR snapshot, 21 call
`selectWeightedLabelSetMap` and three call `weightedProfiles`. None of
the 76 changed view specs call either helper. That points to a focused
first experiment in generators.

## Four ways to simplify the specs

| Option | What the author would write | What the shared code would do | Main cost |
| --- | --- | --- | --- |
| A. Keep explicit lists | The keys and the mathematics that justify them | Explain missing or obsolete entries | Two descriptions can still drift |
| B. Build a field from profiles | One ordered list of labels, values and weights | Assemble the field and its planning metadata | Existing helpers differ in subtle ways |
| C. Derive the available profiles | The mathematical domain and how to group it | Collect the groups reachable through matching | Catalog startup cost or a generated file |
| D. Describe several fields together | A relation between operations, range and widths | Answer partial and complete requests from that relation | A larger change to how the planner understands a spec |

### A. Keep the lists and make failures explain themselves

The [letter-equation spec](../../src/generators/arithmetic/arithmetic-word-problems-letter-equation/spec.ts)
used to start with 46 keys. The array now lives beside
[`letterEquationWidths`](../../src/generators/arithmetic/arithmetic-word-problems-letter-equation/domain.ts)
in the file the spec already imports.

```ts
import {letterEquationDomain, letterEquationWidths, widthProfiles} from './domain.ts';
export {widthProfiles};

const profiles = canonicalRangeProfiles.filter(({range}) => [0, 5, 10, 20].includes(range.min));
const capabilities = storyCapabilities(
    'letter-equation-canonical-band',
    profiles.map(({labels}) => labels),
    widthProfiles,
    (operations, range, smallest) =>
        letterEquationWidths(letterEquationDomain(operations, range, smallest), operations)
);
```

The spec still shows which ranges it admits and where feasibility comes
from. The list records only matchable widths, in the same order. The
[existing proof](../../src/generators/arithmetic/arithmetic-word-problems-letter-equation/domain.proof.test.ts)
can still import it from the spec and compare it with the partitions.
No new format, lookup or startup computation is needed.

Better proof messages would help an author *changing* the list. For
example, if someone dropped `2/12/1`, the proof could show a witness.

```text
Missing width profile 2/12/1
  Requested operations    division, division
  Upper band              100
  Smallest operand        1 digit
  Example                 (24 ÷ 3) ÷ 2 = 4
  Dividends               24, 8
  Divisors                3, 2
```

An obsolete key has no such example. The report could distinguish a key
reachable only through direct calls from one that has disappeared from
the mathematics entirely.

This option keeps catalog loading cheap and makes small changes easy to
review. It is also a reasonable stopping point if the lists rarely change.
An author would still update both the domain and the list whenever the
set of reachable profiles changes.

### B. Build a complete field from one list of profiles

Consider [decimal long division](../../src/generators/arithmetic/standard-algorithm-decimal-division/spec.ts).
Its [role profiles](../../src/generators/arithmetic/standard-algorithm-decimal-division/role-profiles.ts)
already separate a dividend written as `3` from one written as `3.0`.
The values are numerically equal, but only the first spelling makes an
integer dividend claim. The generator also accounts for how often each
spelling can occur when it trims trailing zeros.

Once that work is done, each profile already contains `labels`, a
configuration `value` and a `weight`, plus the cases used to generate
an exercise. Here is how the spec currently turns those records into
a field, with layout simplified.

```ts
const choices = decimalDivisionProfiles.map(profile => profile.labels);

export const StandardAlgorithmDecimalDivisionGeneratorSchema = {
    range: [
        [...new Set(choices.flat())],
        selectWeightedLabelSetMap(decimalDivisionProfiles.map(
            ({labels, value, weight}) => [labels, value, weight] as const
        )),
        choices
    ]
} as const;
```

The author has to recognize that the first entry is the union of possible
labels, the second is a resolver with planning information attached, and
the third preserves whole alternatives. All three are projections of the
same records. Each new generator that repeats this pattern gives authors
another opportunity to get the ordering or filtering out of sync.

The [measurement conversion spec](../../src/generators/measurement/measurement-conversion-problems/spec.ts)
shows the readability we could aim for. Here `weightedProfiles` sketches
the desired call. The existing function has [different planning behavior](#the-same-resolver-result-can-hide-different-planning-choices).

```ts
export const StandardAlgorithmDecimalDivisionGeneratorSchema = {
    range: weightedProfiles(decimalDivisionProfiles)
} as const;
```

![The proposed shared builder takes ordered profile records and produces the supported labels, resolver with planning metadata, and alternative label sets.](spec-authoring-complexity/field-builder.svg)

Three specs already have the same unrestricted `{labels, value, weight}`
records. The field names show what each author would still choose.

| Generator | Field | Ordered records |
| --- | --- | --- |
| [Decimal long division](../../src/generators/arithmetic/standard-algorithm-decimal-division/spec.ts) | `range` | `decimalDivisionProfiles` |
| [Decimal division model](../../src/generators/arithmetic/decimal-division-model/spec.ts) | `groupingProfile` | `decimalDivisionProfiles` from its own domain |
| [Whole fraction equivalence](../../src/generators/fraction/fraction-whole-equivalence/spec.ts) | `numberProfile` | `wholeFractionProfiles` |

The useful part to share is the conversion in the first snippet. It
would call the same `selectWeightedLabelSetMap`, preserve order and leave
the classification of `3.0` and its probability with the domain. The
three current `weightedProfiles` callers could keep their behavior.
If the conversion needs switches for different defaults, record shapes
or target restrictions, the few lines saved here are a poor trade.

### C. Derive the list from reachable mathematics

The letter-equation domain already splits intervals wherever the width of
the original operand or the second dividend changes. We could reuse those
partitions to collect the keys. The difficult word here is *reachable*.

The domain can evaluate all 16 ordered pairs of operations. The
[operation resolver](../../src/generators/arithmetic/helpers.ts) receives
an unordered set of Area labels. For each mixed pair it chooses one
order. Only ten orders can be selected through a target.

| First operation ↓ / second → | Add | Subtract | Multiply | Divide |
| --- | --- | --- | --- | --- |
| Add | Match | Match | Direct only | Direct only |
| Subtract | Direct only | Match | Direct only | Direct only |
| Multiply | Match | Match | Match | Match |
| Divide | Match | Match | Direct only | Match |

For example, a direct call can construct `(100 − 2) ÷ 2`. Its largest
original operand is 100 and its only dividend is 98, so the key is
`3/2/1`. A target supplying subtraction and division selects **division
first**. Collecting all 16 orders would advertise 52 keys, including
`3/2/1`. Only 46 are reachable through matching.

The current proof uses the first ten formulas. A derivation could instead
ask the resolver for the supported orders, enumerate the permitted ranges
and smallest widths, and collect distinct keys from the partitions.
This avoids relying on the position of a formula in an array. It also
avoids constructing every individual exercise.

There are two plausible places to do that work.

| When to derive the list | Benefit | What would decide against it? |
| --- | --- | --- |
| When loading specs | Authors change the mathematics once. No file to regenerate. | Every consumer may pay for constructing and retaining domains, even when it never draws an equation. |
| During development, with a checked-in declaration | The matcher reads a small static list. The proof can detect drift. | Authors need a regeneration step. Noisy diffs or fragile ordering could cost more time than maintaining the list. |

First compare both the **set and order** of the derived keys with the
current declaration. If we cannot preserve order cheaply, retain the
explicit list until we understand the effect on seeded draws. A proof
that simply calls the same derivation twice would give little assurance.
Keep independent checks on the exercises at partition boundaries.

### D. Describe the valid combinations of several fields once

Even a perfectly derived list of 46 keys answers only which profiles exist
*somewhere*. The planner also needs to know which ones remain possible
for a particular target. Consider two divisions, a one-digit smallest
operand and the following requests.

| Requested widths | Upper band | Possible? | Example or reason |
| --- | ---: | --- | --- |
| Three-digit largest operand | 100 | Yes | `(100 ÷ 2) ÷ 2` |
| A one-digit dividend | 100 | Yes | `(24 ÷ 3) ÷ 2` |
| Both together | 100 | No | The first operand must be 100. The allowed exact first divisions leave 50, 25, 20 or 10. |
| Both together | 120 | Yes | `(108 ÷ 12) ÷ 3` makes 9 the second dividend. |

The third row is the trap. An independent check for each label would
accept an impossible request. The last row shows why a general prohibition
on that pair of widths would also be wrong.

[Story capabilities](../../src/generators/arithmetic/story-width-capabilities.ts)
already handle this dependency locally. If several unrelated generators
repeat the same machinery, a shared representation could describe one
valid combination per row, with columns for operations, range, smallest
width and width profile. A partial request would keep rows that can
satisfy it. A completed selection would have to resolve to a valid row.
The generator could supply a lookup function where a full table would
be too large.

This approach could remove repeated checks across fields. It would also
need to preserve ontology matching, defaults, priorities and probabilities.
It risks creating a second way to express the planner's existing rules.
Defer it until we can point to several generators where the shared
representation would be easier to review than a local compatibility
function.

## What a refactor could accidentally change

### The same resolver result can hide different planning choices

The [library helper](../../src/lib/weighted-profiles.ts) adds weights to
the [exact resolver's](../../src/lib/resolvers.ts) existing description
of its choices. The [generator helper](../../src/generators/weighted-profiles.ts)
builds a whole field and replaces that description. The distinction
matters when an empty set is the default or several label sets resolve
to the same value.

Take a small hypothetical field with no other constraints. Let `A`
stand for an optional label. Both alternatives are in the fallback list.

| Labels | Value | Weight |
| --- | --- | ---: |
| `[]` | plain | 1 |
| `[A]` | marked | 3 |

What happens when the target requests no label from this field?

| Check | Library resolver with the full field | Generator field helper |
| --- | --- | --- |
| Call the resolver directly with `[]` | plain | plain |
| Ask the planner for eligible alternatives | Only the empty default | Both alternatives |
| Sample after eligibility is decided | Always plain | 25% plain, 75% marked |

A test of the direct return value alone would miss this difference.
[Counting strategies](../../src/generators/arithmetic/counting-strategy-profiles.ts)
also give a real example of two label sets sharing a value. A single-digit
start can cross ten. When the steps themselves are assessed, the generator
can add a two-digit width claim while keeping the same numeric configuration.
Restrictions tied to `ProcedureUnderstanding` distinguish the choices.

This is a reason to compare the two paths before consolidating them.
The hypothetical example does not establish an error in today's targets.

### The same exercises can have different probabilities

Return to the Grade 4 target. The two divisions must be exact, and the
smallest original operand has one digit. The [canonical range](../../src/lib/canonical-numeric-range.ts)
also matters. For the 100 band with no positive lower bound requested,
the largest assessed quantity must exceed 20 and be at most 100. At
least one quantity must be below 5. This explains why simply listing all
possible divisions up to 100 would give a different count.

The [domain](../../src/generators/arithmetic/arithmetic-word-problems-letter-equation/domain.ts)
contains 269 draws in six groups. The [planner](../../src/lib/compatibility.ts)
gives the six eligible, unweighted profiles equal chances. The generator
then samples uniformly inside the chosen profile.

![All six profiles have a 16.7 percent chance today. Sampling equations uniformly would give the six groups of 188, 37, 17, 17, 6 and 4 draws shares of 69.9, 13.8, 6.3, 6.3, 2.2 and 1.5 percent.](spec-authoring-complexity/sampling.svg)

For the first group the current probability is `1/6`. Flattening the
groups into a single list of equations would make it `188/269`. The
smallest group would fall from `1/6` to `4/269`. These probabilities
describe one draw before retries or deduplication. The frequencies in
released images can differ.

Uniform sampling of equations would be a separate design decision.
[Long multiplication](../../src/generators/arithmetic/standard-algorithm-multiplication/spec.ts)
offers another example of why the distinction matters. It gives equal
mass to product bands and assigns weights within each band. A shared
builder can carry those weights without deciding how often a band
should occur.

### Local decisions that are easy to lose

- **Which quantity has which role?** In
  [standard division](../../src/generators/arithmetic/standard-algorithm-division/profiles.ts),
  the quotient can be zero. In `12 ÷ 125` the divisor is the largest
  operand. A shared shortcut equating the largest operand with the
  dividend would confuse the three-digit maximum with the two-digit dividend.
- **Which quantity is visible?** The
  [counting-out view](../../src/visuals/views/counting/counting-objects-count-out/spec.ts)
  passes `availableCount` to `countingArray`. The
  [simple counting view](../../src/visuals/views/counting/counting-objects-simple/spec.ts)
  passes `numObjects`. The shared helper handles the arrangement.
  Keeping the choice of quantity in the view lets a reviewer see
  exactly what the array represents.

## How to decide what to adopt

**Read the spec first.** Can a reviewer find the supported choices
and restrictions more easily? The [fraction arithmetic spec](../../src/generators/fraction/fraction-arithmetic/spec.ts)
shrank from 326 to 70 lines. Its [private profile file](../../src/generators/fraction/fraction-arithmetic/profiles.ts)
takes 267 lines, bringing the total to 337. Four groups gain explicit
membership. Eight names each stand for a single task.

**Judge the builder separately from the split.** The [fraction arithmetic
example](spec-authoring-complexity/fraction-arithmetic.md#how-the-profiles-are-built)
constructs the 22 allowed task and operation pairs directly and drops a
second grouping pass that merged zero profiles. The first pass preserves
the different weights of exercises such as `1/3 + 2/3` and `2/3 + 1/3`.
Both changes can stay local to this generator.

**Compare behavior before adoption.** For B, a test can compare the
current decimal division field with the proposed conversion using the
same records before touching any production import.

| Request or comparison | What to compare |
| --- | --- |
| No field labels | Defaults, fallback choices and order |
| Broad or partial request | Eligible completions, including ontology descendants and target restrictions |
| Exact bundle | Configuration, selected labels and the record of how they were selected |
| Impossible combination | Same rejection during planning, before a draw |
| Fixed seed and target | Same choice order, probabilities, exercise and final annotations |

For A, compare the exported array in order and retain the independent
partition proof. Recheck the 100 and 120 cases above and the six group
sizes. There is no need to derive a new list for this comparison.

**Separate output changes from rebuilds.** The [matching diff](../harness/targets-matching.md#srcscriptsreport-matching-diffts)
compares pairs and generation plan hashes for CCSS and KMK. The
[render inputs](../../src/lib/evidence-graph.ts) also include the
[source hash](../../src/lib/model-catalog.ts) of the spec and its runtime
imports. Even moving an unchanged array can trigger a rebuild.

The [draw lock](../../data/release/draw-lock.json) at `ad3349bb` shows
the difference in scope. Each question and solution counts separately.

| Files under consideration | Generator specs | Locked draws owned by those generators |
| --- | ---: | ---: |
| Letter equations only | 1 | 210 |
| Decimal long division only | 1 | 2 |
| All three specs with the record shape in B | 3 | 18 |
| Direct importers of `src/lib/weighted-profiles.ts` | 53 | 1,234 |

The expected number of changed images is zero in every case. Compare
[locked draws](../harness/generation.md#reproduce-a-release-from-source)
at their recorded attempts, including selections, payloads, annotations
and image bytes. A new source hash and the resulting rebuild are expected.

### Measurement notes

The file comparison uses `git diff --numstat 039366b7 021565bc` under
`src/generators/` and `src/visuals/views/`. The other-generator row counts
remaining `.ts` files after excluding `spec.ts`, `generator.ts`, tests,
test helpers and fixtures. The historical comparison uses only changed
generator specs present at identical paths in all four snapshots.
Weighted usage counts distinct changed specs calling either helper
directly.

To reproduce the six groups, evaluate `letterEquationDomain` for
`['division', 'division']`, `createCanonicalNumericRange(100)` and
smallest width `1`. Group it with `letterEquationWidths` and read the
`count` of each partition. For the complete key list, repeat across the
supported ranges and both smallest widths, keeping the operation orders
selected by `resolveTwoStepOperations`.
