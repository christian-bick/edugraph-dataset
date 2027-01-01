import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {type SpatialObject, type SpatialWitness, spatialAdd, spatialDot, spatialScale} from '../../../types/spatial-affine-objects.ts';
import type {SpatialTriple} from '../../../types/spatial-vector-configurations.ts';
import {SpatialDistanceConfigurationsGenerator} from './generator.ts';

const profiles = ['point-line', 'point-plane', 'line-line-parallel', 'line-line-intersect', 'line-line-skew', 'line-plane-parallel',
    'line-plane-intersect', 'plane-plane-parallel', 'plane-plane-intersect'] as const;

function verify(object: SpatialObject, witness: SpatialWitness, orthogonal: SpatialTriple) {
    if (object.kind === 'line') {
        expect(witness.point).toEqual(spatialAdd(object.base, spatialScale(object.direction, witness.parameter!)));
        expect(spatialDot(orthogonal, object.direction)).toBe(0);
    } else {
        expect(spatialDot(object.normal, witness.point)).toBe(object.constant);
        if (spatialDot(orthogonal, orthogonal)) {
            expect(spatialDot(orthogonal, object.normal) ** 2).toBe(spatialDot(orthogonal, orthogonal) * spatialDot(object.normal, object.normal));
        }
    }
}

it.each(profiles)('gives incident, perpendicular feet for %s', profile => {
    const generator = new SpatialDistanceConfigurationsGenerator();
    for (let seed = 0; seed < 30; seed += 1) {
        setSeed(seed);
        const {data} = generator.generate({profile});
        expect(data.squaredDistance).toBe(spatialDot(data.separation, data.separation));
        if (data.kind === 'point-distance') verify(data.object, data.foot, data.separation);
        else {
            verify(data.first, data.feet[0], data.separation);
            verify(data.second, data.feet[1], data.separation);
            expect(data.squaredDistance === 0).toBe(data.relation === 'intersect');
        }
    }
});

it('rejects an empty configuration', () => {
    expect(() => new SpatialDistanceConfigurationsGenerator().generate({})).toThrow('Required field "profile" is missing.');
});
