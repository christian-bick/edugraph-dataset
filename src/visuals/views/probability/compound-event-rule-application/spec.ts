import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'compound-event-rule-application',
    generalLabels: [Ability.ProcedureExecution, Ability.ResultInterpretation],
    compatibility: [
        requireTargetLabels('compound-event-rule-application', [Ability.ProcedureExecution, Ability.ResultInterpretation]),
        {
            id: 'one-of-compound-event-rule-application-topics',
            dependencies: [Area.AdditionProbabilityRule, Area.MultiplicationProbabilityRule].map(label => ({scope: 'target' as const, label})),
            predicate: context => context.exact('target', Area.AdditionProbabilityRule) || context.exact('target', Area.MultiplicationProbabilityRule)
        }
    ]
};
export const CompoundEventRuleApplicationViewSchema = {} as const;
export type CompoundEventRuleApplicationViewConfig = ConfigFromSchema<typeof CompoundEventRuleApplicationViewSchema>;
