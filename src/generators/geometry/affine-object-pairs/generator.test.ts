import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {spatialAdd, spatialCross, spatialDot, spatialScale, spatialSubtract} from '../../../types/spatial-affine-objects.ts';
import {AffineObjectPairsGenerator} from './generator.ts';
import {AffineObjectPairsGeneratorSchema} from './spec.ts';

const {profile: [, resolve, choices]} = AffineObjectPairsGeneratorSchema;
it.each(choices.map(labels => ({labels: [...labels]})))('generates a valid relative position from $labels', ({labels}) => {
    const generator = new AffineObjectPairsGenerator();
    for (let seed = 0; seed < 30; seed += 1) {
        setSeed(seed);
        const {data} = generator.generate({profile: resolve(labels)});
        if (data.kind === 'lines') {
            const difference = spatialSubtract(data.second.base, data.first.base);
            if (data.relation === 'equal' || data.relation === 'parallel') {
                expect(spatialCross(data.first.direction, data.second.direction).every(value => value === 0)).toBe(true);
                expect(spatialCross(difference, data.first.direction).every(value => value === 0)).toBe(data.relation === 'equal');
            } else if (data.relation === 'skew') {
                expect(Math.abs(spatialDot(difference, spatialCross(data.first.direction, data.second.direction)))).toBeGreaterThan(0);
            } else {
                const [t, s] = data.parameters!;
                expect(spatialAdd(data.first.base, spatialScale(data.first.direction, t))).toEqual(data.common);
                expect(spatialAdd(data.second.base, spatialScale(data.second.direction, s))).toEqual(data.common);
            }
        } else if (data.kind === 'line-and-plane') {
            const coefficient = spatialDot(data.line.direction, data.plane.normal);
            const constant = data.plane.constant - spatialDot(data.line.base, data.plane.normal);
            if (data.relation === 'intersect') {
                expect(coefficient * data.parameter!).toBe(constant);
                expect(spatialDot(data.common!, data.plane.normal)).toBe(data.plane.constant);
            } else {
                expect(coefficient).toBe(0);
                expect(constant === 0).toBe(data.relation === 'contained');
            }
        } else if (data.relation === 'intersect') {
            const common = data.common!;
            for (const plane of [data.first, data.second]) {
                expect(spatialDot(common.base, plane.normal)).toBe(plane.constant);
                expect(spatialDot(common.direction, plane.normal)).toBe(0);
            }
        } else {
            const factor = data.second.normal[0] / data.first.normal[0];
            expect(spatialScale(data.first.normal, factor)).toEqual(data.second.normal);
            expect(data.first.constant * factor === data.second.constant).toBe(data.relation === 'equal');
        }
    }
});

it('rejects an empty configuration', () => {
    expect(() => new AffineObjectPairsGenerator().generate({})).toThrow('Required field "profile" is missing.');
});
