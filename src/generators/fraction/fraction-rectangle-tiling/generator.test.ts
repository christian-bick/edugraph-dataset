import {describe, expect, it} from 'vitest';
import {setSeed, getRandomState} from '../../../lib/random.ts';
import {rectangleTilingProblem, fractionRectangleCandidates} from '../rectangle-area-domain.ts';
import {rectangleNumberProfiles} from '../rectangle-area-profiles.ts';
import {FractionRectangleTilingGenerator} from './generator.ts';
import type {FractionRectangleTilingGeneratorConfig} from './spec.ts';

const generator = new FractionRectangleTilingGenerator();
describe('fraction-rectangle-tiling mathematical profiles', () => {
    it('draws only from each complete declared native subset and replays its random continuation', () => {
        for (const [index, profile] of rectangleNumberProfiles['tiling-proof'].entries()) {
            const config = {numberProfile: profile.value};
            setSeed(`fraction-rectangle-tiling-${index}`);
            const first = generator.generate(config), state = getRandomState();
            const supported = profile.value.candidateIndices.map(i => rectangleTilingProblem(fractionRectangleCandidates[i]!));
            expect(supported).toContainEqual(first.data);
            setSeed(`fraction-rectangle-tiling-${index}`);
            expect(generator.generate(config)).toEqual(first);
            expect(getRandomState()).toBe(state);
        }
    });
    it('rejects missing and arbitrary profile subsets before any mathematical draw', () => {
        expect(() => generator.generate({})).toThrow(/Required field "numberProfile"/);
        const invalid = {numberProfile: {candidateIndices: [0]}} as FractionRectangleTilingGeneratorConfig;
        expect(() => generator.generate(invalid)).toThrow(/complete admitted number profile/);
        expect(() => generator.generate({numberProfile: {candidateIndices: [-1]}})).toThrow(/complete admitted number profile/);
    });
});
