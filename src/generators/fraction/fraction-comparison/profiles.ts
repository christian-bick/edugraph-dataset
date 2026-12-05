import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {Area, Scope} from 'edugraph-ts';
import {requiredNumberLabels} from '../../../lib/fraction-claims.ts';
import type {FractionParts, FractionValue, FractionComparisonProblem} from '../../../types/problems.ts';
import {hasComparisonPartCountUpper} from './range-domain.ts';

export type ComparisonFamily = 'common-denominator' | 'common-numerator' | 'benchmark';
type Relation = FractionComparisonProblem['relation'];
const denominators = [2, 3, 4, 6, 8] as const satisfies readonly FractionParts[];
const properFractions = denominators.flatMap(denominator => Array.from({length: denominator - 1},
    (_, i) => ({numerator: i + 1, denominator})));
const half = {numerator: 1, denominator: 2} as const;
const families: readonly ComparisonFamily[] = ['common-denominator', 'common-numerator', 'benchmark'];
const relationLabels = {less: Scope.Less, equal: Scope.Equal, greater: Scope.Greater} as const;
const relations = ['less', 'equal', 'greater'] as const;
const bands = [[5, Scope.NumbersSmaller5], [10, Scope.NumbersSmaller10]] as const;

const compare = (difference: number): Relation => difference < 0 ? 'less' : difference > 0 ? 'greater' : 'equal';
const compareToHalf = ({numerator, denominator}: FractionValue) => compare(2 * numerator - denominator);

function nativeFrame(first: FractionValue, second: FractionValue): {family: ComparisonFamily; relation: Relation} | undefined {
    const relation = compare(first.numerator * second.denominator - second.numerator * first.denominator);
    if (first.denominator === second.denominator) return relation === 'equal' ? undefined : {family: 'common-denominator', relation};
    if (first.numerator === second.numerator) return {family: 'common-numerator', relation};
    if (relation === 'equal') {
        if (compareToHalf(first) === 'equal' && first.denominator > 2 && first.denominator < second.denominator)
            return {family: 'benchmark', relation};
    } else if (compareToHalf(first) === relation && compareToHalf(second) === (relation === 'less' ? 'greater' : 'less')) {
        return {family: 'benchmark', relation};
    }
}

export const comparisonFrames = properFractions.flatMap(first => properFractions.flatMap(second => {
    const branch = nativeFrame(first, second);
    return branch ? [{first, second, ...branch}] : [];
}));
type Frame = typeof comparisonFrames[number];

export function comparisonProblem({first, second, family, relation}: Frame): FractionComparisonProblem {
    if (family === 'benchmark') return {task: 'compare-unlike-fractions', sharedWhole: 1, first: {...first}, second: {...second},
        benchmark: {...half}, strategy: 'benchmark-half', relation, firstBenchmarkRelation: compareToHalf(first), secondBenchmarkRelation: compareToHalf(second)};
    if (relation === 'equal') throw new Error('Distinct fractions with a common component cannot be equal.');
    return {task: 'compare-fractions', sharedWhole: 1, first: {...first}, second: {...second}, family, relation};
}

/** The half reference is assessed only by the benchmark task. Only the two compared fractions form the operand group. */
export const comparisonProfiles = families.flatMap(family => relations.flatMap(relation => bands.flatMap(([upper, rangeLabel]) => {
    const indices = comparisonFrames.flatMap((frame, i) => frame.family === family && frame.relation === relation
        && hasComparisonPartCountUpper(frame.first.denominator, frame.second.denominator, upper) ? [i] : []);
    if (!indices.length) return [];
    const strategyLabels = family === 'benchmark'
        ? [relation === 'equal' ? Area.NumericEquality : Area.NumericInequality, Area.FractionReferenceComparison]
        : family === 'common-denominator' ? [Area.FractionCommonDenominatorComparison, Scope.CommonDenominator]
            : [Area.FractionCommonNumeratorComparison, Scope.CommonNumerator];
    const groups = new Map<string, {labels: string[]; candidateIndices: number[]; mass: number}>();
    // Given a legacy branch and band, first choose the denominator (pair) uniformly, then numerators uniformly.
    const distinctDenominators = new Set(indices.map(i => comparisonFrames[i]!.first.denominator)).size;
    const denominatorPairs = new Set(indices.map(i => {
        const {first, second} = comparisonFrames[i]!;
        return [first.denominator, second.denominator].join('/');
    })).size;
    for (const index of indices) {
        const {first, second} = comparisonFrames[index]!;
        const operands = [first, second].map(value => ({form: 'fraction' as const, ...value}));
        const quantities = family === 'benchmark' ? [...operands, {form: 'fraction' as const, ...half}] : operands;
        const labels = [...new Set([rangeLabel, relationLabels[relation], ...strategyLabels, ...requiredNumberLabels(quantities, [operands])])];
        const d = first.denominator;
        const mass = family === 'common-denominator' ? 2 / (distinctDenominators * (d - 1) * (d - 2))
            : family === 'common-numerator' ? 1 / (denominatorPairs * (Math.min(d, second.denominator) - 1))
                : 1 / indices.length;
        const key = JSON.stringify(labels);
        const group = groups.get(key) ?? {labels, candidateIndices: [], mass: 0};
        group.candidateIndices.push(index);
        group.mass += mass;
        groups.set(key, group);
    }
    return [...groups.values()].map(({labels, candidateIndices, mass}) => ({labels, mass, family, relation,
        value: {range: createCanonicalNumericRange(upper), candidateIndices}}));
})));
