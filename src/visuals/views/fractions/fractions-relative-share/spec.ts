import {Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {fractionReferenceClaims, fractionReferencePresentation} from '../fraction-reference-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-relative-share',
    generalLabels: [Scope.VisualNumbers, ...fractionReferencePresentation],
    compatibility: [
        requireTargetLabels('compare-fractional-shares-of-two-collections', [Area.ProportionalScaling, ...fractionReferenceClaims]),
        {
            id: 'admit-scaled-collections',
            dependencies: [{scope: 'generator', label: Area.ProportionalScaling}],
            predicate: labels => labels.exact('generator', Area.ProportionalScaling)
        }
    ]
};

export const FractionsRelativeShareViewSchema = {} as const;
export type FractionsRelativeShareViewConfig = ConfigFromSchema<typeof FractionsRelativeShareViewSchema>;
