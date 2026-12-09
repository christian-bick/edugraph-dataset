import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'expected-strategy-comparison',
    generalLabels: [Ability.Evaluation],
    compatibility: [requireTargetLabels('expected-strategy-comparison', [
        Area.ExpectedValue, Area.NumericOrder, Ability.Evaluation
    ])]
};
export const ExpectedStrategyComparisonViewSchema = {} as const;
export type ExpectedStrategyComparisonViewConfig = ConfigFromSchema<typeof ExpectedStrategyComparisonViewSchema>;
