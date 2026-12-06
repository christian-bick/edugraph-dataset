import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const choices = [
    [[Area.TriangleInequality, Area.SSSTriangleCongruence], 'sss'],
    [[Area.TriangleAngleSum], 'aaa'],
    [[Area.SASTriangleCongruence], 'sas'],
    [[Area.ASATriangleCongruence], 'asa'],
    [[Area.TriangleAngleSum, Area.ASATriangleCongruence], 'aas'],
    [[Area.IntersectionRelation], 'ssa']
] as const;
const labels = [Area.TriangleInequality, Area.SSSTriangleCongruence, Area.TriangleAngleSum, Area.SASTriangleCongruence,
    Area.ASATriangleCongruence, Area.IntersectionRelation] as const;

export const spec: GeneratorSpec = {
    generatorId: 'triangle-determination-geometry',
    generalLabels: [Area.Triangle, Area.CongruenceRelation, Area.SolutionSet]
};
export const TriangleDeterminationGeometryGeneratorSchema = {
    criterion: [labels, selectExactLabelSetMap(choices), choices.map(([bundle]) => bundle)]
} as const;
export type TriangleDeterminationGeometryGeneratorConfig = ConfigFromSchema<typeof TriangleDeterminationGeometryGeneratorSchema>;
