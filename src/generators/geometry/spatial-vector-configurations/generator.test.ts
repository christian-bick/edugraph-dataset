import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {SpatialVectorConfigurationsGenerator} from './generator.ts';

it('derives exact nonzero spatial displacements and nondegenerate included angles', () => {
    const generator = new SpatialVectorConfigurationsGenerator();
    for (let seed = 0; seed < 100; seed += 1) {
        setSeed(seed);
        const {data} = generator.generate({profile: 'displacement'});
        if (data.profile !== 'displacement') throw Error('Expected displacement.');
        expect(data.end.map((value, index) => value - data.start[index]!)).toEqual(data.direction);
        expect(data.squaredLength).toBe(data.direction.reduce((total, value) => total + value ** 2, 0));
        for (const profile of ['dot-angle', 'cosine-angle'] as const) {
            const {data: angle} = generator.generate({profile});
            if (angle.profile !== 'dot-angle' && angle.profile !== 'cosine-angle') throw Error('Expected an included angle.');
            const [a, b, opposite] = angle.squaredLengths;
            expect(a + b - opposite).toBe(2 * angle.dot);
            expect(angle.degrees).toBeGreaterThan(0);
            expect(angle.degrees).toBeLessThan(180);
        }
    }
});

it.each([['acute', 1], ['perpendicular', 0], ['obtuse', -1]] as const)('supplies a realizable %s dot product', (profile, sign) => {
    const {data} = new SpatialVectorConfigurationsGenerator().generate({profile});
    if (!('magnitudes' in data)) throw Error('Expected magnitudes.');
    expect(Math.abs(data.dot)).toBeLessThan(data.magnitudes[0] * data.magnitudes[1]);
    expect(Math.sign(data.dot)).toBe(sign);
});

it('rejects an empty configuration', () => {
    expect(() => new SpatialVectorConfigurationsGenerator().generate({})).toThrow('Required field "profile" is missing.');
});
