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

// Complete only the canonical bundles above. The two three-operand tasks are decompositions.
function operationChoices(bundle: readonly string[]): string[][] {
    const add = [...bundle, Area.Addition];
    const subtract = [...bundle, Area.Subtraction];
    if (bundle.includes(Area.IteratedOperation)) return [[...bundle, Area.Multiplication]];
    if (bundle.includes(Scope.TenthFractions)) return [[...add, Area.Multiplication, Scope.CommonDenominator]];
    if (bundle.includes(Scope.ThreeOperands)) return [[...add, Scope.CommonDenominator]];
    if (bundle.includes(Scope.UnlikeDenominators)) return [add, subtract];
    return [[...add, Scope.CommonDenominator], [...subtract, Scope.CommonDenominator]];
}

// Normalize within each task, operation and range. Retain every path in its original order.
function profilesFor(authored: string[]) {
    const task = resolveTask(authored);
    if (!task) return [];
    const operation = authored.includes(Area.Subtraction) ? 'subtraction' : 'addition';
    const bounds = fractionArithmeticUpperBounds(task, operation);
    return rangeMappings.flatMap(([label, upper]) => {
        if (!bounds.includes(upper)) return [];
        const range = createCanonicalNumericRange(upper);
        const rows = fractionArithmeticCases(task, operation, range);
        const total = rows.reduce((mass, row) => mass + row.weight, 0);
        const groups = new Map<string, {labels: string[]; candidates: typeof rows; mass: number}>();
        for (const {data, weight} of rows) {
            const labels = [...new Set([...authored, label, ...fractionArithmeticNumberLabels(data)])].sort();
            const key = JSON.stringify(labels);
            const group = groups.get(key) ?? {labels, candidates: [], mass: 0};
            const mass = weight / total;
            group.candidates.push({data, weight: mass});
            group.mass += mass;
            groups.set(key, group);
        }
        return [...groups.values()].map(({labels, candidates, mass}) => ({
            labels, value: {task, range, candidates}, mass
        }));
    });
}

export const fractionArithmeticProfiles = canonicalTaskBundles.flatMap(operationChoices).flatMap(profilesFor);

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
