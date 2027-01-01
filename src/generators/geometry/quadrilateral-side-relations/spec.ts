import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

const polygons = [
    [[Area.Parallelogram, Area.ParallelismRelation], 'parallelogram'],
    [[Area.Trapezoid, Area.ParallelismRelation], 'trapezoid'],
    [[Area.Kite], 'kite']
] as const;
const variants = polygons.map(([labels]) => labels);
const resolver = selectExactLabelSetMap(polygons);
const [parallelogram, trapezoid, kite] = polygons.map(([labels]) => labels);
const shape = withLabelChoices(resolver, {
    ...resolver.labelChoices,
    kind: 'alternatives',
    restrictions: [
        {whenAll: [Area.Parallelogram], alternatives: [parallelogram!]},
        {whenAll: [Area.Trapezoid], whenNone: [Area.Parallelogram], alternatives: [trapezoid!]},
        {whenAll: [Area.Kite], alternatives: [kite!]}
    ]
});

export const spec: GeneratorSpec = {
    generatorId: 'quadrilateral-side-relations',
    generalLabels: [Area.ShapeClassification, Scope.ShapeAttributes]
};
export const QuadrilateralSideRelationsGeneratorSchema = {
    family: [[...new Set(variants.flat())], shape, variants]
} as const;
export type QuadrilateralSideRelationsGeneratorConfig = ConfigFromSchema<typeof QuadrilateralSideRelationsGeneratorSchema>;
