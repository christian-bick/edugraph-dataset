import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.Triangle], 'correspondence'],
    [[Area.ASATriangleCongruence], 'asa'],
    [[Area.SASTriangleCongruence], 'sas'],
    [[Area.SSSTriangleCongruence], 'sss']
] as const;
export const TriangleCongruenceMotionRelationsGeneratorSchema = {
    criterion: [profiles.map(([labels]) => labels[0]), selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type TriangleCongruenceMotionRelationsGeneratorConfig = ConfigFromSchema<typeof TriangleCongruenceMotionRelationsGeneratorSchema>;
export const spec: GeneratorSpec = {
    generatorId: 'triangle-congruence-motion-relations', generalLabels: [Area.CongruenceRelation, Area.GeometricTransformations]
};
