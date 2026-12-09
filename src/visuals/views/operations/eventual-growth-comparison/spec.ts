import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'eventual-growth-comparison',
    generalLabels: [Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation, Ability.InductiveReasoning],
    compatibility: [requireTargetLabels('compare-eventual-growth', [
        Area.ExponentialExpressionDependence, Area.FunctionEndBehavior, Ability.InductiveReasoning
    ])]
};
export const EventualGrowthComparisonViewSchema = {} as const;
export type EventualGrowthComparisonViewConfig = ConfigFromSchema<typeof EventualGrowthComparisonViewSchema>;
