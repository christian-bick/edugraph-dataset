import {Ability, Area, Scope} from 'edugraph-ts';
import {rejectTargetLabels, requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {twoStageRepresentation} from '../two-stage-view-profiles.ts';

const claims = [Ability.VisualReception, Ability.ProcedureExecution];
export const spec: ViewSpec = {
    viewId: 'joint-event-visual',
    generalLabels: claims,
    compatibility: [requireTargetLabels('joint-event-visual', [Area.ProbabilityEvent, Scope.FixedLengthJointTrial, ...claims]),
        rejectTargetLabels('joint-event-visual-print', [Scope.StatisticalTool])]
};
export const JointEventVisualViewSchema = {representation: twoStageRepresentation} as const;
export type JointEventVisualViewConfig = ConfigFromSchema<typeof JointEventVisualViewSchema>;
