import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const directions = [[Scope.AscendingOrder, 'ascending'], [Scope.DescendingOrder, 'descending']] as const;

export const spec: ViewSpec = {
    viewId: 'measure-quantity-order',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('order-like-unit-amounts', [Area.NumericOrder])]
};

export const MeasureQuantityOrderViewSchema = {
    direction: [directions.map(([label]) => label), selectExactLabelMap(directions), directions.map(([label]) => [label])]
} as const;
export type MeasureQuantityOrderViewConfig = ConfigFromSchema<typeof MeasureQuantityOrderViewSchema>;
