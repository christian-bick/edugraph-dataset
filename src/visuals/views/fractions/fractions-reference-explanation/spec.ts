import {Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {fractionReferenceClaims, fractionReferencePresentation} from '../fraction-reference-spec.ts';

const stripReferences = [Scope.SingleFrameOfReference, Scope.MultipleFramesOfReference, Scope.ImproperFractions];

export const spec: ViewSpec = {
    viewId: 'fractions-reference-explanation',
    generalLabels: [Scope.BarModel, ...fractionReferencePresentation],
    compatibility: [
        requireTargetLabels('explain-the-fraction-of-a-strip-reference', [Scope.EqualShares, ...fractionReferenceClaims]),
        {
            id: 'admit-reference-strips',
            dependencies: stripReferences.map(label => ({scope: 'generator' as const, label})),
            predicate: labels => stripReferences.some(label => labels.exact('generator', label))
        }
    ]
};

export const FractionsReferenceExplanationViewSchema = {} as const;
export type FractionsReferenceExplanationViewConfig = ConfigFromSchema<typeof FractionsReferenceExplanationViewSchema>;
