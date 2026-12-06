import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'compound-probability-explanation',
    generalLabels: [Ability.ProcedureUnderstanding],
    compatibility: [requireTargetLabels('explain-compound-probability', [
        Area.ClassicalProbability, Area.ProbabilityEvent, Ability.ProcedureUnderstanding
    ])]
};

export const CompoundProbabilityExplanationViewSchema = {} as const;
export type CompoundProbabilityExplanationViewConfig = ConfigFromSchema<typeof CompoundProbabilityExplanationViewSchema>;
