import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.SpatialInterpretation, Ability.TextualArticulation];
export const spec: ViewSpec = {viewId: 'circle-relationship-description', generalLabels: claims,
    compatibility: [requireTargetLabels('describe-circle-diagram', claims)]};
export const CircleRelationshipDescriptionViewSchema = {} as const;
export type CircleRelationshipDescriptionViewConfig = ConfigFromSchema<typeof CircleRelationshipDescriptionViewSchema>;
