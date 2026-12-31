import {Ability, Scope} from 'edugraph-ts';
import {createCanonicalNumericRange} from '../../lib/canonical-numeric-range.ts';
import {weightedProfiles} from '../weighted-profiles.ts';
import {countingStrategyPairs, type CountingRange} from './canonical-counting-strategy.ts';

export function countingStrategyProfiles(operation: 'addition' | 'subtraction') {
    const bands = [[Scope.NumbersSmaller5, 5], [Scope.NumbersSmaller10, 10], [Scope.NumbersSmaller20, 20]] as const;
    const profiles = bands.flatMap(([bound, upper]) => {
        const range = createCanonicalNumericRange(upper);
        const pairs = countingStrategyPairs(range);
        return [1, 2].flatMap(leftDigits => {
            const count = pairs.filter(([base, step]) =>
                String(operation === 'addition' ? base : base + step).length === leftDigits).length;
            if (!count) return [];
            const labels = [bound, leftDigits === 1 ? Scope.SingleDigitLargestOperand : Scope.TwoDigitLargestOperand];
            const cell = {value: {...range, leftDigits}, weight: count / pairs.length};
            // Every single-digit start above the 10 band crosses 10. Only assessed steps add 10 + 1.
            const crosses = operation === 'addition' && range.max === 20 && leftDigits === 1;
            const pair = {labels, ...cell, steps: !crosses, pair: true};
            return crosses ? [pair, {...cell, labels: [...labels, Scope.TwoDigitLargestOperand], steps: true, pair: false}]
                : [pair];
        });
    });
    return weightedProfiles<CountingRange>(profiles, operation === 'addition' ? [
        {whenAll: [Ability.ProcedureUnderstanding], alternatives: profiles.filter(p => p.steps).map(p => p.labels)},
        {whenNone: [Ability.ProcedureUnderstanding], alternatives: profiles.filter(p => p.pair).map(p => p.labels)}
    ] : []);
}
