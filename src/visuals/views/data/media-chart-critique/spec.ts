import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.BiasDetection, Ability.IntentIdentification, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'media-chart-critique',
    generalLabels: claims,
    compatibility: [
        requireTargetLabels('critique-baseline-and-headline-intent', [
            Area.FrequencyDistribution, Area.DisplayReferenceValue, Scope.BarGraph, Scope.IntegerNumbers, ...claims
        ]),
        {
            id: 'paired-integer-bar-scales-for-a-headline',
            dependencies: [{scope: 'generator', label: Scope.IntegerNumbers}],
            predicate: labels => labels.exact('generator', Scope.IntegerNumbers)
        }
    ]
};

export const MediaChartCritiqueViewSchema = {} as const;
export type MediaChartCritiqueViewConfig = ConfigFromSchema<typeof MediaChartCritiqueViewSchema>;
