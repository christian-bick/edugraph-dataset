import {Scope} from 'edugraph-ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import {decimalNumerators} from './domain.ts';

const bands = [[10, Scope.NumbersSmaller10], [100, Scope.NumbersSmaller100]] as const;
export const decimalNotationProfiles = bands.flatMap(([denominator, rangeLabel]) => {
    const nativeCount = decimalNumerators(denominator, 'all').length;
    return (['all', 'unit', 'non-unit'] as const).map(numeratorGroup => {
        const numerators = decimalNumerators(denominator, numeratorGroup);
        const numerator = numerators[0]!;
        const quantities: RequiredNumberQuantity[] = [{form: 'decimal', scaledInteger: numerator, decimalPlaces: denominator === 10 ? 1 : 2}];
        if (numeratorGroup !== 'all') quantities.push({form: 'fraction', numerator, denominator});
        const labels = [rangeLabel, ...requiredNumberLabels(quantities)];
        const config = {range: createCanonicalNumericRange(denominator), numeratorGroup};
        return [labels, config, numerators.length / nativeCount] as const;
    });
});
