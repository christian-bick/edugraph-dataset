import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const dimensions = [
    [[Area.MeasuringLength, Scope.SegmentScale, Scope.CentimeterScale], 'length'],
    [[Area.AreaCalculation, Area.Square, Scope.TileScale, Scope.SquareCentimeterScale], 'area'],
    [[Area.MeasuringVolume, Area.Cube, Scope.CubeScale, Scope.CubicCentimeterScale], 'volume']
] as const;
const choices = dimensions.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'unit-iteration-models',
    generalLabels: [Area.Iteration, Area.UnitScaleRelation, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero, Scope.NumbersSmaller1000, Scope.Base10, Scope.MultipleFramesOfReference]
};

export const UnitIterationModelsGeneratorSchema = {
    dimension: [[...new Set(choices.flat())], selectExactLabelSetMap(dimensions), choices]
} as const;
export type UnitIterationModelsGeneratorConfig = ConfigFromSchema<typeof UnitIterationModelsGeneratorSchema>;
