import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {TrigonometricIdentityRelationsGenerator} from './generator.ts';

it('obeys the unit-circle relation, signs and tangent restrictions', () => {
    const generator = new TrigonometricIdentityRelationsGenerator();
    const quadrants = new Set<number>();
    for (let seed = 1; seed <= 30; seed++) {
        setSeed(1751 * seed);
        const {data} = generator.generate({profile: 'recover-with-tangent'});
        if (data.kind !== 'recover') throw new Error('Expected component recovery.');
        const {quadrant, sineNumerator: s, cosineNumerator: c, hypotenuse: h} = data;
        quadrants.add(quadrant);
        expect(s ** 2 + c ** 2).toBe(h ** 2);
        expect(s > 0).toBe(quadrant <= 2);
        expect(c > 0).toBe(quadrant === 1 || quadrant === 4);
        const angle = generator.generate({profile: 'tangent'}).data;
        if (angle.kind !== 'addition') throw new Error('Expected angle addition.');
        expect(Math.abs(Math.cos((3 + angle.sign * angle.secondTwelfths) * Math.PI / 12))).toBeGreaterThan(0.1);
    }
    expect(quadrants).toEqual(new Set([1, 2, 3, 4]));
});
