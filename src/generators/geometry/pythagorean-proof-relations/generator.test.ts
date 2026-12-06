import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {PythagoreanProofRelationsGenerator} from './generator.ts';

const generator = new PythagoreanProofRelationsGenerator();

describe('PythagoreanProofRelationsGenerator', () => {
    it.each(['forward', 'converse'] as const)('generates a valid %s configuration', direction => {
        const shapes = new Set<string>();
        for (let seed = 0; seed < 40; seed++) {
            setSeed(`${direction}-${seed}`);
            const {data} = generator.generate({direction});
            expect(data.direction).toBe(direction);
            expect(data.firstLeg).toBeGreaterThanOrEqual(3);
            expect(data.secondLeg).toBeGreaterThanOrEqual(3);
            expect(data.firstLeg).not.toBe(data.secondLeg);
            shapes.add(`${data.firstLeg},${data.secondLeg}`);
        }
        expect(shapes.size).toBeGreaterThan(8);
    });

    it('rejects unknown geometry profiles', () => {
        expect(() => generator.generate({direction: 'invalid'} as never)).toThrow('Unsupported direction.');
    });
});
