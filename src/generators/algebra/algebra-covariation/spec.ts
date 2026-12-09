import {Area, Scope} from 'edugraph-ts';
import {hasAllLabels, selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const legacyRelations = [
    [[Area.AlgebraicModeling, Area.IndependentVariable, Area.DependentVariable], 'quantitative-origin'],
    [[Area.IndependentVariable, Area.DependentVariable], 'designated-dependency'],
    [[], 'numerical-correspondence']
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
        [Area.AlgebraicModeling, Area.IndependentVariable, Area.DependentVariable],
        selectExactLabelSetMap(legacyRelations),
        legacyRelations.map(([labels]) => labels)
    ],
    scaledLine: [[Area.AffineExpressionDependence, Scope.TwoVariables],
        hasAllLabels([Area.AffineExpressionDependence, Scope.TwoVariables])]
} as const;
export type AlgebraCovariationGeneratorConfig = ConfigFromSchema<typeof AlgebraCovariationGeneratorSchema>;
