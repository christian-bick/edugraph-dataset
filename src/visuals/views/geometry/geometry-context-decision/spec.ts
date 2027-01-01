import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.TextualReception, Ability.DeductiveReasoning, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'geometry-context-decision',
    generalLabels: claims,
    compatibility: [requireTargetLabels('geometry-context-decision', [Area.GeometricIdealization, ...claims])]
};
export const GeometryContextDecisionViewSchema = {} as const;
export type GeometryContextDecisionViewConfig = ConfigFromSchema<typeof GeometryContextDecisionViewSchema>;
