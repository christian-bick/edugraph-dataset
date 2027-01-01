import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.SpatialImagination, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'solid-motion-prediction',
    generalLabels: claims,
    compatibility: [requireTargetLabels('solid-motion-prediction', [Scope.ThreeDimensional, ...claims])]
};
export const SolidMotionPredictionViewSchema = {} as const;
export type SolidMotionPredictionViewConfig = ConfigFromSchema<typeof SolidMotionPredictionViewSchema>;
