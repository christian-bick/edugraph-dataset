import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {motionKinds, motionLabels, relations, relationLabels} from './profiles.ts';

const definingClaims = [Area.FunctionCorrespondence, Area.FunctionDomain, Area.FunctionCodomain,
    Area.Point, Area.Circle, Area.PerpendicularityRelation];
const requestedRelations = [Area.GeometricTransformations, Area.ProportionalScaling, Area.Line, Area.ParallelismRelation, Area.SymmetryRelation];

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
            ...requestedRelations.map(label => ({scope: 'target' as const, label}))
        ],
        predicate: context => {
            const selected = (label: string) => context.exact('generator', label);
            const requested = (label: string) => context.exact('target', label);
            const count = motionLabels.filter(selected).length;
            const dilation = selected(Area.Dilation);
            const scaling = selected(Area.ProportionalScaling);
            if (selected(Area.SymmetryRelation)) {
                return requested(Area.SymmetryRelation) && count === 1 && (selected(Area.Reflection) || selected(Area.Rotation));
            }
            if (scaling || (selected(Area.Line) && selected(Area.ParallelismRelation))) {
                return dilation && count === 1 && (scaling
                    ? requested(Area.ProportionalScaling)
                    : requested(Area.Line) && requested(Area.ParallelismRelation));
            }
            if (selected(Area.GeometricTransformations)) return requested(Area.GeometricTransformations) && count === 0;
            if (count === 0) return false;
            if (selected(Area.SimilarityRelation)) return dilation;
            if (selected(Area.CongruenceRelation)) return !dilation;
            const pointMap = selected(Area.OrderedCoordinatePair) || selected(Area.FunctionCorrespondence)
                || selected(Scope.TwoDimensional);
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
