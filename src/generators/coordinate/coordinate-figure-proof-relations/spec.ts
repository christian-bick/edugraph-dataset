import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.Rectangle, Area.CoordinateDistance], 'rectangle'],
    [[Area.Circle, Area.CoordinateDistance], 'circle'],
    [[Area.Parallelogram, Area.MidpointCalculation], 'parallelogram']
] as const;
export const spec: GeneratorSpec = {
    generatorId: 'coordinate-figure-proof-relations',
    generalLabels: [Scope.CartesianCoordinateSystem]
};
export const CoordinateFigureProofRelationsGeneratorSchema = {
    figure: [
        [...new Set(profiles.flatMap<string>(([set]) => set))],
        selectExactLabelSetMap(profiles),
        profiles.map(([set]) => set)
    ]
} as const;
export type CoordinateFigureProofRelationsGeneratorConfig = ConfigFromSchema<
    typeof CoordinateFigureProofRelationsGeneratorSchema
>;
