import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.ProbabilityTree, Ability.VisualReception, Ability.ProcedureExecution, Ability.ResultInterpretation];
export const spec: ViewSpec = {
    viewId: 'reverse-tree-conditioning',
    generalLabels: claims,
    compatibility: [requireTargetLabels('reverse-tree-conditioning', [Area.ConditionalProbability, Area.TotalProbabilityTheorem,
        Area.BayesTheorem, Scope.FixedLengthJointTrial, ...claims])]
};
export const ReverseTreeConditioningViewSchema = {} as const;
export type ReverseTreeConditioningViewConfig = ConfigFromSchema<typeof ReverseTreeConditioningViewSchema>;
