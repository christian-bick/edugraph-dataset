import {Scope} from 'edugraph-ts';
import {capabilitySatisfies, DISTANCE_SCALE_LABELS, resolveDistanceScale} from '../../../../lib/ontology.ts';
import {registerStaticResolver} from '../../../../lib/static-resolvers.ts';
import {exactResolver, withLabelChoices} from '../../../../types/schema.ts';

/** Ordinary bounds for the complete estimate table in each unit, including its 1-unit reference. */
export const estimateScaleChoices = [
    [Scope.CentimeterScale, Scope.NumbersSmaller100],
    [Scope.MeterScale, Scope.NumbersSmaller10],
    [Scope.InchScale, Scope.NumbersSmaller20],
    [Scope.FootScale, Scope.NumbersSmaller100],
    [Scope.SegmentScale, Scope.NumbersSmaller20]
] as const;

export const estimateScaleLabels = [...new Set(estimateScaleChoices.flat())];
const rangeLabels = [...new Set(estimateScaleChoices.map(([, range]) => range))];

// Every complete bundle has one deterministic value. Incomplete requests resolve
// through the same five scale alternatives, preserving their order and uniform mass.
export const resolveEstimateScale = withLabelChoices(registerStaticResolver(exactResolver((labels: string[]) => {
    const scale = resolveDistanceScale(labels, DISTANCE_SCALE_LABELS);
    if (!scale) return undefined;
    const [, bound] = estimateScaleChoices.find(([label]) => label === scale.label)!;
    if (rangeLabels.some(requested => labels.includes(requested) && !capabilitySatisfies(bound, requested))) {
        throw new Error('The requested range does not cover the complete length-estimate table.');
    }
    // The full bundle must be selected even when the request names only the unit
    // or a broader upper bound. This never narrows the native reference/estimate pool.
    return labels.includes(bound) ? scale : undefined;
})), {kind: 'alternatives', alternatives: estimateScaleChoices});
