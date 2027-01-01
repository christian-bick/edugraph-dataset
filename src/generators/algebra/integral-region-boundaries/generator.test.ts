import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {IntegralRegionBoundariesGenerator} from './generator.ts';

it('draws opposite bounded lobes and valid washers or disks with an exact volume', () => {
    const generator = new IntegralRegionBoundariesGenerator();
    const innerRadii = new Set<number>();
    for (let seed = 0; seed < 100; seed += 1) {
        setSeed(seed);
        const {data: area} = generator.generate({profile: 'area'});
        if (area.profile !== 'area') throw Error('Expected an area.');
        const [left, center, right] = area.intersections;
        const antiderivative = (x: number) => area.factor * ((x - center) ** 4 / 4 - area.halfWidth ** 2 * (x - center) ** 2 / 2);
        expect(antiderivative(center) - antiderivative(left)).toBe(area.lobeArea);
        expect(antiderivative(right) - antiderivative(center)).toBe(-area.lobeArea);
        const {data: volume} = generator.generate({profile: 'volume'});
        if (volume.profile !== 'volume') throw Error('Expected a volume.');
        innerRadii.add(volume.inner);
        expect(volume.inner).toBeLessThan(volume.outerStart);
        const {end, outerStart, inner} = volume;
        expect(volume.piCoefficientNumerator).toBe(end ** 3 + 3 * outerStart * end ** 2 + 3 * (outerStart ** 2 - inner ** 2) * end);
    }
    expect(innerRadii.has(0)).toBe(true);
    expect(innerRadii.size).toBeGreaterThan(1);
});

it('rejects an empty configuration', () => {
    expect(() => new IntegralRegionBoundariesGenerator().generate({})).toThrow('Required field "profile" is missing.');
});
