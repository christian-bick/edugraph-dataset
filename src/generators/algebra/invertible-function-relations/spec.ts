import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.EquationSolving, Area.OneToOneFunction], 'attained-output'],
    [[Area.FunctionInversion, Area.AlgebraicExpression], 'inverse-expression'],
    [[Area.FunctionInversion, Area.FunctionComposition], 'composition'],
    [[Area.FunctionInversion], 'correspondence'],
    [[Area.FunctionDomain, Area.OneToOneFunction], 'branch'],
    [[Area.FunctionDomain, Area.FunctionMonotonicity, Area.FunctionInversion, Area.Sine], 'sine-branch'],
    [[Area.FunctionDomain, Area.FunctionMonotonicity, Area.FunctionInversion, Area.Cosine], 'cosine-branch'],
    [[Area.FunctionDomain, Area.FunctionMonotonicity, Area.FunctionInversion, Area.Tangent], 'tangent-branch']
] as const;
const functions = [Area.Sine, Area.Cosine, Area.Tangent];
export const spec: GeneratorSpec = {generatorId: 'invertible-function-relations', generalLabels: [],
    compatibility: [{id: 'preserve-inverse-family', dependencies: functions.flatMap(label => [
        {scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
    predicate: context => functions.every(label => context.exact('target', label) === context.exact('generator', label))}]};
export const InvertibleFunctionRelationsGeneratorSchema = {
    relation: [[...new Set(profiles.flatMap<string>(([labels]) => labels))], selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type InvertibleFunctionRelationsGeneratorConfig = ConfigFromSchema<typeof InvertibleFunctionRelationsGeneratorSchema>;
