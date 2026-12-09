import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const periods = [[[], 'within-year'], [[Scope.FractionExponent], 'year']] as const;

export const spec: GeneratorSpec = {
    generatorId: 'exponential-function-forms',
    generalLabels: [Area.ExponentialExpressionDependence, Area.ExponentialRewriting, Area.ExponentLaws]
};

export const ExponentialFunctionFormsGeneratorSchema = {
    givenPeriod: [[Scope.FractionExponent], selectExactLabelSetMap(periods), periods.map(([labels]) => labels)]
} as const;
export type ExponentialFunctionFormsGeneratorConfig = ConfigFromSchema<typeof ExponentialFunctionFormsGeneratorSchema>;
