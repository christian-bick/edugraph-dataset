import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ResultInterpretation, Ability.TextualArticulation];
const focus = [Area.ConfidenceInterval, Area.MarginOfError];
export const spec: ViewSpec = {
    viewId: 'binomial-interval-precision',
    generalLabels: claims,
    compatibility: [
        requireTargetLabels('binomial-interval-precision', [Area.BinomialDistribution, ...claims, ...focus]),
        {
            id: 'preserve-binomial-sample-focus',
            dependencies: focus.map(label => ({scope: 'generator' as const, label})),
            predicate: context => focus.every(label => context.exact('generator', label))
        }
    ]
};
export const BinomialIntervalPrecisionViewSchema = {} as const;
export type BinomialIntervalPrecisionViewConfig = ConfigFromSchema<typeof BinomialIntervalPrecisionViewSchema>;
