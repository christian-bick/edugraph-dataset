import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'probability-distribution-graph',
    generalLabels: [Ability.VisualArticulation],
    compatibility: [requireTargetLabels('probability-distribution-graph', [
        Area.ProbabilityMassFunction, Ability.VisualArticulation
    ])]
};
const options = [
    [[Scope.ProbabilityHistogram], 'histogram'],
    [[Scope.BarGraph], 'bars']
] as const;
const labelSets = options.map(([labels]) => labels);
export const ProbabilityDistributionGraphViewSchema = {
    presentation: [[...new Set(labelSets.flat())], selectExactLabelSetMap(options), labelSets]
} as const;
export type ProbabilityDistributionGraphViewConfig = ConfigFromSchema<typeof ProbabilityDistributionGraphViewSchema>;
