import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.SimilarityRelation, Area.RightTriangle], 'similar-triangles'],
    [[Area.DirectProportionalDependence], 'through-origin'],
    [[Area.AffineExpressionDependence, Area.ConstantTerm], 'with-intercept']
] as const;
const profileLabels = profiles.flatMap(([labels]) => [...labels]);

export const spec: GeneratorSpec = {
    generatorId: 'slope-triangle-configurations',
    generalLabels: [Area.Slope]
};
export const SlopeTriangleConfigurationsGeneratorSchema = {
    profile: [profileLabels, selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type SlopeTriangleConfigurationsGeneratorConfig = ConfigFromSchema<typeof SlopeTriangleConfigurationsGeneratorSchema>;
