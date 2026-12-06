import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const legacyRelations = [
    [[Area.AlgebraicModeling, Area.IndependentVariable, Area.DependentVariable], 'quantitative-origin'],
    [[Area.IndependentVariable, Area.DependentVariable], 'designated-dependency'],
    [[], 'numerical-correspondence']
] as const;
const parameterLabels = [Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm] as const;
const signedRelations = [
    [[Area.AffineExpressionDependence, Area.AlgebraicModeling, Area.IndependentVariable, Area.DependentVariable], 'signed-model'],
    [parameterLabels, 'signed-parameters']
] as const;
const profiles = [...legacyRelations, ...signedRelations] as const;
const alternatives = profiles.map(([labels]) => labels);

export type LegacyCovariationRelation = typeof legacyRelations[number][1];
export const spec: GeneratorSpec = {
    generatorId: 'algebra-covariation',
    generalLabels: [Area.NumericFunction, Area.Equation],
    compatibility: [{
        id: 'preserve-legacy-affine-profile',
        dependencies: [
            {scope: 'target', label: Area.AffineExpressionDependence},
            {scope: 'generator', label: Area.AffineExpressionDependence}
        ],
        predicate: labels => labels.exact('generator', Area.AffineExpressionDependence)
            === labels.exact('target', Area.AffineExpressionDependence)
    }]
};
export const AlgebraCovariationGeneratorSchema = {
    relations: [
        [...new Set(alternatives.flat())],
        selectExactLabelSetMap(profiles),
        alternatives
    ]
} as const;
export type AlgebraCovariationGeneratorConfig = ConfigFromSchema<typeof AlgebraCovariationGeneratorSchema>;
