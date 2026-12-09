import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const relations = [
    [[Area.SystemOfEquations], 'representation'],
    [[Area.MatrixInverse, Area.SystemSolving, Area.LinearSystemSolutionSet], 'inverse-system']
] as const;
const choices = relations.map(([labels]) => labels);
export const spec: GeneratorSpec = {
    generatorId: 'matrix-linear-systems', generalLabels: [Area.MatrixSystemRepresentation, Scope.MultipleVariables]
};
export const MatrixLinearSystemsGeneratorSchema = {
    relation: [Array.from(new Set(choices.flat())), selectExactLabelSetMap(relations), choices]
} as const;
export type MatrixLinearSystemsGeneratorConfig = ConfigFromSchema<typeof MatrixLinearSystemsGeneratorSchema>;
