import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.InductiveReasoning, Ability.TextualArticulation];
const focus = [Area.RelativeFrequency, Area.ParameterEstimation];
export const spec: ViewSpec = {
    viewId: 'justify-binomial-estimate',
    generalLabels: claims,
    compatibility: [
        requireTargetLabels('justify-binomial-estimate', [Area.BinomialDistribution, ...claims, ...focus]),
        {
            id: 'preserve-binomial-sample-focus',
            dependencies: focus.map(label => ({scope: 'generator' as const, label})),
            predicate: context => focus.every(label => context.exact('generator', label))
        }
    ]
};
export const JustifyBinomialEstimateViewSchema = {} as const;
export type JustifyBinomialEstimateViewConfig = ConfigFromSchema<typeof JustifyBinomialEstimateViewSchema>;
