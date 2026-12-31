import {canonicalRangeLabelChoices, resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {arithmeticOperations} from '../helpers.ts';
import {canonicalPairContextLabels, feasiblePairWidths, operandWidthLabels} from './operand-width.ts';

/** Direct resolution completes a feasible range before resolving its operand-width refinement. */
export const resolveCanonicalPairRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    if (range === undefined || !arithmeticOperations.some(label => labels.includes(label))) return range;
    return feasiblePairWidths(label => labels.includes(label), true) ? range : undefined;
}), {kind: 'alternatives', relation: 'capability', alternatives: canonicalRangeLabelChoices(),
    contextLabels: [...canonicalPairContextLabels, ...operandWidthLabels], resolvedContext: true});
