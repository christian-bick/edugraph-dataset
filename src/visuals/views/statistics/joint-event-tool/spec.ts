import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {jointRepresentationRule, twoStageRepresentation} from '../two-stage-view-profiles.ts';

const claims = [Ability.VisualReception, Ability.ProcedureExecution, Scope.StatisticalTool];
export const spec: ViewSpec = {
    viewId: 'joint-event-tool',
    generalLabels: claims,
    compatibility: [
        requireTargetLabels('joint-event-tool', [Area.ProbabilityEvent, Scope.FixedLengthJointTrial, ...claims]),
        jointRepresentationRule
    ]
};
export const JointEventToolViewSchema = {representation: twoStageRepresentation} as const;
export type JointEventToolViewConfig = ConfigFromSchema<typeof JointEventToolViewSchema>;
