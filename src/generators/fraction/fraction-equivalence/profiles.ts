import {Area, Scope} from 'edugraph-ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import {equivalentPairs, nativeEquivalentPairs, type EquivalentPair} from './domain.ts';

export type EquivalenceEvidence = 'recognition' | 'term-scaling' | 'unit-scaling';
const evidenceModes: readonly EquivalenceEvidence[] = ['recognition', 'term-scaling', 'unit-scaling'];
const bands = [[5, Scope.NumbersSmaller5], [10, Scope.NumbersSmaller10]] as const;

/** Recognition compares both fractions. Scaling has its own operands and an equivalent result. */
export function equivalenceQuantities(pair: EquivalentPair, mode: EquivalenceEvidence) {
    const fraction = (numerator: number, denominator: number) => ({form: 'fraction' as const, numerator, denominator});
    const {firstNumerator: n, firstDenominator: d, scaleFactor: k} = pair;
    const first = fraction(n, d), second = fraction(n * k, d * k);
    if (mode === 'recognition') return {quantities: [first, second], operands: [first, second]};
    const quantities: RequiredNumberQuantity[] = [first, second, {form: 'integer', value: k}];
    if (mode === 'term-scaling') return {quantities, operands: []};
    const unit = fraction(k, k);
    return {quantities: [...quantities, unit, {form: 'integer', value: 1} as const], operands: [first, unit]};
}

export const equivalentNumberProfiles = evidenceModes.flatMap(mode => bands.flatMap(([upper, rangeLabel]) => {
    const candidates = equivalentPairs(createCanonicalNumericRange(upper));
    const groups = new Map<string, {labels: string[]; candidates: EquivalentPair[]; commonDenominator: boolean; related: boolean}>();
    for (const pair of candidates) {
        const {quantities, operands} = equivalenceQuantities(pair, mode);
        const labels = [rangeLabel, ...(mode === 'recognition' ? [] : [Area.Multiplication, Scope.TwoOperands]),
            ...requiredNumberLabels(quantities, [operands])];
        const [left, right] = operands;
        const commonDenominator = !!left && !!right && left.denominator === right.denominator;
        const related = commonDenominator || !!left && !!right && left.numerator === right.numerator;
        const key = JSON.stringify(labels);
        const group = groups.get(key) ?? {labels, candidates: [], commonDenominator, related};
        group.candidates.push(pair);
        groups.set(key, group);
    }
    return [...groups.values()].map(({labels, candidates: frames, commonDenominator, related}) => ({
        labels, value: {mode, candidateIndices: frames.map(frame => nativeEquivalentPairs.indexOf(frame))}, upper, frames, commonDenominator, related,
        weight: frames.length / candidates.length
    }));
}));
