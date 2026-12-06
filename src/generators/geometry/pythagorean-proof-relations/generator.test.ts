import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {PythagoreanProofRelationsGenerator} from './generator.ts';

const generator = new PythagoreanProofRelationsGenerator();

describe('PythagoreanProofRelationsGenerator', () => {
    it.each(['forward', 'converse'] as const)('generates a valid %s configuration', direction => {
        setSeed(direction);
        const {data} = generator.generate({direction});
        expect(data.direction).toBe(direction);
        expect(data.firstLeg).toBeGreaterThanOrEqual(3);
        expect(data.secondLeg).toBeGreaterThanOrEqual(5);
    });

    it('rejects unknown geometry profiles', () => {
        expect(() => generator.generate({direction: 'invalid'} as never)).toThrow('Unsupported direction.');
    });
});
