import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {FunctionIntervalRateRelationsGenerator} from './generator.ts';

it('includes zero, negative and positive secant rates with exact endpoint data', () => {
    const generator = new FunctionIntervalRateRelationsGenerator();
    const signs = new Set<number>();
    for (let seed = 0; seed <= 35; seed++) {
        setSeed(9011 * seed);
        for (const estimated of [true, false]) {
            const {data} = generator.generate({estimated, quadratic: false});
            const {firstInput, lastInput, factor, linearSlope, rate, table, vertexInput, vertexOutput, estimateTolerance} = data;
            expect(lastInput).toBeGreaterThan(firstInput);
            for (const {x, y} of table) expect(y).toBe(vertexOutput + (linearSlope === null ? factor * (x - vertexInput) ** 2 : linearSlope * x));
            expect(rate).toBe((table[lastInput]!.y - table[firstInput]!.y) / (lastInput - firstInput));
            expect(estimateTolerance).toBeGreaterThan(0);
            signs.add(Math.sign(rate));
        }
    }
    expect(signs).toEqual(new Set([-1, 0, 1]));
});

it('requires the quadratic selection', () => {
    expect(() => new FunctionIntervalRateRelationsGenerator().generate({estimated: false})).toThrow('quadratic');
});
