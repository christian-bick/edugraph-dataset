import {Scope} from 'edugraph-ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {requiredNumberLabels} from '../../../lib/fraction-claims.ts';
import {expandedDecimalRangeBlocks} from './domain.ts';
export const expandedRangePairs = [[Scope.NumbersSmaller5, 5], [Scope.NumbersSmaller10, 10], [Scope.NumbersSmaller20, 20],
    [Scope.NumbersSmaller100, 100], [Scope.NumbersSmaller120, 120], [Scope.NumbersSmaller1000, 1000]] as const;

export const expandedNumberProfiles = expandedRangePairs.flatMap(([label, upper]) => {
    const range = createCanonicalNumericRange(upper);
    const blocks = expandedDecimalRangeBlocks(range);
    const total = blocks.reduce((sum, block) => sum + block.weight, 0);
    const groups = new Map<string, {labels: string[]; hasTenthsTerm: boolean; weight: number}>();
    for (const block of blocks) {
        // Each fractional place in a block is uniformly zero or uniformly nonzero.
        // Only nonzero places contribute a coefficient times a written unit in the answer.
        const labels = [label, ...requiredNumberLabels([
            {form: 'integer', value: block.digits[2][0]!},
            ...block.digits.flatMap((digits, index) => digits[0] === 0 ? [] : [
                {form: 'fraction' as const, numerator: 1, denominator: 10 ** (index + 1)}
            ])
        ])];
        const key = JSON.stringify(labels);
        const group = groups.get(key) ?? {labels, hasTenthsTerm: block.digits[0][0] !== 0, weight: 0};
        group.weight += block.weight;
        groups.set(key, group);
    }
    return [...groups.values()].map(({labels, hasTenthsTerm, weight}) => ({
        labels, value: {range, hasTenthsTerm}, mass: weight / total
    }));
});
