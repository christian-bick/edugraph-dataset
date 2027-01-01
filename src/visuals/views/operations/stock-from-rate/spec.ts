import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'stock-from-rate';
const task = [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId,
    generalLabels: task,
    compatibility: [requireTargetLabels(viewId, [Area.AccumulationFunction, Area.DefiniteIntegral, ...task])]
};
export const StockFromRateViewSchema = {} as const;
export type StockFromRateViewConfig = ConfigFromSchema<typeof StockFromRateViewSchema>;
