import {Scope} from 'edugraph-ts/generated';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {requiredNumberLabels} from '../../../lib/fraction-claims.ts';
import {fractionLineCandidates} from './domain.ts';

const ranges = [[5, Scope.NumbersSmaller5], [10, Scope.NumbersSmaller10], [20, Scope.NumbersSmaller20]] as const;
const kinds = ['unit', 'nonunit', 'improper'] as const;

export const fractionLineProfiles = kinds.flatMap(kind => ranges.flatMap(([upper, rangeLabel]) => {
    const range = createCanonicalNumericRange(upper);
    const candidates = fractionLineCandidates(kind, range);
    const groups = new Map<string, {labels: string[]; denominator: number; count: number}>();
    for (const {numerator, denominator} of candidates) {
        // The learner constructs 1/d partitions and locates n/d. Whole-axis tick labels are references.
        // The step and endpoint do not form a pair of operands for a denominator comparison.
        const labels = [rangeLabel, ...requiredNumberLabels([
            {form: 'fraction', numerator: 1, denominator}, {form: 'fraction', numerator, denominator}
        ])];
        const key = JSON.stringify(labels);
        const group = groups.get(key) ?? {labels, denominator, count: 0};
        group.count++;
        groups.set(key, group);
    }
    // Each native endpoint was equally likely inside its original kind and count band.
    return [...groups.values()].map(({labels, denominator, count}) => ({
        labels, value: {kind, range, denominator}, mass: count / candidates.length
    }));
}));
