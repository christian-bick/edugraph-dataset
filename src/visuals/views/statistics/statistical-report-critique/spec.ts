import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'statistical-report-critique',
    generalLabels: [Scope.ObservedDataEvidence, Ability.PlausibilityEvaluation],
    compatibility: [
        requireTargetLabels('statistical-report-critique', [Scope.ObservedDataEvidence, Ability.PlausibilityEvaluation])
    ]
};
export const StatisticalReportCritiqueViewSchema = {} as const;
export type StatisticalReportCritiqueViewConfig = ConfigFromSchema<typeof StatisticalReportCritiqueViewSchema>;
