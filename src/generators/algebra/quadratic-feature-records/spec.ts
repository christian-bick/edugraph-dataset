import {Area} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'quadratic-feature-records',
    generalLabels: [Area.NumericFunction, Area.QuadraticExpressionDependence]
};
const profiles = [[Area.FunctionExtrema, 'extremum'], [Area.FunctionZeros, 'zeros']] as const;
export const QuadraticFeatureRecordsGeneratorSchema = {
    feature: [profiles.map(([label]) => label), selectExactLabelMap(profiles), profiles.map(([label]) => [label])]
} as const;
export type QuadraticFeatureRecordsGeneratorConfig = ConfigFromSchema<typeof QuadraticFeatureRecordsGeneratorSchema>;
