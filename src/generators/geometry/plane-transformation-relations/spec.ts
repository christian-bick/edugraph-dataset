import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const relations = [
    [[Area.Line], 'line'],
    [[Area.LineSegment, Area.MeasuringLength], 'segment'],
    [[Area.Angle], 'angle'],
    [[Area.ParallelismRelation], 'parallel'],
    [[Area.CongruenceRelation, Scope.TwoDimensional], 'congruence'],
    [[Area.OrderedCoordinatePair, Scope.TwoDimensional], 'coordinates'],
    [[Area.SimilarityRelation, Scope.TwoDimensional], 'similarity']
] as const;
const motionKinds = [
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

export const spec: GeneratorSpec = {
    generatorId: 'plane-transformation-relations',
    generalLabels: [],
    compatibility: [{
        id: 'plane-motion-evidences-configured-relation',
        dependencies: [...relationLabels, ...motionLabels].map(label => ({scope: 'generator' as const, label})),
        predicate: context => {
            const count = motionLabels.filter(label => context.exact('generator', label)).length;
            const dilation = context.exact('generator', Area.Dilation);
            if (context.exact('generator', Area.SimilarityRelation)) return dilation;
            if (context.exact('generator', Area.CongruenceRelation)) return !dilation;
            return count === 1 && (!dilation || context.exact('generator', Area.OrderedCoordinatePair));
        }
    }]
};

export const PlaneTransformationRelationsGeneratorSchema = {
    relation: [relationLabels, selectExactLabelSetMap(relations), relations.map(([labels]) => labels)],
    motionKinds: [motionLabels, selectExactLabelSetMap(motionKinds), motionKinds.map(([labels]) => labels)]
} as const;
export type PlaneTransformationRelationsGeneratorConfig =
    ConfigFromSchema<typeof PlaneTransformationRelationsGeneratorSchema>;
