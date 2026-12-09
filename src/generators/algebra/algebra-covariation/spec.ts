import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const relations = [
    [[Area.AlgebraicModeling, Area.IndependentVariable, Area.DependentVariable], 'quantitative-origin'],
    [[Area.IndependentVariable, Area.DependentVariable], 'designated-dependency'],
    [[], 'numerical-correspondence'],
    [[Area.AffineExpressionDependence, Scope.TwoVariables], 'full-domain-correspondence']
] as const;
export const spec: GeneratorSpec = {
    generatorId: 'algebra-covariation',
    generalLabels: [Area.NumericFunction, Area.Equation],
    compatibility: [{
        id: 'scaled-line-claims-only-for-graphing',
        dependencies: [{scope: 'generator', label: Area.AffineExpressionDependence},
            {scope: 'target', label: Area.LineGraphing}, {scope: 'target', label: Scope.TwoVariables}],
        predicate: labels => !labels.exact('generator', Area.AffineExpressionDependence)
            || (labels.exact('target', Area.LineGraphing) && labels.exact('target', Scope.TwoVariables))
    }]
};
export const AlgebraCovariationGeneratorSchema = {
    relations: [
        [...new Set(relations.flatMap(([labels]) => [...labels]))],
        selectExactLabelSetMap(relations),
        relations.map(([labels]) => labels)
    ]
} as const;
export type AlgebraCovariationGeneratorConfig = ConfigFromSchema<typeof AlgebraCovariationGeneratorSchema>;
