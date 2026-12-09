import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
export const spec: ViewSpec = {
    viewId: 'spatial-section-description',
    generalLabels: [Ability.SpatialInterpretation],
    compatibility: [
        requireTargetLabels('describe-spatial-section', [
            Area.Plane,
            Area.IntersectionRelation,
            Ability.SpatialInterpretation
        ])
    ]
};
export const SpatialSectionDescriptionViewSchema = {} as const;
export type SpatialSectionDescriptionViewConfig = ConfigFromSchema<typeof SpatialSectionDescriptionViewSchema>;
