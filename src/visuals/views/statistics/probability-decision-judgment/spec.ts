import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'probability-decision-judgment',
    generalLabels: [Ability.Evaluation],
    compatibility: [requireTargetLabels('probability-decision-judgment', [
        Area.ProbabilisticDecisionAnalysis, Area.NumericOrder, Ability.Evaluation
    ])]
};
export const ProbabilityDecisionJudgmentViewSchema = {calculation: [[Ability.ProcedureExecution], hasLabel(Ability.ProcedureExecution)]} as const;
export type ProbabilityDecisionJudgmentViewConfig = ConfigFromSchema<typeof ProbabilityDecisionJudgmentViewSchema>;
