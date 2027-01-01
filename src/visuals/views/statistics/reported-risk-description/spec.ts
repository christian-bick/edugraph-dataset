import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.ProbabilityRepresentation, Ability.TextualReception, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'reported-risk-description',
    generalLabels: claims,
    compatibility: [requireTargetLabels('interpret-a-reported-chance-in-context', [Area.ProbabilityEvent, ...claims])]
};
export const ReportedRiskDescriptionViewSchema = {} as const;
export type ReportedRiskDescriptionViewConfig = ConfigFromSchema<typeof ReportedRiskDescriptionViewSchema>;
