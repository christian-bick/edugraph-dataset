import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const choices = [
    [[Area.AffineExpressionDependence, Area.Equation], 'affine'],
    [[Area.AverageRateOfChange], 'quadratic'],
    [[Area.FunctionMonotonicity, Area.FunctionSlope], 'piecewise'],
    [[Area.FunctionDomain, Area.FunctionNotation, Area.NumericSubstitution], 'lookup'],
    [[Area.FunctionDomain, Area.FunctionNotation], 'lookup'],
    [[Area.FunctionNotation], 'notation-context'],
    [[Area.FunctionDomain], 'context-domain'],
    [[Area.EvenFunctionSymmetry], 'even'],
    [[Area.OddFunctionSymmetry], 'odd']
] as const;
const alternatives = choices.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'function-graphs',
    generalLabels: [Area.NumericFunction],
    compatibility: [{
        id: 'preserve-high-school-graph-evidence',
        dependencies: [Area.FunctionDomain, Area.FunctionNotation, Area.NumericSubstitution,
            Area.EvenFunctionSymmetry, Area.OddFunctionSymmetry].flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => [Area.FunctionDomain, Area.FunctionNotation, Area.NumericSubstitution,
            Area.EvenFunctionSymmetry, Area.OddFunctionSymmetry].every(label =>
            context.exact('target', label) === context.exact('generator', label))
    }]
};

export const FunctionGraphsGeneratorSchema = {
    relation: [[...new Set(alternatives.flat())], selectExactLabelSetMap(choices), alternatives]
} as const;
export type FunctionGraphsGeneratorConfig = ConfigFromSchema<typeof FunctionGraphsGeneratorSchema>;
