import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [[Scope.TwoDimensional, 2], [Scope.ThreeDimensional, 3]] as const;
export const spec: GeneratorSpec = {generatorId: 'vector-dependence-pairs', generalLabels: [
    Area.VectorComponents, Area.ScalarVectorMultiplication, Area.LinearIndependence
]};
export const VectorDependencePairsGeneratorSchema = {
    dimension: [profiles.map(([label]) => label), selectExactLabelMap(profiles), profiles.map(([label]) => [label])]
} as const;
export type VectorDependencePairsGeneratorConfig = ConfigFromSchema<typeof VectorDependencePairsGeneratorSchema>;
