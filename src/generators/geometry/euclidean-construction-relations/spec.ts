import {Area} from 'edugraph-ts';
import {selectExactLabelMap, selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const results = [
    [[Area.LineSegment, Area.CongruenceRelation], 'copy-segment'],
    [[Area.Angle, Area.CongruenceRelation], 'copy-angle'],
    [[Area.Line, Area.PerpendicularityRelation], 'perpendicular'],
    [[Area.ParallelismRelation, Area.Point, Area.Line], 'parallel'],
    [[Area.LineSegment, Area.PerpendicularBisectorTheorem, Area.PerpendicularityRelation], 'perpendicular-bisector'],
    [[Area.SegmentBisection, Area.LineSegment], 'segment-midpoint'],
    [[Area.AngleBisection, Area.Angle], 'angle-bisector'],
    [[Area.InscribedRegularPolygonConstruction, Area.EquilateralTriangle], 'inscribed-triangle'],
    [[Area.InscribedRegularPolygonConstruction, Area.Square], 'inscribed-square'],
    [[Area.InscribedRegularPolygonConstruction, Area.Hexagon], 'inscribed-hexagon'],
    [[Area.TriangleIncenterTheorem, Area.LocusIntersectionConstruction], 'incircle'],
    [[Area.TriangleCircumcenterTheorem, Area.LocusIntersectionConstruction], 'circumcircle'],
    [[Area.TangentRadiusRelation, Area.DiameterAngleTheorem, Area.LocusIntersectionConstruction], 'exterior-tangent']
] as const;
export const constructionKinds = results.map(([, kind]) => kind);
const methods = [
    [Area.StraightedgeAndCompassConstruction, 'straightedge-compass'],
    [Area.FoldingConstruction, 'fold']
] as const;
export const spec: GeneratorSpec = {
    generatorId: 'euclidean-construction-relations',
    generalLabels: [],
    compatibility: [
        {
            id: 'circle-loci-use-straightedge-and-compass',
            dependencies: [
                {scope: 'generator', label: Area.LocusIntersectionConstruction},
                {scope: 'generator', label: Area.FoldingConstruction}
            ],
            predicate: labels =>
                !(
                    labels.has('generator', Area.LocusIntersectionConstruction) &&
                    labels.has('generator', Area.FoldingConstruction)
                )
        }
    ]
};
export const EuclideanConstructionRelationsGeneratorSchema = {
    result: [
        [...new Set(results.flatMap<string>(([set]) => set))],
        selectExactLabelSetMap(results),
        results.map(([set]) => set)
    ],
    method: [methods.map(([area]) => area), selectExactLabelMap(methods)]
} as const;
export type EuclideanConstructionRelationsGeneratorConfig = ConfigFromSchema<
    typeof EuclideanConstructionRelationsGeneratorSchema
>;
