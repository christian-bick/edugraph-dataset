import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const alternatives = [
    [[Area.TriangleAngleSum], 'angle-sum'],
    [[Area.TriangleExteriorAngleTheorem], 'exterior-angle'],
    [[Area.ParallelTransversalAngleTheorem], 'parallel-transversal'],
    [[Area.AATriangleSimilarity], 'aa'],
    [[Area.AATriangleSimilarity, Area.Dilation], 'aa-transformation'],
    [[Area.TriangleProportionalityTheorem, Area.AATriangleSimilarity], 'parallel-section'],
    [[Area.TriangleProportionalityTheorem, Area.SASTriangleSimilarity], 'proportional-section'],
    [[Area.Line, Area.ParallelismRelation, Area.ParallelTransversalAngleTheorem], 'parallel-converse'],
    [[Area.Line, Area.PerpendicularityRelation, Area.RightAngle], 'perpendicular-lines']
] as const;
const labels = [...new Set(alternatives.flatMap(([capabilities]) => [...capabilities]))];
export const spec: GeneratorSpec = {
    generatorId: 'plane-angle-theorem-relations',
    generalLabels: [],
    compatibility: [{
        id: 'retain-requested-similarity-proof-configuration',
        dependencies: [Area.Dilation, Area.TriangleProportionalityTheorem].flatMap(label =>
            [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => [Area.Dilation, Area.TriangleProportionalityTheorem].every(label =>
            context.exact('target', label) === context.exact('generator', label))
    }]
};
export const PlaneAngleTheoremRelationsGeneratorSchema = {
    theorem: [labels, selectExactLabelSetMap(alternatives), alternatives.map(([capabilities]) => capabilities)]
} as const;
export type PlaneAngleTheoremRelationsGeneratorConfig = ConfigFromSchema<typeof PlaneAngleTheoremRelationsGeneratorSchema>;
