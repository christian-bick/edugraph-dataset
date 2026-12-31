import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isPlaneGridResizingProblem} from '../../../types/problem-guards/plane-grid-resizing.ts';
import {PlaneGridResizingGenerator} from './generator.ts';
import {spec} from './spec.ts';

it.each([[Scope.IntegerNumbers, 2], [Scope.UnitFractions, 0.5]] as const)(
    'supplies a complete resizing for the selected %s factor profile', (numberKind, factor) => {
        const areas = [Area.ShapeResizingConservation, Area.ProportionalScaling];
        expect(spec.generalLabels).toEqual(expect.arrayContaining(areas));
        setSeed(12);
        const stub = generateWithLabels(new PlaneGridResizingGenerator(), [...areas, numberKind]);
        expect(stub?.data.factor).toBe(factor);
        expect(stub?.labels).toEqual([numberKind]);
        expect(isPlaneGridResizingProblem(stub?.data)).toBe(true);
    }
);
