import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.BiasDetection, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'bar-baseline-critique',
    generalLabels: claims,
    compatibility: [
        requireTargetLabels('critique-paired-bar-baselines', [
            Area.FrequencyDistribution, Area.DisplayReferenceValue, Scope.BarGraph, Scope.IntegerNumbers, ...claims
        ]),
        {
            id: 'paired-integer-bar-scales',
            dependencies: [{scope: 'generator', label: Scope.IntegerNumbers}],
            predicate: labels => labels.exact('generator', Scope.IntegerNumbers)
        }
    ]
};

export const BarBaselineCritiqueViewSchema = {} as const;
export type BarBaselineCritiqueViewConfig = ConfigFromSchema<typeof BarBaselineCritiqueViewSchema>;
