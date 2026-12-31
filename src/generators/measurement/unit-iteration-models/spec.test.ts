import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {UnitIterationModelsGeneratorSchema} from './spec.ts';

it.each([
    [[Area.MeasuringLength, Scope.SegmentScale, Scope.CentimeterScale], 'length'],
    [[Area.AreaCalculation, Area.Square, Scope.TileScale, Scope.SquareCentimeterScale], 'area'],
    [[Area.MeasuringVolume, Area.Cube, Scope.CubeScale, Scope.CubicCentimeterScale], 'volume']
] as const)('resolves standard scale for %s', (labels, dimension) => {
    expect(extractConfig(UnitIterationModelsGeneratorSchema, [...labels]).config).toEqual({dimension});
});
