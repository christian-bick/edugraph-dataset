import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const generalLabels = [Ability.ProcedureExecution, Ability.Interpretation];
export const spec: ViewSpec = {
    viewId: 'contextual-quartiles',
    generalLabels,
    compatibility: [requireTargetLabels('calculate-and-interpret-contextual-quartiles', [Area.Quartile, ...generalLabels])]
};
export const ContextualQuartilesViewSchema = {} as const;
export type ContextualQuartilesViewConfig = ConfigFromSchema<typeof ContextualQuartilesViewSchema>;
