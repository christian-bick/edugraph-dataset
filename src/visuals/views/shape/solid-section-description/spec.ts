import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'solid-section-description',
    generalLabels: [Ability.SpatialInterpretation],
    compatibility: [requireTargetLabels('describe-section-of-solid', [
        Area.Plane, Area.IntersectionRelation, Ability.SpatialInterpretation
    ])]
};

export const SolidSectionDescriptionViewSchema = {} as const;
export type SolidSectionDescriptionViewConfig = ConfigFromSchema<typeof SolidSectionDescriptionViewSchema>;
