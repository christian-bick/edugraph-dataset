import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'uniform-event-probability',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('use-a-uniform-model', [Area.DiscreteUniformDistribution, Area.ClassicalProbability, Ability.ProcedureExecution])]
};

export const UniformEventProbabilityViewSchema = {} as const;
export type UniformEventProbabilityViewConfig = ConfigFromSchema<typeof UniformEventProbabilityViewSchema>;
