import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {PlaneAngleTheoremRelationsGenerator} from './generator.ts';

const generator = new PlaneAngleTheoremRelationsGenerator();

describe('PlaneAngleTheoremRelationsGenerator', () => {
    it.each(['angle-sum', 'exterior-angle', 'parallel-transversal', 'aa'] as const)('generates a valid %s configuration', theorem => {
        setSeed(theorem);
        const {data} = generator.generate({theorem});
        expect(data.theorem).toBe(theorem);
        expect(data.triangle[1][0]).toBe(8);
        expect(data.triangle[2][1]).toBeGreaterThan(0);
        expect(data.dilation).toBeGreaterThan(1);
        expect(['corresponding', 'alternate', 'same-side']).toContain(data.transversalAngles);
    });

    it('rejects unknown geometry profiles', () => {
        expect(() => generator.generate({theorem: 'invalid'} as never)).toThrow('Unsupported theorem.');
    });
});
