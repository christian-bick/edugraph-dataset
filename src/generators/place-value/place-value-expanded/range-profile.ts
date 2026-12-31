import {operandWidthLabels} from '../../operand-width-labels.ts';
import {Scope} from 'edugraph-ts';
import {createCanonicalNumericRange, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {selectExactLabelSetMap, selectExactMatch} from '../../../lib/resolvers.ts';
import {registerStaticResolver} from '../../../lib/static-resolvers.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {expandedRangeBounds, hasExpandedCardinalityDomain} from './domain.ts';

const mappings = expandedRangeBounds.map(([upper, lower]) => [[`http://edugraph.io/edu/NumbersSmaller${upper}`,
    ...(lower ? [`http://edugraph.io/edu/NumbersLarger${lower}`] : [])], createCanonicalNumericRange(upper, lower)] as const);
// Nonzero terms start in the place of the lower witness. Both of the
// smallest bands contain three-digit numerals, with a hundreds term.
export const expandedRangeChoices = mappings.map(([labels, range]) => [
    ...labels, ...operandWidthLabels([range.min, range.max <= 1000 ? 100 : range.max / 10])
]);
export const expandedRangeLabels = [...new Set(expandedRangeChoices.flat())];
const selectRange = selectExactLabelSetMap(mappings);
const supportsThreeTerms = ({max, min}: CanonicalNumericRange) => hasExpandedCardinalityDomain(max, min, 3);

export function hasThreeTermRange(selected: (label: string) => boolean): boolean {
    const minimum = mappings.find(([[, lower]]) => lower && selected(lower))?.[1].min ?? 0;
    return mappings.some(([[upper], range]) => range.min === minimum && selected(upper) && supportsThreeTerms(range));
}

export const expandedCardinalityLabels = [Scope.TwoOperands, Scope.ThreeOperands] as const;
// Every admitted label/context binding has one finite configuration value;
// range.it.test.tsx proves deterministic resolution on all real source cells.
export const resolveExpandedCardinality = registerStaticResolver(withLabelChoices(exactResolver((labels: string[]) => {
    const range = selectRange(labels);
    if (range && !supportsThreeTerms(range))
        return labels.includes(Scope.ThreeOperands) ? undefined : Scope.TwoOperands;
    return selectExactMatch(labels, expandedCardinalityLabels);
}), {kind: 'alternatives', alternatives: expandedCardinalityLabels.map(label => [label]), contextLabels: expandedRangeLabels}));
export const resolveExpandedRange = registerStaticResolver(withLabelChoices(exactResolver((labels: string[]) => {
    const range = selectRange(labels);
    return labels.includes(Scope.ThreeOperands) && range && !supportsThreeTerms(range) ? undefined : range;
}), {kind: 'alternatives', relation: 'capability', alternatives: expandedRangeChoices,
    contextLabels: [Scope.TwoOperands, Scope.ThreeOperands], resolvedContext: true}));
