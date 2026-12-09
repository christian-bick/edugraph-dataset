import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const choices = [
    [[Area.OrderedCoordinatePair], 'paired'],
    [[Area.RegressionModel, Area.AffineExpressionDependence], 'linear-model'],
    [[Area.RegressionModel, Area.AffineExpressionDependence, Area.Equation], 'prediction'],
    [[Area.RegressionModel, Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm], 'parameters'],
    [[Area.RegressionModel, Area.AffineExpressionDependence, Area.ExponentialExpressionDependence], 'compare-families'],
    [[Area.RegressionModel, Area.AffineExpressionDependence, Area.ParameterEstimation], 'fit-affine'],
    [[Area.RegressionModel, Area.ExponentialExpressionDependence, Area.ParameterEstimation], 'fit-exponential'],
    [[Area.RegressionModel, Area.ExponentialExpressionDependence, Area.Equation], 'predict-exponential'],
    [[Area.RegressionModel, Area.AffineExpressionDependence, Area.PearsonCorrelation], 'correlation']
] as const;
const alternatives = choices.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'bivariate-measurements',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-requested-statistical-model',
        dependencies: [Area.ParameterEstimation, Area.PearsonCorrelation, Area.AffineExpressionDependence, Area.ExponentialExpressionDependence].flatMap(label =>
            [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => [Area.ParameterEstimation, Area.PearsonCorrelation, Area.AffineExpressionDependence, Area.ExponentialExpressionDependence].every(label =>
            context.exact('target', label) === context.exact('generator', label))
    }]
};

export const BivariateMeasurementsGeneratorSchema = {
    profile: [[...new Set(alternatives.flat())], selectExactLabelSetMap(choices), alternatives]
} as const;
export type BivariateMeasurementsGeneratorConfig = ConfigFromSchema<typeof BivariateMeasurementsGeneratorSchema>;
