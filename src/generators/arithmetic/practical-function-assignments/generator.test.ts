import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isPracticalFunctionAssignment} from '../../../types/problem-guards/practical-function-assignment.ts';
import {PracticalFunctionAssignmentsGenerator} from './generator.ts';

const generator = new PracticalFunctionAssignmentsGenerator();
const models = ['affine', 'direct', 'inverse'] as const;

describe('practical function assignments', () => {
    it.each(models)('generates exact and varied %s contexts', model => {
        const samples = Array.from({length: 32}, (_, seed) => {
            setSeed(seed);
            const first = generator.generate({model});
            setSeed(seed);
            expect(generator.generate({model})).toEqual(first);
            expect(isPracticalFunctionAssignment(first.data)).toBe(true);
            expect(first.data.model).toBe(model);
            return JSON.stringify(first.data);
        });
        expect(new Set(samples).size).toBeGreaterThan(3);
    });

    it('rejects unknown and missing models', () => {
        expect(() => generator.generate({model: 'quadratic'} as never)).toThrow();
        expect(() => generator.generate({} as never)).toThrow();
    });
});
