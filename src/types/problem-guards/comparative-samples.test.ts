import {describe, expect, it} from 'vitest';
import {comparisonScenes, overlapComparison, populationComparison} from '../../generators/statistics/comparative-samples-domain.ts';
import {isComparativeSamplesProblem} from './comparative-samples.ts';

const overlap = overlapComparison(comparisonScenes[2]!, 'mean-mad', 2, 0, false);
const samples = populationComparison(comparisonScenes[2]!, 'median-iqr', 3, false, () => 0);

describe('comparative-samples guard', () => {
    it('checks both relation branches and exact spread-scaled arithmetic', () => {
        expect(isComparativeSamplesProblem(overlap)).toBe(true);
        expect(isComparativeSamplesProblem(samples)).toBe(true);
        expect(isComparativeSamplesProblem({...overlap, commonSpread: {numerator: 0, denominator: 1}})).toBe(false);
        expect(isComparativeSamplesProblem({...overlap, gapInSpreads: {...overlap.gapInSpreads, result: {numerator: 9, denominator: 1}}})).toBe(false);
        expect(isComparativeSamplesProblem({...overlap, sharedRecordedValues: []})).toBe(false);
    });

    it('rejects repeated or mismatched sampling draws, unproved inference, and mixed studies', () => {
        const [left, right] = samples.sampling;
        const duplicate = {...left, drawUnitIds: [left.drawUnitIds[0], ...left.drawUnitIds.slice(0, -1)]};
        const foreign = {...left, frame: right.frame};
        expect(isComparativeSamplesProblem({...samples, sampling: [duplicate, right]})).toBe(false);
        expect(isComparativeSamplesProblem({...samples, sampling: [foreign, right]})).toBe(false);
        expect(isComparativeSamplesProblem({...samples, gapToSpreadOrders: [-1, -1]})).toBe(false);
        expect(isComparativeSamplesProblem({...samples, groups: [samples.groups[0], overlap.groups[1]]})).toBe(false);
    });
});
