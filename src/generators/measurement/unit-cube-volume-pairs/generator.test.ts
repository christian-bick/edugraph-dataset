import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isValidUnitCubeVolume} from '../../../visuals/views/measure/volume-unit-cube-helpers.ts';
import {unitCubeVolumeRelation} from '../../../types/unit-cube-volume-pairs.ts';
import {UnitCubeVolumePairsGenerator} from './generator.ts';

const generator = new UnitCubeVolumePairsGenerator();

describe('volume comparisons at a shared unit scale', () => {
    it.each(['equal', 'greater', 'less'] as const)('builds two complete and visibly distinct packings for %s', relation => {
        const seen = new Set<string>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({relation});
            const [left, right] = data.packings;
            expect(left.bounds).not.toEqual(right.bounds);
            for (const packing of [left, right]) {
                expect(isValidUnitCubeVolume(packing)).toBe(true);
                expect(packing.unitId).toBe('generic');
                expect(packing.unitCubeEdgeLength).toBe(1);
                expect(packing.cubeCount).toBeGreaterThan(10);
                expect(packing.cubeCount).toBeLessThanOrEqual(20);
                expect(packing.countingTrace).toHaveLength(packing.cubeCount);
            }
            expect(unitCubeVolumeRelation(left.cubeCount, right.cubeCount)).toBe(relation);
            seen.add(JSON.stringify([left.bounds, right.bounds]));
            setSeed(seed);
            expect(generator.generate({relation}).data).toEqual(data);
        }
        expect(seen.size).toBeGreaterThan(3);
    });

    it('rejects unsupported comparisons', () => {
        expect(() => generator.generate({relation: 'near'} as never)).toThrow('Expected one of the three exact volume comparisons.');
        expect(() => generator.generate({})).toThrow();
    });
});
