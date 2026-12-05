import {Area, Scope} from 'edugraph-ts';
import {hasLabel, selectExactLabelMap, selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {createCanonicalNumericRange, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {fractionArithmeticUpperBounds} from './numeric-domain.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {fractionArithmeticCases} from './cases.ts';
import {fractionArithmeticNumberLabels} from './number-claims.ts';
import {targetLabelRule} from '../../compatibility-rules.ts';

const fractionArithmeticTaskLabels = [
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
const rangeLabels = rangeMappings.map(([label]) => label);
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

type NativeConfig = ConfigFromSchema<typeof FractionArithmeticNativeSchema>;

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
const operandRelations = [Scope.CommonDenominator, Scope.CommonNumerator, Scope.UnlikeDenominators];
const requireFractionContext = targetLabelRule('fraction-arithmetic-original-operands',
    [Scope.IntegerNumbers, Scope.ThreeOperands, ...fractionArithmeticTaskLabels, ...operandRelations],
    selected => !(selected(Scope.IntegerNumbers) || selected(Scope.ThreeOperands))
        || fractionArithmeticTaskLabels.some(label => label !== Scope.IntegerNumbers && selected(label)));
export const spec: GeneratorSpec = {
    generatorId: 'fraction-arithmetic',
    generalLabels: [Scope.SingleFrameOfReference, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands],
    compatibility: [requireFractionContext]
};
const resolver = selectWeightedLabelSetMap(fractionArithmeticProfiles.map(profile => [profile.labels, profile.value, profile.mass] as const), {
    restrictions: [
        ...operandRelations.map(label => ({whenAll: [label],
            alternatives: fractionArithmeticProfiles.filter(profile => profile.labels.includes(label)).map(profile => profile.labels)})),
        {whenAll: [Area.Addition, Area.Multiplication, Scope.TenthFractions],
            alternatives: fractionArithmeticProfiles.filter(({value}) => value.task === 'tenths-hundredths-addition').map(profile => profile.labels)},
        ...rangeMappings.map(([label]) => ({whenAll: [label],
            alternatives: fractionArithmeticProfiles.filter(profile => profile.labels.includes(label)).map(profile => profile.labels)})),
        {whenAll: [Scope.FractionNumbers], whenNone: [Scope.UnlikeDenominators, Scope.MixedNumbers],
            alternatives: fractionArithmeticProfiles.filter(({value}) => value.task === 'fraction-operation').map(profile => profile.labels)},
        {whenAll: [Scope.FractionNumbers, Scope.UnlikeDenominators], whenNone: [Scope.MixedNumbers],
            alternatives: fractionArithmeticProfiles.filter(({value}) => value.task.startsWith('unlike-fraction-operation')).map(profile => profile.labels)},
        ...([Scope.ProperFractions, Scope.ImproperFractions] as const).map((kind, index) => ({
            whenAll: [Scope.FractionNumbers, Scope.UnlikeDenominators, kind], whenNone: [Scope.MixedNumbers],
            alternatives: fractionArithmeticProfiles.filter(({value}) =>
                value.task.includes(index === 0 ? '-proper' : '-improper')).map(profile => profile.labels)
        })),
        {whenAll: [Scope.MixedNumbers, Scope.UnlikeDenominators],
            alternatives: fractionArithmeticProfiles.filter(({value}) => value.task.startsWith('unlike-mixed-operation')).map(profile => profile.labels)},
        {whenAll: [Area.IteratedOperation, Scope.UnitFractions],
            alternatives: fractionArithmeticProfiles.filter(({value}) => value.task === 'unit-fraction-multiple').map(profile => profile.labels)},
        {whenAll: [Area.IteratedOperation, Scope.ProperFractions], whenNone: [Scope.UnitFractions, Scope.ImproperFractions],
            alternatives: fractionArithmeticProfiles.filter(({value}) => value.task === 'whole-number-fraction-product-proper').map(profile => profile.labels)},
        {whenAll: [Area.IteratedOperation, Scope.ImproperFractions], whenNone: [Scope.UnitFractions],
            alternatives: fractionArithmeticProfiles.filter(({value}) => value.task === 'whole-number-fraction-product-improper').map(profile => profile.labels)},
        {whenAll: [Scope.MixedNumbers, Scope.CommonDenominator], whenNone: [Scope.ImproperFractions],
            alternatives: fractionArithmeticProfiles.filter(({value}) => value.task === 'mixed-operation').map(profile => profile.labels)},
        {whenAll: [Scope.ProperFractions, Scope.CommonDenominator], whenNone: [Scope.FractionNumbers, Scope.MixedNumbers, Scope.TenthFractions],
            alternatives: fractionArithmeticProfiles.filter(({value}) => value.task === 'decompose-proper').map(profile => profile.labels)},
        {whenAll: [Scope.ImproperFractions, Scope.MixedNumbers, Scope.CommonDenominator],
            alternatives: fractionArithmeticProfiles.filter(({value}) => value.task === 'decompose-mixed').map(profile => profile.labels)}
    ]
});

export const FractionArithmeticGeneratorSchema = {
    numberProfile: [[...new Set(fractionArithmeticProfiles.flatMap(profile => profile.labels))],
        resolver, fractionArithmeticProfiles.map(profile => profile.labels)]
} as const;

export type FractionArithmeticGeneratorConfig = NativeConfig & ConfigFromSchema<typeof FractionArithmeticGeneratorSchema>;
