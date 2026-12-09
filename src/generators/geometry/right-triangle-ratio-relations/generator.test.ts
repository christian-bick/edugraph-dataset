import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {ExactTriangleSide} from '../../../types/right-triangle-ratio-problems.ts';
import generator from './generator.ts';

const square = ({coefficient, radicand}: ExactTriangleSide) => coefficient ** 2 * radicand;

describe('right triangle ratio witnesses', () => {
    it.each(['generic', 'special', 'cofunction'] as const)('checks the exact sides and acute angles for %s', family => {
        const angles = new Set<number>();
        for (let seed = 1; seed <= 72; seed++) {
            setSeed(seed * 7129);
            const {data} = generator.generate({profile: {family, ratio: 'sine'}});
            expect(square(data.adjacent) + square(data.opposite)).toBe(square(data.hypotenuse));
            const sin = Math.sin(data.angleDegrees * Math.PI / 180);
            expect(sin).toBeCloseTo(Math.sqrt(square(data.opposite) / square(data.hypotenuse)));
            if (family === 'special') expect(data.specialAngle).toBeCloseTo(data.angleDegrees);
            if (family === 'cofunction') {
                expect(data.cofunctionWitness?.commonLeg).toEqual(data.opposite);
                expect(data.cofunctionWitness!.acute + data.cofunctionWitness!.complement).toBeCloseTo(90);
            } else {
                expect(data.cofunctionWitness).toBeNull();
            }
            angles.add(data.specialAngle);
        }
        expect(angles).toEqual(new Set([30, 45, 60]));
    });

    it('requires a profile', () => expect(() => generator.generate({})).toThrow());
});
