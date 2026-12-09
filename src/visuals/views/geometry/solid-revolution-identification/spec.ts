import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'solid-revolution-identification',
    generalLabels: [Ability.SpatialInterpretation],
    compatibility: [requireTargetLabels('solid-revolution-identification', [
        Area.SolidOfRevolution, Area.Rotation, Ability.SpatialInterpretation
    ])]
};
export const SolidRevolutionIdentificationViewSchema = {} as const;
export type SolidRevolutionIdentificationViewConfig = ConfigFromSchema<typeof SolidRevolutionIdentificationViewSchema>;
