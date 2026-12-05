import {Scope} from 'edugraph-ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {requiredNumberLabels} from '../../../lib/fraction-claims.ts';
import {wholeFractionCandidates} from './domain.ts';

const bands = [[5, Scope.NumbersSmaller5], [10, Scope.NumbersSmaller10],
    [20, Scope.NumbersSmaller20], [100, Scope.NumbersSmaller100]] as const;

/** The whole and its written equivalent are assessed. Individual subdivision ticks are guides. */
export const wholeFractionProfiles = bands.flatMap(([upper, rangeLabel]) => {
    const range = createCanonicalNumericRange(upper);
    const candidates = wholeFractionCandidates(range);
    return [...new Set(candidates.map(pair => pair.denominator))].map(denominator => {
        const group = candidates.filter(pair => pair.denominator === denominator);
        const whole = group[0]!.wholeNumber;
        const numberLabels = requiredNumberLabels([{form: 'integer', value: whole},
            {form: 'fraction', numerator: whole * denominator, denominator}]);
        const labels = [rangeLabel, ...numberLabels.filter(label =>
            label !== Scope.ImproperFractions && label !== Scope.IntegerNumbers)];
        return {labels, value: {range, denominator}, weight: group.length / candidates.length};
    });
});
