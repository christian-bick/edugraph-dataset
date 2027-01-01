import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const arrangements = [
    [[Area.Circle, Area.Line], 'line-circle'],
    [[Area.Circle], 'two-circles']
] as const;
const bundles = arrangements.map(([labels]) => labels);
export const spec: GeneratorSpec = {
    generatorId: 'locus-intersection-constraints',
    generalLabels: [Area.LocusIntersectionConstruction, Area.IntersectionRelation, Area.SolutionSet]
};
export const LocusIntersectionConstraintsGeneratorSchema = {
    arrangement: [[Area.Circle, Area.Line], selectExactLabelSetMap(arrangements), bundles]
} as const;
export type LocusIntersectionConstraintsGeneratorConfig = ConfigFromSchema<typeof LocusIntersectionConstraintsGeneratorSchema>;
