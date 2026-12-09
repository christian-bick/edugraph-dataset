import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'binomial-expansion-execution',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('apply-binomial-expansion', [Area.BinomialTheorem])]
};
export const BinomialExpansionExecutionViewSchema = {} as const;
export type BinomialExpansionExecutionViewConfig = ConfigFromSchema<typeof BinomialExpansionExecutionViewSchema>;
