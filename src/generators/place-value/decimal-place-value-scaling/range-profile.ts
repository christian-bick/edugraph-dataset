import {Scope} from 'edugraph-ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {scalingDecimalRangeBlocks} from './domain.ts';

export const scalingRangePairs = [[Scope.NumbersSmaller10, 10], [Scope.NumbersSmaller20, 20], [Scope.NumbersSmaller100, 100],
    [Scope.NumbersSmaller120, 120], [Scope.NumbersSmaller1000, 1000]] as const;

// Only the highlighted higher place is divided by 10. The full numeral has
// unrelated digits. Hundreds, tens and ones are written without a decimal point.
const roles = [
    [[Scope.IntegerDividend, Scope.ThreeDigitDividend], 3],
    [[Scope.IntegerDividend, Scope.TwoDigitDividend], 2],
    [[Scope.IntegerDividend, Scope.SingleDigitDividend], 1],
    [[Scope.DecimalDividend], 'decimal']
] as const;

export const scalingProfiles = scalingRangePairs.flatMap(([label, upper]) => {
    const range = createCanonicalNumericRange(upper);
    const blocks = scalingDecimalRangeBlocks(range);
    const total = blocks.reduce((sum, block) => sum + block.weight, 0);
    return roles.flatMap(([claims, dividendDigits]) => {
        const selected = blocks.filter(({higherIndex}) => (higherIndex < 3 ? 3 - higherIndex : 'decimal') === dividendDigits);
        const weight = selected.reduce((sum, block) => sum + block.weight, 0) / total;
        return weight ? [{labels: [label, ...claims], range: {...range, dividendDigits}, weight, blocks: selected}] : [];
    });
});
export const scalingRangeChoices = scalingProfiles.map(({labels}) => labels);
export const scalingRangeLabels = [...new Set(scalingRangeChoices.flat())];
export const resolveScalingRange = selectWeightedLabelSetMap(scalingProfiles.map(
    ({labels, range, weight}) => [labels, range, weight] as const));
