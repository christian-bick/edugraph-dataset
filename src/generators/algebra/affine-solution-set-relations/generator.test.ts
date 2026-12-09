import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {AffineSolutionSetRelationsGenerator} from './generator.ts';

it('gives complete solutions for boundary, reversed inequalities and constant comparisons', () => {
    const generator = new AffineSolutionSetRelationsGenerator();
    const solutionTypes = new Set<string>();
    const comparisonSymbols = new Set<string>();
    for (let seed = 0; seed <= 120; seed++) {
        setSeed(1339 * seed);
        const data = generator.generate({profile: 'inequality'}).data;
        if (data.kind !== 'inequality') throw new Error('Expected an inequality.');
        solutionTypes.add(data.solution);
        comparisonSymbols.add(data.comparison);
        const threshold = data.threshold ? data.threshold.numerator / data.threshold.denominator : 0;
        for (const x of [threshold - 1, threshold, threshold + 1]) {
            const left = data.leftCoefficient * x + data.leftConstant;
            const right = data.rightCoefficient * x + data.rightConstant;
            const equal = Math.abs(left - right) < 1e-10;
            const less = left < right && !equal;
            const more = left > right && !equal;
            const ok = {'<': less, '≤': less || equal, '>': more, '≥': more || equal}[data.comparison];
            const expected = data.solution === 'all' || (data.solution === 'above' && x > threshold)
                || (data.solution === 'below' && x < threshold) || (data.threshold !== null && data.inclusive && x === threshold);
            expect(ok).toBe(expected);
        }
        const family = generator.generate({profile: 'parameterized'}).data;
        if (family.kind !== 'parameterized') throw new Error('Expected symbolic coefficients.');
        expect(new Set(family.letters).size).toBe(5);
    }
    expect(solutionTypes).toEqual(new Set(['below', 'above', 'all', 'empty']));
    expect(comparisonSymbols).toEqual(new Set(['<', '≤', '>', '≥']));
});
