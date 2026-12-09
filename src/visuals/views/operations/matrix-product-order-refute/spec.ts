import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'matrix-product-order-refute', generalLabels: [Scope.DisproofByCounterexample, Ability.DeductiveReasoning, Ability.TextualArticulation],
    compatibility: [requireTargetLabels('matrix-product-order-refute-task', [Area.RowColumnProduct, Area.OperationCommutativity, Scope.DisproofByCounterexample, Ability.DeductiveReasoning, Ability.TextualArticulation])]};
export const MatrixProductOrderRefuteViewSchema = {} as const;
export type MatrixProductOrderRefuteViewConfig = ConfigFromSchema<typeof MatrixProductOrderRefuteViewSchema>;
