import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.EquationSolving, Area.OneToOneFunction], 'attained-output'],
    [[Area.FunctionInversion, Area.AlgebraicExpression], 'inverse-expression'],
    [[Area.FunctionInversion, Area.FunctionComposition], 'composition'],
    [[Area.FunctionInversion], 'correspondence'],
    [[Area.FunctionDomain, Area.OneToOneFunction], 'branch']
] as const;
export const spec: GeneratorSpec = {generatorId: 'invertible-function-relations', generalLabels: []};
export const InvertibleFunctionRelationsGeneratorSchema = {
    relation: [[...new Set(profiles.flatMap<string>(([labels]) => labels))], selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type InvertibleFunctionRelationsGeneratorConfig = ConfigFromSchema<typeof InvertibleFunctionRelationsGeneratorSchema>;
