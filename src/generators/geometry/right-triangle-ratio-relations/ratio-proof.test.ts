import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isRightTriangleRatioIdentity} from '../../../types/right-triangle-ratio-problems.ts';
import generator from './generator.ts';

it('supports all three side ratios with the same positive exact legs and hypotenuse', () => {
    const angles = new Set<number>();
    for (let seed = 0; seed < 72; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile: {family: 'identity-proof', ratio: 'tangent'}});
        expect(isRightTriangleRatioIdentity(data)).toBe(true);
        expect(isRightTriangleRatioIdentity({...data, adjacent: {coefficient: 0, radicand: 1}})).toBe(false);
        expect(isRightTriangleRatioIdentity({...data, hypotenuse: {coefficient: 1, radicand: 1}})).toBe(false);
        expect(data.cofunctionWitness).toBeNull();
        angles.add(data.angleDegrees);
        setSeed(seed);
        expect(generator.generate({profile: {family: 'identity-proof', ratio: 'tangent'}})).toEqual({data});
    }
    expect(angles.size).toBeGreaterThan(4);
});

it('selects the ratio proof only with the complete three-ratio target', () => {
    const ratio = generateWithLabels(generator, [Area.RightTriangle, Area.Sine, Area.Cosine, Area.Tangent])?.data;
    expect(ratio?.identityProof?.claim).toBe('sine-over-cosine-is-tangent');
    expect(generateWithLabels(generator, [Area.RightTriangle, Area.Sine, Area.AcuteAngle])?.data.identityProof).toBeUndefined();
});
