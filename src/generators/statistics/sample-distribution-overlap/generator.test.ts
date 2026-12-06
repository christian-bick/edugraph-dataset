import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isComparativeSamplesProblem} from '../../../types/problem-guards/comparative-samples.ts';
import {comparisonScenes, overlapComparison, overlapShifts} from '../comparative-samples-domain.ts';
import {SampleDistributionOverlapGenerator} from './generator.ts';

it('covers every authored overlap case with exact compatible summaries and aligned axes', () => {
    const sharedValues = new Set<number>();
    for (const scene of comparisonScenes) for (const statistics of ['mean-mad', 'median-iqr'] as const) for (const shift of overlapShifts) {
        for (const shape of [0, 1] as const) for (const firstHigher of [false, true]) {
            const problem = overlapComparison(scene, statistics, shift, shape, firstHigher);
            expect(isComparativeSamplesProblem(problem)).toBe(true);
            expect(problem.centerDifference.result).toEqual({numerator: shift * scene.multiplier, denominator: 1});
            expect(problem.groups[0].plots.valueAxis).toEqual(problem.groups[1].plots.valueAxis);
            for (const {plots, summary} of problem.groups) expect(plots.dots).toHaveLength(summary.count);
            sharedValues.add(problem.sharedRecordedValues.length);
        }
    }
    expect(sharedValues).toEqual(new Set([0, 1, 2, 3, 4]));
});

it('draws verified overlap scenarios and rejects missing or inference profiles', () => {
    const generator = new SampleDistributionOverlapGenerator();
    setSeed(23);
    const {data} = generator.generate({comparison: {profile: 'spread-scaled-overlap', statistics: 'mean-mad'}});
    expect(data.profile).toBe('spread-scaled-overlap');
    expect(isComparativeSamplesProblem(data)).toBe(true);
    expect(() => generator.generate({})).toThrow('comparison');
    expect(() => generator.generate({comparison: {profile: 'independent-population-samples', statistics: 'mean-mad'}} as never)).toThrow('overlap comparison');
});
