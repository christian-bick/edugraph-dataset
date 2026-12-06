import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const choices = [
    [[Area.OrderedCoordinatePair], 'paired'],
    [[Area.RegressionModel, Area.AffineExpressionDependence], 'linear-model'],
    [[Area.RegressionModel, Area.AffineExpressionDependence, Area.RegressionResidual], 'residuals'],
    [[Area.RegressionModel, Area.AffineExpressionDependence, Area.Equation], 'prediction'],
    [[Area.RegressionModel, Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm], 'parameters'],
    [[Area.QualitativeBivariateAssociation], 'qualitative-association']
] as const;
const alternatives = choices.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'bivariate-measurements',
    generalLabels: []
};

export const BivariateMeasurementsGeneratorSchema = {
    profile: [[...new Set(alternatives.flat())], selectExactLabelSetMap(choices), alternatives]
} as const;
export type BivariateMeasurementsGeneratorConfig = ConfigFromSchema<typeof BivariateMeasurementsGeneratorSchema>;
