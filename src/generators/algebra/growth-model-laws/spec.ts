import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const affine = [Area.AffineExpressionDependence, Area.AverageRateOfChange] as const;
const exponential = Area.ExponentialExpressionDependence;
const numeric = [Area.NumericFunction, exponential] as const;
const profiles = [
    [affine, 'affine'],
    [[exponential], 'exponential'],
    [[exponential, Area.ExponentLaws], 'exponential'],
    [numeric, 'exponential'],
    [[...numeric, Area.FunctionValueAtZero, Area.Coefficient, Area.PowerBase], 'exponential'],
    [[...numeric, Area.AlgebraicModeling, Area.Equation, Area.IndependentVariable, Area.DependentVariable], 'exponential'],
    [[exponential, Area.Equation, Scope.TwoVariables], 'exponential'],
    [[exponential, Area.AlgebraicModeling, Area.Equation, Area.EquationSolving, Scope.SingleVariable], 'exponential']
] as const;
const labels = profiles.map(([variant]) => variant);

const exactClaims = [Area.AffineExpressionDependence, exponential, Area.AlgebraicModeling,
    Area.EquationSolving, Area.ExponentLaws, Area.FunctionValueAtZero, Area.Equation];
export const spec: GeneratorSpec = {
    generatorId: 'growth-model-laws',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-growth-family',
        dependencies: exactClaims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => exactClaims.every(label =>
            context.exact('target', label) === context.exact('generator', label))
    }]
};
export const GrowthModelLawsGeneratorSchema = {
    family: [[...new Set(labels.flat())], selectExactLabelSetMap(profiles), labels]
} as const;
export type GrowthModelLawsGeneratorConfig = ConfigFromSchema<typeof GrowthModelLawsGeneratorSchema>;
