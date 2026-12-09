import {Area} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';

export const GEOMETRY_PRIMITIVE_LABELS = [
    Area.Point,
    Area.Line,
    Area.LineSegment,
    Area.Ray,
    Area.RightAngle,
    Area.AcuteAngle,
    Area.ObtuseAngle,
    Area.PerpendicularityRelation,
    Area.ParallelismRelation
] as const;

const profiles = [
    ...GEOMETRY_PRIMITIVE_LABELS.map(label => [[label], label, 1] as const),
    [[Area.Angle, Area.Ray, Area.Point], 'angle-rays', 1],
    [[Area.Circle, Area.Point], 'circle-locus', 1],
    [[Area.PerpendicularityRelation, Area.Line, Area.RightAngle], 'perpendicular-incidence', 1],
    [[Area.ParallelismRelation, Area.Line, Area.Plane], 'coplanar-lines', 1],
    [[Area.LineSegment, Area.Line, Area.Point], 'segment-endpoints', 1]
] as const;
const labels = [...new Set(profiles.flatMap<string>(([set]) => set))];
const primitiveChoice = selectWeightedLabelSetMap(profiles, {restrictions: GEOMETRY_PRIMITIVE_LABELS.map(label => ({
    whenAll: [label], whenNone: labels.filter(other => other !== label), relation: 'exact' as const, alternatives: [[label]]
}))});

export const spec: GeneratorSpec = {
    generatorId: 'geometry-primitives',
    generalLabels: []
};

export const GeometryPrimitivesGeneratorSchema = {
    primitive: [labels, primitiveChoice, profiles.map(([set]) => set)]
} as const;

export type GeometryPrimitivesGeneratorConfig = ConfigFromSchema<
    typeof GeometryPrimitivesGeneratorSchema
>;
