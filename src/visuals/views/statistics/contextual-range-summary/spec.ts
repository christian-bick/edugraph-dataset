import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ProcedureExecution, Ability.Interpretation];
export const spec: ViewSpec = {
    viewId: 'contextual-range-summary',
    generalLabels: claims,
    compatibility: [requireTargetLabels('contextual-range-summary', [Area.DataRange, Area.NumericOrder, ...claims])]
};
export const ContextualRangeSummaryViewSchema = {} as const;
export type ContextualRangeSummaryViewConfig = ConfigFromSchema<typeof ContextualRangeSummaryViewSchema>;
