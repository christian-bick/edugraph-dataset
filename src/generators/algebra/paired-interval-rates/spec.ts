import {Area} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'paired-interval-rates',
    generalLabels: [Area.NumericFunction, Area.AffineExpressionDependence, Area.AverageRateOfChange]
};
const profiles = [[Area.QuadraticExpressionDependence, 'quadratic'], [Area.InverseProportionalDependence, 'inverse']] as const;
export const PairedIntervalRatesGeneratorSchema = {
    comparison: [profiles.map(([label]) => label), selectExactLabelMap(profiles), profiles.map(([label]) => [label])]
} as const;
export type PairedIntervalRatesGeneratorConfig = ConfigFromSchema<typeof PairedIntervalRatesGeneratorSchema>;
