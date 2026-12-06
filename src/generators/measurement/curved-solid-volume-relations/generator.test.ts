import {Area} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {CurvedSolidVolumeRelationsGenerator} from './generator.ts';

const generator = new CurvedSolidVolumeRelationsGenerator();

describe('CurvedSolidVolumeRelationsGenerator', () => {
    it.each([Area.Cone, Area.Cylinder, Area.Sphere])('computes an exact π coefficient for %s', solid => {
        let oblique = false, right = false, usesDiameter = false;
        for (let seed = 0; seed < 180; seed++) {
            setSeed(`${solid}-${seed}`);
            const {data} = generator.generate({solid});
            const {radius, height, offset, volumePiNumerator, volumePiDenominator, givenDiameter} = data;
            const product = height === null ? 4 * radius ** 3 : radius ** 2 * height;
            const divided = solid === Area.Cylinder ? 1 : 3;
            expect(divided * volumePiNumerator).toBe(product * volumePiDenominator);
            expect(radius).toBeGreaterThan(0);
            expect(volumePiDenominator === 1 || volumePiNumerator % 3 !== 0).toBe(true);
            oblique ||= offset !== 0;
            right ||= offset === 0;
            usesDiameter ||= givenDiameter;
        }
        expect(right).toBe(true);
        expect(oblique).toBe(solid !== Area.Sphere);
        expect(usesDiameter).toBe(true);
    });

    it('rejects unsupported solids', () => {
        expect(() => generator.generate({solid: Area.Cube})).toThrow('A cone, cylinder or sphere is required.');
    });
});
