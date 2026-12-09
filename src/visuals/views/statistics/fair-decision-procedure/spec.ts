import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fair-decision-procedure',
    generalLabels: [Ability.ProcedureApplicability, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('fair-decision-procedure', [
        Area.DiscreteUniformDistribution, Ability.ProcedureApplicability, Ability.ProcedureExecution
    ])]
};
export const FairDecisionProcedureViewSchema = {} as const;
export type FairDecisionProcedureViewConfig = ConfigFromSchema<typeof FairDecisionProcedureViewSchema>;
