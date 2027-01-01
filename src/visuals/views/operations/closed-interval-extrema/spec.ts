import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'closed-interval-extrema';
const presentation = [Ability.ProcedureExecution, Scope.SymbolicAlgebraicRepresentation];

export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.ClosedIntervalExtremumMethod, Area.FunctionCriticalPoints, Area.FunctionExtrema, ...presentation])]
};
export const ClosedIntervalExtremaViewSchema = {} as const;
export type ClosedIntervalExtremaViewConfig = ConfigFromSchema<typeof ClosedIntervalExtremaViewSchema>;
