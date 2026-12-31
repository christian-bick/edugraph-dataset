import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'observed-chance-comparison',
    generalLabels: [Area.NumericOrder, Scope.ObservedDataEvidence, Ability.InductiveReasoning],
    compatibility: [
        requireTargetLabels('compare-future-chances', [Area.NumericOrder, Scope.ObservedDataEvidence, Ability.InductiveReasoning]),
        {
            id: 'recorded-trials-source',
            dependencies: [{scope: 'generator', label: Area.ParameterEstimation}],
            predicate: labels => labels.exact('generator', Area.ParameterEstimation)
        }
    ]
};

export const ObservedChanceComparisonViewSchema = {} as const;
export type ObservedChanceComparisonViewConfig = ConfigFromSchema<typeof ObservedChanceComparisonViewSchema>;
