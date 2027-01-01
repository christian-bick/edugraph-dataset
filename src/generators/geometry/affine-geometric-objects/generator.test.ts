import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {spatialAdd, spatialDot} from '../../../types/spatial-affine-objects.ts';
import {AffineGeometricObjectsGenerator} from './generator.ts';

it.each(['line-2d', 'line-3d', 'plane-parametric', 'plane-normal'] as const)('generates consistent coefficients for %s', profile => {
    const generator = new AffineGeometricObjectsGenerator();
    for (let seed = 0; seed < 30; seed += 1) {
        setSeed(seed);
        const {data} = generator.generate({profile});
        if (data.profile === 'line') {
            expect(data.other).toEqual(spatialAdd(data.base, data.direction));
            expect(data.direction.some(value => value !== 0)).toBe(true);
        } else {
            expect(data.normal.some(value => value !== 0)).toBe(true);
            for (const point of [data.base, ...data.points]) expect(spatialDot(data.normal, point)).toBe(data.constant);
            data.directions.forEach((direction, index) => {
                expect(spatialDot(data.normal, direction)).toBe(0);
                expect(spatialAdd(data.base, direction)).toEqual(data.points[index]);
            });
        }
    }
});

it('rejects an empty configuration', () => {
    expect(() => new AffineGeometricObjectsGenerator().generate({})).toThrow('Required field "profile" is missing.');
});
