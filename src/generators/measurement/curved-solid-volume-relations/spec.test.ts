import {Area} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {CurvedSolidVolumeRelationsGenerator} from './generator.ts';

describe('CurvedSolidVolumeRelations capabilities', () => {
    it.each([[Area.Cone, 'cone'], [Area.Cylinder, 'cylinder'], [Area.Sphere, 'sphere']])(
        'preserves the requested curved solid %s', (solid, expected) => {
            const resolved = generateWithLabels(new CurvedSolidVolumeRelationsGenerator(), [
                Area.VolumeCalculation, Area.Pi, Area.Equation, solid
            ]);
            expect(resolved?.data.solid).toBe(expected);
        }
    );
});
