import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'shape-model-dissection',
    generalLabels: [Area.ShapeDecomposition, Scope.ShapeAttributes]
};

const profiles = [
    [[Scope.TwoDimensional], 'tiles'],
    [[Scope.ThreeDimensional, Area.Cube], 'cubes'],
    [[Scope.ThreeDimensional, Area.RectangularPrism], 'boundary']
] as const;

const choices = profiles.map(([labels]) => labels);
// A cube also satisfies an explicitly conjoined rectangular-prism request.
const resolveModel = selectExactLabelSetMap([
    ...profiles, [[Scope.ThreeDimensional, Area.Cube, Area.RectangularPrism], 'cubes']
] as const);
export const ShapeModelDissectionGeneratorSchema = {
    model: [[...new Set(choices.flat())], resolveModel, choices]
} as const;

export type ShapeModelDissectionGeneratorConfig = ConfigFromSchema<typeof ShapeModelDissectionGeneratorSchema>;
