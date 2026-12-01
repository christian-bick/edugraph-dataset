import {describe, expect, it} from 'vitest';
import {setSeed, getRandomState} from '../../../lib/random.ts';
import {rectangleAreaProblem, fractionRectangleCandidates} from '../rectangle-area-domain.ts';
import {rectangleNumberProfiles} from '../rectangle-area-profiles.ts';
import {FractionRectangleAreaGenerator} from './generator.ts';
import type {FractionRectangleAreaGeneratorConfig} from './spec.ts';

const generator = new FractionRectangleAreaGenerator();
describe('fraction-rectangle-area mathematical profiles', () => {
    it('draws only from each complete declared native subset and replays its random continuation', () => {
        for (const [index, profile] of rectangleNumberProfiles['area-product'].entries()) {
            const config = {numberProfile: profile.value};
            setSeed(`fraction-rectangle-area-${index}`);
            const first = generator.generate(config), state = getRandomState();
            const supported = profile.value.candidateIndices.map(i => rectangleAreaProblem(fractionRectangleCandidates[i]!));
            expect(supported).toContainEqual(first.data);
            setSeed(`fraction-rectangle-area-${index}`);
            expect(generator.generate(config)).toEqual(first);
            expect(getRandomState()).toBe(state);
        }
    });
    it('rejects missing and arbitrary profile subsets before any mathematical draw', () => {
        expect(() => generator.generate({})).toThrow(/Required field "numberProfile"/);
        const invalid = {numberProfile: {candidateIndices: [0]}} as FractionRectangleAreaGeneratorConfig;
        expect(() => generator.generate(invalid)).toThrow(/complete admitted number profile/);
        expect(() => generator.generate({numberProfile: {candidateIndices: [-1]}})).toThrow(/complete admitted number profile/);
    });
});
