import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {ExactTriangleSide} from '../../../types/right-triangle-ratio-problems.ts';
import generator from './generator.ts';

const square = ({coefficient, radicand}: ExactTriangleSide) => coefficient ** 2 * radicand;

describe('right triangle ratio witnesses', () => {
    it.each(['generic', 'special', 'cofunction', 'acute-measure'] as const)('checks the exact sides and acute angles for %s', family => {
        const angles = new Set<number>();
        for (let seed = 1; seed <= 72; seed++) {
            setSeed(seed * 7129);
            const {data} = generator.generate({profile: {family, ratio: 'sine'}});
            expect(square(data.adjacent) + square(data.opposite)).toBe(square(data.hypotenuse));
            const sin = Math.sin(data.angleDegrees * Math.PI / 180);
            expect(sin).toBeCloseTo(Math.sqrt(square(data.opposite) / square(data.hypotenuse)));
            if (family === 'special') expect(data.specialAngle).toBeCloseTo(data.angleDegrees);
            if (family === 'cofunction' || family === 'acute-measure') {
                expect(data.cofunctionWitness?.commonLeg).toEqual(data.opposite);
                expect(data.cofunctionWitness!.acute + data.cofunctionWitness!.complement).toBeCloseTo(90);
            } else {
                expect(data.cofunctionWitness).toBeNull();
            }
            angles.add(data.specialAngle);
        }
        expect(angles).toEqual(new Set([30, 45, 60]));
    });

    it('draws whole- and half-degree acute measures and admits both directions of the cofunction identity', () => {
        const angles = new Set<number>(), directions = new Set<string>();
        for (let seed = 0; seed < 2000; seed++) {
            setSeed(seed);
            const {angle, given} = generator.generate({profile: {family: 'acute-measure', ratio: 'sine'}}).data.complementary;
            const complement = 90 - angle;
            expect(Number.isInteger(2 * angle) && angle > 0 && complement > 0).toBe(true);
            const radians = (degrees: number) => degrees * Math.PI / 180;
            const [original, counterpart] = given === 'sine' ? [Math.sin, Math.cos] : [Math.cos, Math.sin];
            expect(original(radians(angle))).toBeCloseTo(counterpart(radians(complement)), 12);
            angles.add(angle);
            directions.add(given);
        }
        expect(angles.size).toBe(179);
        expect(directions).toEqual(new Set(['sine', 'cosine']));
    });

    it('requires a profile', () => expect(() => generator.generate({})).toThrow());
});
