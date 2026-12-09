import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const alternatives = [
    [[Area.VerticalAngles], 'vertical-angles'],
    [[Area.PerpendicularBisectorTheorem], 'bisector-locus'],
    [[Area.IsoscelesTriangleTheorem], 'isosceles-base-angles'],
    [[Area.TriangleMidsegmentTheorem], 'triangle-midsegment'],
    [[Area.TriangleCentroidTheorem], 'median-concurrency'],
    [[Area.ParallelogramOppositeSidesAndAngles, Area.LineSegment], 'opposite-sides'],
    [[Area.ParallelogramOppositeSidesAndAngles, Area.Angle], 'opposite-angles'],
    [[Area.ParallelogramDiagonalCriterion], 'diagonal-bisection'],
    [[Area.RectangleDiagonalCriterion], 'rectangle-diagonals']
] as const;
const choices = alternatives.map(([labels]) => labels);
const claims = [...new Set(choices.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'euclidean-theorem-relations', generalLabels: [],
    compatibility: [{
        id: 'retain-euclidean-theorem-claim',
        dependencies: claims.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const EuclideanTheoremRelationsGeneratorSchema = {
    theorem: [claims, selectExactLabelSetMap(alternatives), choices]
} as const;
export type EuclideanTheoremRelationsGeneratorConfig = ConfigFromSchema<typeof EuclideanTheoremRelationsGeneratorSchema>;
