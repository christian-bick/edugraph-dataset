import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isPairedFunctionRelationsProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {PairedFunctionRelationsGenerator} from './generator.ts';

it('generates checked mathematical evidence in every profile', () => {
    const generator = new PairedFunctionRelationsGenerator();
    for (const property of ['rate', 'monotonicity', 'unit-rate'] as const) {
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({property});
            expect(isPairedFunctionRelationsProblem(data)).toBe(true);
            expect(data.comparison).toBe(Math.sign(data.first.slope - data.second.slope));
            if (property === 'unit-rate') {
                expect(data.first.intercept).toBe(0);
                expect(data.second.intercept).toBe(0);
            }
            expect(isPairedFunctionRelationsProblem({...data, interval: [2, 1]})).toBe(false);
        }
    }
});

it('rejects missing and unrecognized profiles', () => {
    const generator = new PairedFunctionRelationsGenerator();
    expect(() => generator.generate({})).toThrow('property');
    expect(() => generator.generate({property: 'unsupported'} as never)).toThrow('property');
});
