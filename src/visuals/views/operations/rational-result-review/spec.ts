import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const reviewAbilities = [Ability.CorrectnessEvaluation, Ability.ResultInterpretation, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'rational-result-review',
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, ...reviewAbilities],
    compatibility: [
        requireTargetLabels('review-and-interpret-rational-result', [Area.ArithmeticEvaluation, Scope.RationalNumbers, ...reviewAbilities]),
        {
            id: 'zero-reference-for-signed-result',
            dependencies: [{scope: 'generator', label: Scope.NumbersWithZero}],
            predicate: labels => labels.exact('generator', Scope.NumbersWithZero)
        }
    ]
};

export const RationalResultReviewViewSchema = {
    context: [[Ability.TextualReception], hasLabel(Ability.TextualReception)]
} as const;

export type RationalResultReviewViewConfig = ConfigFromSchema<typeof RationalResultReviewViewSchema>;
