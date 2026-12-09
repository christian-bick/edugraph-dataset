import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {SolidVolumeArgumentRelationsGenerator} from './generator.ts';

it('uses positive perpendicular heights and supports right and oblique cylinders', () => {
    const generator = new SolidVolumeArgumentRelationsGenerator();
    const oblique = new Set<boolean>();
    for (let seed = 0; seed <= 35; seed++) {
        setSeed(4513 * seed);
        const sphere = generator.generate({profile: {solid: 'sphere', style: 'compare'}}).data;
        expect(sphere.height).toBe(sphere.radius);
        expect(sphere.baseArea).toBeCloseTo(Math.PI * sphere.radius ** 2, 12);
        const cylinder = generator.generate({profile: {solid: 'cylinder', style: 'derive'}}).data;
        expect(cylinder.height).toBeGreaterThan(0);
        expect(cylinder.baseArea).toBeCloseTo(Math.PI * cylinder.radius ** 2, 12);
        oblique.add(cylinder.oblique);
        const pyramid = generator.generate({profile: {solid: 'pyramid', style: 'derive'}}).data;
        expect(pyramid.baseArea).toBeGreaterThan(0);
        expect(Number.isInteger(pyramid.baseArea)).toBe(true);
    }
    expect(oblique).toEqual(new Set([false, true]));
});
