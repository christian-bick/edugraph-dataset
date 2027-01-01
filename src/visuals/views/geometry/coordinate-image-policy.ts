import {Area, Scope} from 'edugraph-ts';
import type {ViewCompatibilityRule} from '../../../types/compatibility.ts';

const otherRelations = [Area.SimilarityRelation, Area.CongruenceRelation];

export const coordinateTriangleEvidence: ViewCompatibilityRule = {
    id: 'plain-coordinate-triangle-image',
    dependencies: [Scope.TwoDimensional, ...otherRelations].map(label => ({scope: 'generator' as const, label})),
    predicate: labels => labels.exact('generator', Scope.TwoDimensional)
        && otherRelations.every(label => !labels.exact('generator', label))
};
