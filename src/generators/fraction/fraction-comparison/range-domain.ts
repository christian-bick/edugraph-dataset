import {createCanonicalNumericRange, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';

/** Validate the complete preselected canonical contract before consuming entropy. */
export function comparisonPartCountUpper(range: CanonicalNumericRange): 5 | 10 {
    if (!range || Object.is(range.min, -0) || range.min !== 0 || ![5, 10].includes(range.max))
        throw new GeneratorValidationError('fraction-comparison', 'Choose a supported canonical part-count range.');
    const canonical = createCanonicalNumericRange(range.max);
    if (range.maximumAbove !== canonical.maximumAbove || range.minimumBelow !== canonical.minimumBelow)
        throw new GeneratorValidationError('fraction-comparison', 'Canonical part-count witnesses must agree with the bounds.');
    return range.max as 5 | 10;
}

/** Positive proper-fraction denominators dominate both assessed part counts. */
export const hasComparisonPartCountUpper = (first: number, second: number, upper: 5 | 10): boolean => {
    const largest = Math.max(first, second);
    return largest <= upper && largest > (upper === 5 ? -1 : 5);
};
