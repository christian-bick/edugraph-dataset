# Fraction arithmetic before and after

**Proposal for discussion.** Keep the target restrictions in `spec.ts`.
Move the work of building the ordered choices to one file in the same
generator. The [current spec](../../../src/generators/fraction/fraction-arithmetic/spec.ts)
is still in production. The [draft below](#proposed-spects) ran in isolation.

| What a reader wants to know | Today | Proposed |
| --- | --- | --- |
| What does this generator always supply? | `spec.ts`, line 282 | `spec.ts`, near the top |
| Which tasks can a target select? | Inside the weighted resolver call | A list of conditions and allowed tasks in `spec.ts` |
| Which equations and weights belong to a choice? | The middle of `spec.ts`, plus the case and domain files | `profiles.ts`, using the same case and domain files |
| How much code is there? | 326 lines | 73 in `spec.ts` and 271 in `profiles.ts` |

The split adds 18 lines. Its value depends on how often a reader needs
both files. A reviewer checking a target can stay in the spec. An author
adding a new mathematical task would usually open both.

## One target, one decision

The Grade 4 request `4.NF.B.3a-interpret-fraction-arithmetic~92de2059`
asks for addition of fractions with a common denominator. Its recorded
training question draws **3/4 + 1/4 = 4/4**. The result is a whole.
The task is still addition of two fractions. The choice of task needs
to be clear even when the answer supplies extra number labels.

In the current spec the reader has to follow a filter and a projection
to see which task the request selects.

```ts
{whenAll: [Scope.FractionNumbers], whenNone: [Scope.UnlikeDenominators, Scope.MixedNumbers],
    alternatives: fractionArithmeticProfiles.filter(({value}) => value.task === 'fraction-operation').map(profile => profile.labels)}
```

In the draft the conditions stay in place. The local `forTask` function
collects the same label sets in the same order.

```ts
{whenAll: [Scope.FractionNumbers], whenNone: [Scope.UnlikeDenominators, Scope.MixedNumbers],
    alternatives: forTask('fraction-operation')}
```

A reader can also see exactly where this rule stops applying. A request
for unlike denominators follows the next rule. A request for mixed
numbers with a common denominator has its own rule further down.

## Proposed spec.ts

```ts
import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {targetLabelRule} from '../../compatibility-rules.ts';
import * as native from './profiles.ts';

export const {originalFractionArithmeticRange, FractionArithmeticNativeSchema, fractionArithmeticProfiles} = native;
export type FractionArithmeticTaskConfig = native.FractionArithmeticTaskConfig;

const {fractionArithmeticTaskLabels, rangeLabels} = native;

const operandRelations = [Scope.CommonDenominator, Scope.CommonNumerator, Scope.UnlikeDenominators];
const requireFractionContext = targetLabelRule('fraction-arithmetic-original-operands',
    [Scope.IntegerNumbers, Scope.ThreeOperands, ...fractionArithmeticTaskLabels, ...operandRelations],
    selected => !(selected(Scope.IntegerNumbers) || selected(Scope.ThreeOperands))
        || fractionArithmeticTaskLabels.some(label => label !== Scope.IntegerNumbers && selected(label)));

export const spec: GeneratorSpec = {
    generatorId: 'fraction-arithmetic',
    generalLabels: [Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands],
    compatibility: [requireFractionContext]
};

const choices = fractionArithmeticProfiles.map(({labels}) => labels);
const requireLabel = (label: string) => ({
    whenAll: [label], alternatives: choices.filter(labels => labels.includes(label))
});
const matchingTasks = (matches: (task: FractionArithmeticTaskConfig) => boolean) =>
    fractionArithmeticProfiles.filter(({value}) => matches(value.task)).map(({labels}) => labels);
const forTask = (task: FractionArithmeticTaskConfig) => matchingTasks(name => name === task);

// Original operands determine the task. The result can add other number labels.
const restrictions = [
    ...operandRelations.map(requireLabel),
    {whenAll: [Area.Addition, Area.Multiplication, Scope.TenthFractions],
        alternatives: forTask('tenths-hundredths-addition')},
    ...rangeLabels.map(requireLabel),

    {whenAll: [Scope.FractionNumbers], whenNone: [Scope.UnlikeDenominators, Scope.MixedNumbers],
        alternatives: forTask('fraction-operation')},
    {whenAll: [Scope.FractionNumbers, Scope.UnlikeDenominators], whenNone: [Scope.MixedNumbers],
        alternatives: matchingTasks(task => task.startsWith('unlike-fraction-operation'))},
    {whenAll: [Scope.FractionNumbers, Scope.UnlikeDenominators, Scope.ProperFractions], whenNone: [Scope.MixedNumbers],
        alternatives: matchingTasks(task => task.includes('-proper'))},
    {whenAll: [Scope.FractionNumbers, Scope.UnlikeDenominators, Scope.ImproperFractions], whenNone: [Scope.MixedNumbers],
        alternatives: matchingTasks(task => task.includes('-improper'))},
    {whenAll: [Scope.MixedNumbers, Scope.UnlikeDenominators],
        alternatives: matchingTasks(task => task.startsWith('unlike-mixed-operation'))},

    {whenAll: [Area.IteratedOperation, Scope.UnitFractions],
        alternatives: forTask('unit-fraction-multiple')},
    {whenAll: [Area.IteratedOperation, Scope.ProperFractions], whenNone: [Scope.UnitFractions, Scope.ImproperFractions],
        alternatives: forTask('whole-number-fraction-product-proper')},
    {whenAll: [Area.IteratedOperation, Scope.ImproperFractions], whenNone: [Scope.UnitFractions],
        alternatives: forTask('whole-number-fraction-product-improper')},

    {whenAll: [Scope.MixedNumbers, Scope.CommonDenominator], whenNone: [Scope.ImproperFractions],
        alternatives: forTask('mixed-operation')},
    {whenAll: [Scope.ProperFractions, Scope.CommonDenominator],
        whenNone: [Scope.FractionNumbers, Scope.MixedNumbers, Scope.TenthFractions],
        alternatives: forTask('decompose-proper')},
    {whenAll: [Scope.ImproperFractions, Scope.MixedNumbers, Scope.CommonDenominator],
        alternatives: forTask('decompose-mixed')}
];

const mappings = fractionArithmeticProfiles.map(({labels, value, mass}) => [labels, value, mass] as const);
export const FractionArithmeticGeneratorSchema = {
    numberProfile: [[...new Set(choices.flat())], selectWeightedLabelSetMap(mappings, {restrictions}), choices]
} as const;

type NativeConfig = ConfigFromSchema<typeof FractionArithmeticNativeSchema>;
export type FractionArithmeticGeneratorConfig = NativeConfig & ConfigFromSchema<typeof FractionArithmeticGeneratorSchema>;
```

## What moves to profiles.ts

Take the block from `const fractionArithmeticTaskLabels` through
`export const fractionArithmeticProfiles` in the
[original file](../../../src/generators/fraction/fraction-arithmetic/spec.ts)
at `85cb9422`, with its imports. Leave the `NativeConfig` type alias
in the spec. Export `fractionArithmeticTaskLabels` and `rangeLabels`
from the private module for the restrictions above. The existing
task resolver, native schema, ranges and two stages of grouping stay
together and keep their original order.

The [generator](../../../src/generators/fraction/fraction-arithmetic/generator.ts)
checks a selected profile by object identity. Both the resolver and
the generator need the **same instances**. The new file constructs
the profiles once. The spec exports those same values and keeps the
original configuration types. No other generator needs to know about
this split.

## What the comparison established

An isolated copy used the draft above and the existing generator and
tests, adjusting relative import paths for the temporary directory.
The comparison used the repository's [matcher](../../../src/lib/matching.ts)
and [planned draws](../../../src/lib/planned-generation.ts) at `85cb9422`.

| Comparison | Result |
| --- | --- |
| Public exports | TypeScript matched the exported names, value types, readonly properties and both configuration types. |
| Choices | All 1,500 profiles, 10,581 candidate rows and 19 restrictions matched, including order and weights. |
| CCSS | 2,535 normalized requests across four compatible views gave the same 24 matches, generation plans and 10,116 rejections. |
| KMK | 603 normalized requests across the same views gave the same 2,412 rejections and zero matches. |
| [Draw lock](../../../data/release/draw-lock.json) | All 64 draws for this generator matched at their recorded attempts, including three second attempts. The comparison covered selections, payloads, labels, prepared views and random state. |
| Existing tests | All 62 tests across seven files passed on the draft. |

Source hashes changed as expected. The plan comparison excluded only
the source-dependent `inputHash`. The draw comparison ended before
browser rendering, so it leaves PNG equality for an implementation run.
