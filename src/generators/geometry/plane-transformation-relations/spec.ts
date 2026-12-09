import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const relations = [
    [[Area.Line], 'line'],
    [[Area.LineSegment, Area.MeasuringLength], 'segment'],
    [[Area.Line, Area.ParallelismRelation], 'dilation-lines'],
    [[Area.LineSegment, Area.MeasuringLength, Area.ProportionalScaling], 'dilation-segments'],
    [[Area.Angle], 'angle'],
    [[Area.ParallelismRelation], 'parallel'],
    [[Area.CongruenceRelation, Scope.TwoDimensional], 'congruence'],
    [[Area.CongruenceRelation, Area.GeometricTransformations, Scope.TwoDimensional], 'congruence-decision'],
    [[Area.GeometricTransformations, Scope.TwoDimensional], 'coordinates'],
    [[Area.OrderedCoordinatePair, Scope.TwoDimensional], 'coordinates'],
    [[Scope.TwoDimensional], 'coordinates'],
    [[Area.FunctionCorrespondence, Area.FunctionDomain, Area.FunctionCodomain, Scope.TwoDimensional], 'coordinates'],
    [[Area.Point, Area.Angle, Area.Circle], 'coordinates'],
    [[Area.PerpendicularityRelation, Area.LineSegment], 'coordinates'],
    [[Area.ParallelismRelation, Area.LineSegment], 'coordinates'],
    [[Area.SimilarityRelation, Scope.TwoDimensional], 'similarity']
] as const;
const motionKinds = [
    [[], 'concealed'],
    [[Area.Rotation], ['rotation']],
    [[Area.Reflection], ['reflection']],
    [[Area.Translation], ['translation']],
    [[Area.Rotation, Area.Reflection, Area.Translation], ['rotation', 'reflection', 'translation']],
    [[Area.Dilation], ['dilation']],
    [[Area.Dilation, Area.Rotation], ['dilation', 'rotation']],
    [[Area.Dilation, Area.Reflection], ['dilation', 'reflection']],
    [[Area.Dilation, Area.Translation], ['dilation', 'translation']],
    [[Area.Dilation, Area.Rotation, Area.Reflection, Area.Translation], ['dilation', 'rotation', 'reflection', 'translation']]
] as const;
const relationLabels = [...new Set(relations.flatMap(([labels]) => [...labels]))];
const motionLabels = [Area.Rotation, Area.Reflection, Area.Translation, Area.Dilation] as const;
const definingClaims = [Area.FunctionCorrespondence, Area.FunctionDomain, Area.FunctionCodomain,
    Area.Point, Area.Circle, Area.PerpendicularityRelation];

export const spec: GeneratorSpec = {
    generatorId: 'plane-transformation-relations',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-new-plane-map-claims',
        dependencies: definingClaims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => definingClaims.every(label =>
            !context.exact('generator', label) || context.exact('target', label))
    }, {
        id: 'plane-motion-evidences-configured-relation',
        dependencies: [
            ...[...relationLabels, ...motionLabels].map(label => ({scope: 'generator' as const, label})),
            ...[Area.GeometricTransformations,Area.ProportionalScaling,Area.Line,Area.ParallelismRelation].map(label=>({scope:'target' as const,label}))
        ],
        predicate: context => {
            const count = motionLabels.filter(label => context.exact('generator', label)).length;
            const dilation = context.exact('generator', Area.Dilation);
            if ((context.exact('generator', Area.Line) && context.exact('generator', Area.ParallelismRelation))
                || context.exact('generator',Area.ProportionalScaling)) {
                return dilation && count===1 && (context.exact('generator',Area.ProportionalScaling)
                    ? context.exact('target',Area.ProportionalScaling)
                    : context.exact('target',Area.Line) && context.exact('target',Area.ParallelismRelation));
            }
            if (context.exact('generator', Area.GeometricTransformations)) {
                return context.exact('target', Area.GeometricTransformations) && count === 0;
            }
            if (count === 0) return false;
            if (context.exact('generator', Area.SimilarityRelation)) return dilation;
            if (context.exact('generator', Area.CongruenceRelation)) return !dilation;
            const pointMap = context.exact('generator', Area.OrderedCoordinatePair)
                || context.exact('generator', Area.FunctionCorrespondence)
                || context.exact('generator', Scope.TwoDimensional);
            return count === 1 && (!dilation || pointMap);
        }
    }]
};

export const PlaneTransformationRelationsGeneratorSchema = {
    relation: [relationLabels, selectExactLabelSetMap(relations), relations.map(([labels]) => labels)],
    motionKinds: [motionLabels, selectExactLabelSetMap(motionKinds), motionKinds.map(([labels]) => labels)]
} as const;
export type PlaneTransformationRelationsGeneratorConfig =
    ConfigFromSchema<typeof PlaneTransformationRelationsGeneratorSchema>;
