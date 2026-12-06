import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'bivariate-residual-assessment',
    generalLabels: [Area.RegressionModel, Area.AffineExpressionDependence, Area.RegressionResidual]
};

export const BivariateResidualAssessmentGeneratorSchema = {} as const;
export type BivariateResidualAssessmentGeneratorConfig = ConfigFromSchema<typeof BivariateResidualAssessmentGeneratorSchema>;
