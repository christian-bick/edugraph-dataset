import {Ability, Area, Scope} from 'edugraph-ts';
import {ontologyNeutral} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {chooseMarkedNetSeamSlot} from '../polyhedral-net-folding.ts';
import {netConstructionEvidence} from '../polyhedral-net-view-policy.ts';

export const spec: ViewSpec = {
    viewId: 'solid-net-fold-prediction',
    generalLabels: [Scope.GeometricNet, Ability.SpatialImagination],
    compatibility: [
        requireTargetLabels('predict-folded-net-edge', [Area.ShapeDecomposition, Area.RectangularPrism,
            Scope.GeometricNet, Ability.SpatialImagination]),
        netConstructionEvidence
    ]
};

export const SolidNetFoldPredictionViewSchema = {
    markedSeam: ontologyNeutral(chooseMarkedNetSeamSlot)
} as const;
export type SolidNetFoldPredictionViewConfig = ConfigFromSchema<typeof SolidNetFoldPredictionViewSchema>;
