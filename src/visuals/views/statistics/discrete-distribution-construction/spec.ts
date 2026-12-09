import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'discrete-distribution-construction',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('discrete-distribution-construction', [
        Area.ProbabilityMassFunction, Ability.ProcedureExecution
    ])]
};
export const DiscreteDistributionConstructionViewSchema = {} as const;
export type DiscreteDistributionConstructionViewConfig = ConfigFromSchema<typeof DiscreteDistributionConstructionViewSchema>;
