import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'difference-quotient-limit';
const task = [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution];
export const spec: ViewSpec = {
    viewId,
    generalLabels: task,
    compatibility: [requireTargetLabels(viewId, [Area.FirstPrinciplesDifferentiation, Area.FunctionLocalLimitBehavior, ...task])]
};
export const DifferenceQuotientLimitViewSchema = {} as const;
export type DifferenceQuotientLimitViewConfig = ConfigFromSchema<typeof DifferenceQuotientLimitViewSchema>;
