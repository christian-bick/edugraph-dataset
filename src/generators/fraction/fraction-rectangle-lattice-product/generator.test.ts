import {describe, expect, it} from 'vitest';
import {setSeed, getRandomState} from '../../../lib/random.ts';
import {rectangleLatticeProblem, fractionRectangleCandidates} from '../rectangle-area-domain.ts';
import {rectangleNumberProfiles} from '../rectangle-area-profiles.ts';
import {FractionRectangleLatticeProductGenerator} from './generator.ts';
import type {FractionRectangleLatticeProductGeneratorConfig} from './spec.ts';

const generator = new FractionRectangleLatticeProductGenerator();
describe('fraction-rectangle-lattice-product mathematical profiles', () => {
    it('draws only from each complete declared native subset and replays its random continuation', () => {
        for (const [index, profile] of rectangleNumberProfiles['lattice-product'].entries()) {
            const config = {numberProfile: profile.value};
            setSeed(`fraction-rectangle-lattice-product-${index}`);
            const first = generator.generate(config), state = getRandomState();
            const supported = profile.value.candidateIndices.map(i => rectangleLatticeProblem(fractionRectangleCandidates[i]!));
            expect(supported).toContainEqual(first.data);
            setSeed(`fraction-rectangle-lattice-product-${index}`);
            expect(generator.generate(config)).toEqual(first);
            expect(getRandomState()).toBe(state);
        }
    });
    it('rejects missing and arbitrary profile subsets before any mathematical draw', () => {
        expect(() => generator.generate({})).toThrow(/Required field "numberProfile"/);
        const invalid = {numberProfile: {candidateIndices: [0]}} as FractionRectangleLatticeProductGeneratorConfig;
        expect(() => generator.generate(invalid)).toThrow(/complete admitted number profile/);
        expect(() => generator.generate({numberProfile: {candidateIndices: [-1]}})).toThrow(/complete admitted number profile/);
    });
});
