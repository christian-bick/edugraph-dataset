import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
const profiles = [
    [[Area.NumericFunction, Area.QuadraticExpressionDependence, Area.FunctionExtrema], 'maximum'],
    [[Area.NumericFunction, Area.PolynomialExpressionDependence, Area.FunctionZeros], 'zeros'],
    [[Area.NumericFunction, Area.ExponentialExpressionDependence, Area.FunctionMonotonicity], 'monotonicity'],
    [[Area.NumericFunction, Area.RationalExpressionDependence, Area.FunctionAsymptotes], 'asymptotes'],
    [[Area.TrigonometricFunction, Area.FunctionPeriodicity], 'period']
] as const;
const alternatives = profiles.map(([labels]) => labels),
    claims = [...new Set(alternatives.flat())];
const families = [
    Area.QuadraticExpressionDependence,
    Area.PolynomialExpressionDependence,
    Area.ExponentialExpressionDependence,
    Area.RationalExpressionDependence,
    Area.TrigonometricFunction
];
export const spec: GeneratorSpec = {
    generatorId: 'function-family-comparison-pairs',
    generalLabels: [],
    compatibility: [
        {
            id: 'compare-requested-function-family',
            dependencies: families.flatMap(label => [
                {scope: 'target' as const, label},
                {scope: 'generator' as const, label}
            ]),
            predicate: c => families.every(label => !c.exact('generator', label) || c.exact('target', label))
        }
    ]
};
export const FunctionFamilyComparisonPairsGeneratorSchema = {
    property: [claims, selectExactLabelSetMap(profiles), alternatives]
} as const;
export type FunctionFamilyComparisonPairsGeneratorConfig = ConfigFromSchema<
    typeof FunctionFamilyComparisonPairsGeneratorSchema
>;
