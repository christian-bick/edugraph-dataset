# Fraction arithmetic before and after

**Proposal for discussion.** The [current generator](../../../src/generators/fraction/fraction-arithmetic/spec.ts)
still runs in production. The two complete files below were tested together in isolation.

- [Proposed `spec.ts`](#proposed-spects) keeps the target conditions and names the allowed mathematical choices.
- [Proposed `profiles.ts`](#proposed-profilests) builds those choices and owns the task identifiers.
- [Comparison results](#what-the-comparison-established) cover types, matching and recorded draws.

## Does this reduce complexity?

**Most of the work moves.** The spec becomes easier to scan, and four
rules stop depending on how a task name is spelled. The same 19 restrictions
still apply. The task resolver, range checks and two stages of grouping
exercise candidates are as involved as before.

| Version | `spec.ts` | `profiles.ts` | Total lines |
| --- | ---: | ---: | ---: |
| Current generator | 326 | — | 326 |
| First draft at `4f0296fd` | 73 | 271 | 344 |
| Draft below | 70 | 294 | 364 |

The first split added 18 lines. Naming the alternatives adds another 20
across the two files. It removes three lines from the spec and adds 23
at the end of the profile file. The other 271 lines there are unchanged
from the first draft. Counts include imports, comments and blank lines.

**What gets simpler?** A reviewer can read a target condition and its
mathematical meaning together. The old prefix and substring checks for
unlike fractions, unlike mixed numbers, proper fractions and improper
fractions become explicit groups of typed IDs. A typo in an ID now
fails type checking. Adding a task with a similar name no longer
silently puts it in a group.

**What gets harder?** Eight of the twelve names refer to a single task
each. They give the spec a consistent vocabulary but add a lookup for
anyone tracing the implementation. A new task needs an explicit decision
about group membership. The remaining seven restrictions select profiles
by label, just as they do today.

## Two examples from the draw lock

| Target condition in the spec | Named alternatives in the profile file | Recorded training question |
| --- | --- | --- |
| Addition, multiplication and tenths | `tenthsHundredthsAddition` selects one task with 7 profiles. | 6/10 + 4/100 uses 60/100 + 4/100 to give 64/100. |
| Mixed numbers and unlike denominators | `unlikeMixedOperations` selects two tasks with 284 profiles between them. | 1¼ + 1⅝ uses 20/16 + 26/16 to give 2⅞. |

The first example shows the cost of a new name. The old test was already
an exact comparison against `'tenths-hundredths-addition'`. The second
shows the benefit. The old test used `startsWith('unlike-mixed-operation')`.
The draft lists the ordinary and equivalence variants together. Other
conditions on the [Grade 5 request](../../../src/spec/ccss/grade-05.ts)
`5.NF.A.1-unlike-denominator-arithmetic~4d3cd66e` narrow those 284 profiles
to 58 choices in the plan.

## Proposed spec.ts

The target still determines the operation on the original operands. For
example, the [Grade 4](../../../src/spec/ccss/grade-04.ts) addition
3/4 + 1/4 = 4/4 stays in `commonFractionOperations` even though the
answer is a whole. The spec passes the same ordered choices, weights
and restrictions to the existing resolver.

```ts
import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {targetLabelRule} from '../../compatibility-rules.ts';
import * as profiles from './profiles.ts';

export const {originalFractionArithmeticRange, FractionArithmeticNativeSchema, fractionArithmeticProfiles} = profiles;
export type FractionArithmeticTaskConfig = profiles.FractionArithmeticTaskConfig;

const {fractionArithmeticTaskLabels, rangeLabels} = profiles;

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

// Original operands determine the task. The result can add other number labels.
const restrictions = [
    ...operandRelations.map(requireLabel),
    {whenAll: [Area.Addition, Area.Multiplication, Scope.TenthFractions],
        alternatives: profiles.tenthsHundredthsAddition},
    ...rangeLabels.map(requireLabel),

    {whenAll: [Scope.FractionNumbers], whenNone: [Scope.UnlikeDenominators, Scope.MixedNumbers],
        alternatives: profiles.commonFractionOperations},
    {whenAll: [Scope.FractionNumbers, Scope.UnlikeDenominators], whenNone: [Scope.MixedNumbers],
        alternatives: profiles.unlikeFractionOperations},
    {whenAll: [Scope.FractionNumbers, Scope.UnlikeDenominators, Scope.ProperFractions], whenNone: [Scope.MixedNumbers],
        alternatives: profiles.properFractionTasks},
    {whenAll: [Scope.FractionNumbers, Scope.UnlikeDenominators, Scope.ImproperFractions], whenNone: [Scope.MixedNumbers],
        alternatives: profiles.improperFractionTasks},
    {whenAll: [Scope.MixedNumbers, Scope.UnlikeDenominators],
        alternatives: profiles.unlikeMixedOperations},

    {whenAll: [Area.IteratedOperation, Scope.UnitFractions],
        alternatives: profiles.unitFractionMultiples},
    {whenAll: [Area.IteratedOperation, Scope.ProperFractions], whenNone: [Scope.UnitFractions, Scope.ImproperFractions],
        alternatives: profiles.properFractionProducts},
    {whenAll: [Area.IteratedOperation, Scope.ImproperFractions], whenNone: [Scope.UnitFractions],
        alternatives: profiles.improperFractionProducts},

    {whenAll: [Scope.MixedNumbers, Scope.CommonDenominator], whenNone: [Scope.ImproperFractions],
        alternatives: profiles.commonMixedOperations},
    {whenAll: [Scope.ProperFractions, Scope.CommonDenominator],
        whenNone: [Scope.FractionNumbers, Scope.MixedNumbers, Scope.TenthFractions],
        alternatives: profiles.properFractionDecompositions},
    {whenAll: [Scope.ImproperFractions, Scope.MixedNumbers, Scope.CommonDenominator],
        alternatives: profiles.mixedNumberDecompositions}
];

const mappings = fractionArithmeticProfiles.map(({labels, value, mass}) => [labels, value, mass] as const);
export const FractionArithmeticGeneratorSchema = {
    numberProfile: [[...new Set(choices.flat())], selectWeightedLabelSetMap(mappings, {restrictions}), choices]
} as const;

type NativeConfig = ConfigFromSchema<typeof FractionArithmeticNativeSchema>;
export type FractionArithmeticGeneratorConfig = NativeConfig & ConfigFromSchema<typeof FractionArithmeticGeneratorSchema>;
```

## Proposed profiles.ts

The native schema handles direct calls. The code below it groups the
available exercises by their claims and accumulates their weights. The
[generator](../../../src/generators/fraction/fraction-arithmetic/generator.ts)
checks the selected value by object identity, so the spec and generator
share the same profile instances.

**To inspect just the new logic, start at `forTasks` near the end.** It
filters the original sequence once per named group. Concatenating separate
lists for each task could reorder the choices and change a seeded draw.

The groups overlap intentionally. For instance, `properFractionTasks`
also includes decomposition and product tasks. For a request involving
unlike fractions, the planner intersects this group with
`unlikeFractionOperations`. Keeping both full groups preserves the
individual restrictions as well as their combined effect.

```ts
import {Area, Scope} from 'edugraph-ts';
import {hasLabel, selectExactLabelMap, selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {createCanonicalNumericRange, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {fractionArithmeticUpperBounds} from './numeric-domain.ts';
import {fractionArithmeticCases} from './cases.ts';
import {fractionArithmeticNumberLabels} from './number-claims.ts';

export const fractionArithmeticTaskLabels = [
    Area.IteratedOperation,
    Scope.FractionNumbers,
    Scope.IntegerNumbers,
    Scope.ProperFractions,
    Scope.ImproperFractions,
    Scope.MixedNumbers,
    Scope.UnitFractions,
    Scope.TenthFractions,
    Scope.UnlikeDenominators,
    Area.FractionEquivalence
] as const;

export type FractionArithmeticTaskConfig =
    | 'fraction-operation'
    | 'tenths-hundredths-addition'
    | 'decompose-proper'
    | 'decompose-mixed'
    | 'mixed-operation'
    | 'unlike-fraction-operation'
    | 'unlike-fraction-operation-proper'
    | 'unlike-fraction-operation-improper'
    | 'unlike-fraction-operation-proper-equivalence'
    | 'unlike-fraction-operation-improper-equivalence'
    | 'unlike-mixed-operation'
    | 'unlike-mixed-operation-equivalence'
    | 'unit-fraction-multiple'
    | 'whole-number-fraction-product-proper'
    | 'whole-number-fraction-product-improper';

const sameLabels = (actual: readonly string[], expected: readonly string[]): boolean =>
    actual.length === expected.length && expected.every(label => actual.includes(label));

const resolveTaskValue = exactResolver((labels: string[]): FractionArithmeticTaskConfig | null => {
    const selectedTaskLabels = fractionArithmeticTaskLabels.filter(label => labels.includes(label));
    const unlikeFraction = selectedTaskLabels.includes(Scope.FractionNumbers)
        && selectedTaskLabels.includes(Scope.UnlikeDenominators);
    const taskLabels = selectedTaskLabels.filter(label => !(
        label === Scope.ProperFractions && (selectedTaskLabels.includes(Scope.FractionNumbers)
            || selectedTaskLabels.includes(Scope.TenthFractions)
            || selectedTaskLabels.includes(Scope.MixedNumbers) && !selectedTaskLabels.includes(Scope.ImproperFractions))
        || label === Scope.ImproperFractions && unlikeFraction));
    const operationLabels = [Area.Addition, Area.Subtraction, Area.Multiplication]
        .filter(label => labels.includes(label));
    if (sameLabels(taskLabels, [Scope.TenthFractions])
        && (operationLabels.length === 0 || sameLabels(operationLabels, [Area.Addition, Area.Multiplication]))) {
        return 'tenths-hundredths-addition';
    }
    if (sameLabels(taskLabels, [Scope.FractionNumbers])) {
        return 'fraction-operation';
    }
    if (sameLabels(taskLabels, [Scope.ProperFractions])) {
        return 'decompose-proper';
    }
    if (sameLabels(taskLabels, [
        Scope.ImproperFractions,
        Scope.MixedNumbers
    ])) {
        return 'decompose-mixed';
    }
    if (sameLabels(taskLabels, [Scope.MixedNumbers])) {
        return 'mixed-operation';
    }
    if (sameLabels(taskLabels, [
        Area.IteratedOperation,
        Scope.IntegerNumbers,
        Scope.UnitFractions
    ])) {
        return 'unit-fraction-multiple';
    }
    if (sameLabels(taskLabels, [
        Area.IteratedOperation,
        Scope.IntegerNumbers,
        Scope.ProperFractions
    ])) {
        return 'whole-number-fraction-product-proper';
    }
    if (sameLabels(taskLabels, [
        Area.IteratedOperation,
        Scope.IntegerNumbers,
        Scope.ImproperFractions
    ])) {
        return 'whole-number-fraction-product-improper';
    }
    if (sameLabels(taskLabels, [Scope.FractionNumbers, Scope.UnlikeDenominators])
        || sameLabels(taskLabels, [
            Scope.FractionNumbers, Scope.UnlikeDenominators, Area.FractionEquivalence
        ])) {
        if (selectedTaskLabels.includes(Scope.ProperFractions)) return selectedTaskLabels.includes(Area.FractionEquivalence)
            ? 'unlike-fraction-operation-proper-equivalence' : 'unlike-fraction-operation-proper';
        if (selectedTaskLabels.includes(Scope.ImproperFractions)) return selectedTaskLabels.includes(Area.FractionEquivalence)
            ? 'unlike-fraction-operation-improper-equivalence' : 'unlike-fraction-operation-improper';
        return null;
    }
    if (sameLabels(taskLabels, [Scope.MixedNumbers, Scope.UnlikeDenominators])
        || sameLabels(taskLabels, [
            Scope.MixedNumbers, Scope.UnlikeDenominators, Area.FractionEquivalence
        ])) {
        return selectedTaskLabels.includes(Area.FractionEquivalence)
            ? 'unlike-mixed-operation-equivalence' : 'unlike-mixed-operation';
    }
    return taskLabels.length === 0 ? 'fraction-operation' : null;
});

const resolveTask = exactResolver((labels: string[]) => {
    const task = resolveTaskValue(labels);
    return !labels.includes(Scope.ThreeOperands) || task === 'decompose-proper' || task === 'decompose-mixed'
        ? task : null;
});

// ONT-E1/E5: these are evidenced presence classes, not absence claims about other
// involved fractions. Mixed-number inputs visibly contain proper fractional parts.
const canonicalTaskBundles = [
    [Scope.TenthFractions, Scope.ProperFractions],
    [Scope.FractionNumbers, Scope.ProperFractions],
    [Scope.ProperFractions, Scope.ThreeOperands],
    [Scope.ImproperFractions, Scope.MixedNumbers, Scope.ThreeOperands],
    [Scope.MixedNumbers, Scope.ProperFractions],
    [Area.IteratedOperation, Scope.IntegerNumbers, Scope.UnitFractions],
    [Area.IteratedOperation, Scope.IntegerNumbers, Scope.ProperFractions],
    [Area.IteratedOperation, Scope.IntegerNumbers, Scope.ImproperFractions],
    [Scope.FractionNumbers, Scope.UnlikeDenominators, Scope.ProperFractions],
    [Scope.FractionNumbers, Scope.UnlikeDenominators, Scope.ImproperFractions],
    [Scope.FractionNumbers, Scope.UnlikeDenominators, Area.FractionEquivalence, Scope.ProperFractions],
    [Scope.FractionNumbers, Scope.UnlikeDenominators, Area.FractionEquivalence, Scope.ImproperFractions],
    [Scope.MixedNumbers, Scope.UnlikeDenominators, Scope.ProperFractions],
    [Scope.MixedNumbers, Scope.UnlikeDenominators, Area.FractionEquivalence, Scope.ProperFractions]
] as const;
withLabelChoices(resolveTask, {
    kind: 'alternatives',
    alternatives: [
        [Scope.ProperFractions],
        [Scope.ImproperFractions, Scope.MixedNumbers],
        [Scope.TenthFractions],
        [Scope.FractionNumbers],
        [Scope.MixedNumbers],
        [Scope.MixedNumbers, Scope.UnlikeDenominators],
        [Scope.MixedNumbers, Scope.UnlikeDenominators, Area.FractionEquivalence],
        ...canonicalTaskBundles
    ],
    defaults: [{whenNone: fractionArithmeticTaskLabels, labels: [Scope.FractionNumbers, Scope.ProperFractions]}],
    equivalenceGroups: [
        [[Scope.ProperFractions], [Scope.ProperFractions, Scope.ThreeOperands]],
        [[Scope.ImproperFractions, Scope.MixedNumbers], [Scope.ImproperFractions, Scope.MixedNumbers, Scope.ThreeOperands]],
        [[Scope.TenthFractions], [Scope.TenthFractions, Scope.ProperFractions]],
        [[Scope.FractionNumbers], [Scope.FractionNumbers, Scope.ProperFractions]],
        [[Scope.MixedNumbers], [Scope.MixedNumbers, Scope.ProperFractions]],
        [[Scope.MixedNumbers, Scope.UnlikeDenominators], [Scope.MixedNumbers, Scope.UnlikeDenominators, Scope.ProperFractions]],
        [[Scope.MixedNumbers, Scope.UnlikeDenominators, Area.FractionEquivalence],
            [Scope.MixedNumbers, Scope.UnlikeDenominators, Area.FractionEquivalence, Scope.ProperFractions]]
    ],
    contextLabels: [Area.Addition, Area.Subtraction, Area.Multiplication]
});

const rangeMappings = [[Scope.NumbersSmaller5, 5], [Scope.NumbersSmaller10, 10], [Scope.NumbersSmaller20, 20],
    [Scope.NumbersSmaller100, 100]] as const;
export const rangeLabels = rangeMappings.map(([label]) => label);
const selectRange = selectExactLabelMap(rangeMappings.map(([label, upper]) => [label, createCanonicalNumericRange(upper)] as const));
const rangeContext = [...fractionArithmeticTaskLabels, Area.Addition, Area.Subtraction, Area.Multiplication];
// Retain the original unconstrained value for legacy direct calls; matched
// selections require one of the reviewed canonical capabilities below.
export const originalFractionArithmeticRange: CanonicalNumericRange = {
    min: 0, max: Number.MAX_SAFE_INTEGER, maximumAbove: -1, minimumBelow: 5
};
const rangeChoices = [[], ...rangeLabels.map(label => [label])];
const resolveArithmeticRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = selectRange(labels);
    if (!rangeContext.some(label => labels.includes(label))) return range ?? originalFractionArithmeticRange;
    const task = resolveTask(labels);
    if (!task) return undefined;
    const operation = labels.includes(Area.Subtraction) ? 'subtraction' : 'addition';
    return range && fractionArithmeticUpperBounds(task, operation).includes(range.max) ? range : undefined;
}), {kind: 'alternatives', alternatives: rangeChoices, contextLabels: rangeContext, resolvedContext: true});

const permitsArithmeticCell = (selected: (label: string) => boolean): boolean => {
    const addition = selected(Area.Addition);
    const multiplication = selected(Area.Multiplication);
    const iterated = selected(Area.IteratedOperation);
    if (selected(Scope.UnlikeDenominators)) {
        return !selected(Scope.CommonDenominator) && !iterated && !multiplication
            && (selected(Scope.FractionNumbers) !== selected(Scope.MixedNumbers))
            && (addition || selected(Area.Subtraction));
    }
    if (selected(Area.FractionEquivalence)) return false;
    if (multiplication && !addition) {
        return iterated && selected(Scope.IntegerNumbers) && (
            selected(Scope.UnitFractions) || selected(Scope.ProperFractions) || selected(Scope.ImproperFractions));
    }
    if (!selected(Scope.CommonDenominator) || iterated) return false;
    if (selected(Scope.TenthFractions)) return addition && multiplication;
    if (multiplication) return false;
    if (selected(Scope.ImproperFractions) && selected(Scope.MixedNumbers)) return addition;
    if ((selected(Scope.ProperFractions) || selected(Scope.ImproperFractions))
        && !selected(Scope.FractionNumbers) && !selected(Scope.MixedNumbers)) return addition;
    return (selected(Scope.FractionNumbers) || selected(Scope.MixedNumbers))
        && (addition || selected(Area.Subtraction));
};

export const FractionArithmeticNativeSchema = {
    task: [[...fractionArithmeticTaskLabels, Scope.ThreeOperands], resolveTask, canonicalTaskBundles],
    usesCommonDenominator: [
        [Scope.CommonDenominator],
        hasLabel(Scope.CommonDenominator)
    ],
    operation: [
        [Area.Addition, Area.Subtraction, Area.Multiplication],
        selectExactLabelSetMap([
            [[Area.Addition], 'addition'],
            [[Area.Addition, Area.Multiplication], 'addition'],
            [[Area.Subtraction], 'subtraction'],
            [[Area.Multiplication], 'multiplication']
        ]),
        [
            [Area.Addition],
            [Area.Subtraction],
            [Area.Multiplication]
        ]
    ],
    range: [rangeLabels, resolveArithmeticRange, rangeChoices]
} as const;

const arithmeticChoices = canonicalTaskBundles.flatMap(taskLabels =>
    ([[Area.Addition], [Area.Subtraction], [Area.Multiplication], [Area.Addition, Area.Multiplication]] as const).flatMap(operationLabels => {
        const operation = operationLabels.includes(Area.Subtraction as never) ? 'subtraction' : 'addition';
        const task = resolveTask([...taskLabels, ...operationLabels]);
        const common = !taskLabels.includes(Scope.UnlikeDenominators as never)
            && !taskLabels.includes(Area.IteratedOperation as never);
        const authored: string[] = [...taskLabels, ...operationLabels, ...(common ? [Scope.CommonDenominator] : [])];
        // Use the existing owner constraints to enumerate exactly the old mathematical cells.
        if (!task || !permitsArithmeticCell(label => authored.includes(label))) return [];
        return rangeMappings.flatMap(([label, upper]) => {
            if (!fractionArithmeticUpperBounds(task, operation).includes(upper)) return [];
            const range = createCanonicalNumericRange(upper);
            const rows = fractionArithmeticCases(task, operation, range);
            const total = rows.reduce((mass, row) => mass + row.weight, 0);
            const groups = new Map<string, {labels: string[]; rows: typeof rows; mass: number}>();
            for (const row of rows) {
                const labels = [...new Set([...authored, label, ...fractionArithmeticNumberLabels(row.data)])].sort();
                const key = JSON.stringify(labels);
                const entry = groups.get(key) ?? {labels, rows: [], mass: 0};
                const mass = row.weight / total;
                entry.rows.push({data: row.data, weight: mass});
                entry.mass += mass;
                groups.set(key, entry);
            }
            return [...groups.values()].map(({labels, rows: candidates, mass}) => ({
                labels, value: {task, range, candidates}, mass
            }));
        });
    })
);

// The same claim set can be reached through more than one weighted native path.
const groupedArithmeticChoices = new Map<string, typeof arithmeticChoices[number]>();
for (const choice of arithmeticChoices) {
    const key = JSON.stringify(choice.labels), previous = groupedArithmeticChoices.get(key);
    if (!previous) groupedArithmeticChoices.set(key, choice);
    else {
        previous.value.candidates.push(...choice.value.candidates);
        previous.mass += choice.mass;
    }
}
export const fractionArithmeticProfiles = [...groupedArithmeticChoices.values()];

// Keep the original profile order and weights when several tasks qualify.
const forTasks = (...tasks: FractionArithmeticTaskConfig[]) =>
    fractionArithmeticProfiles.filter(({value}) => tasks.includes(value.task)).map(({labels}) => labels);

const properUnlike = ['unlike-fraction-operation-proper', 'unlike-fraction-operation-proper-equivalence'] as const;
const improperUnlike = ['unlike-fraction-operation-improper', 'unlike-fraction-operation-improper-equivalence'] as const;

export const tenthsHundredthsAddition = forTasks('tenths-hundredths-addition');
export const commonFractionOperations = forTasks('fraction-operation');
export const unlikeFractionOperations = forTasks('unlike-fraction-operation', ...properUnlike, ...improperUnlike);
export const unlikeMixedOperations = forTasks('unlike-mixed-operation', 'unlike-mixed-operation-equivalence');

// The planner intersects these groups with the unlike-denominator restriction.
export const properFractionTasks = forTasks(...properUnlike, 'decompose-proper', 'whole-number-fraction-product-proper');
export const improperFractionTasks = forTasks(...improperUnlike, 'whole-number-fraction-product-improper');

export const unitFractionMultiples = forTasks('unit-fraction-multiple');
export const properFractionProducts = forTasks('whole-number-fraction-product-proper');
export const improperFractionProducts = forTasks('whole-number-fraction-product-improper');
export const commonMixedOperations = forTasks('mixed-operation');
export const properFractionDecompositions = forTasks('decompose-proper');
export const mixedNumberDecompositions = forTasks('decompose-mixed');
```

## What the comparison established

An isolated copy used the draft above and the existing generator and
tests, adjusting relative import paths for the temporary directory.
The comparison used the repository's [matcher](../../../src/lib/matching.ts)
and [planned draws](../../../src/lib/planned-generation.ts) at `4f0296fd`.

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
