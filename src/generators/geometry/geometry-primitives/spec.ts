import {Area} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';
import {linePositionProfiles} from './line-positions.ts';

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
const allProfiles = [...profiles, ...linePositionProfiles.map(([set, profile]) => [set, profile, 1] as const)];
const labels = [...new Set(allProfiles.flatMap<string>(([set]) => set))];
const primitiveChoice = selectWeightedLabelSetMap(allProfiles, {restrictions: GEOMETRY_PRIMITIVE_LABELS.map(label => ({
    whenAll: [label], whenNone: labels.filter(other => other !== label), relation: 'exact' as const, alternatives: [[label]]
}))});

const lineEvidence = [Area.Line, Area.Plane, Area.RightAngle, Area.ParallelismRelation, Area.PerpendicularityRelation, Area.IntersectionRelation];

export const spec: GeneratorSpec = {
    generatorId: 'geometry-primitives',
    generalLabels: [],
    compatibility: [{
        id: 'named-line-position-request',
        dependencies: lineEvidence.flatMap(label => [{scope: 'generator' as const, label}, {scope: 'target' as const, label}]),
        predicate: context => {
            const exact = (label: string) => context.exact('generator', label);
            return exact(Area.Plane) || exact(Area.RightAngle)
                || linePositionProfiles.every(([pair]) =>
                    !pair.every(exact) || pair.every(label => context.exact('target', label)));
        }
    }]
};


export const GeometryPrimitivesGeneratorSchema = {
    primitive: [labels, primitiveChoice, profiles.map(([set]) => set)]
} as const;

export type GeometryPrimitivesGeneratorConfig = ConfigFromSchema<
    typeof GeometryPrimitivesGeneratorSchema
>;
