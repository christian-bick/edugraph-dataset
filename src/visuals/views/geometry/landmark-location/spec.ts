import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'landmark-location',
    generalLabels: [Scope.MultipleFramesOfReference, Ability.SpatialInterpretation],
    compatibility: [requireTargetLabels('landmark-location', [Area.SpatialPosition, Scope.MultipleFramesOfReference, Ability.SpatialInterpretation])]
};

export const LandmarkLocationViewSchema = {} as const;
export type LandmarkLocationViewConfig = ConfigFromSchema<typeof LandmarkLocationViewSchema>;
