import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isComparativeSamplesProblem} from '../../../types/problem-guards/comparative-samples.ts';
import {comparisonScenes, drawUnits, overlapComparison, overlapShifts} from './domain.ts';
import {ComparativeSamplesGenerator} from './generator.ts';

const statisticsPairs = ['mean-mad', 'median-iqr'] as const;
const generator = new ComparativeSamplesGenerator();

it('covers every authored overlap case with exact compatible summaries and aligned axes', () => {
    const sharedValues = new Set<number>();
    for (const scene of comparisonScenes) for (const statistics of statisticsPairs) for (const shift of overlapShifts) {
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

it('gives each same-size subset the same number of ordered draw paths', () => {
    const counts = new Map<string, number>();
    const frame = ['A', 'B', 'C', 'D'];
    for (let first = 0; first < 4; first++) for (let second = 0; second < 3; second++) {
        const indices = [first, second];
        const chosen = drawUnits(frame, 2, remaining => {
            const index = indices.shift()!;
            expect(index).toBeLessThan(remaining);
            return index;
        });
        const key = chosen.sort().join('');
        counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    expect([...counts].sort()).toEqual([['AB', 2], ['AC', 2], ['AD', 2], ['BC', 2], ['BD', 2], ['CD', 2]]);
    expect(frame).toEqual(['A', 'B', 'C', 'D']);
});

it('samples independently from two frames and replays the same seeded draws under both statistic pairs', () => {
    const observedOrders = new Set<number>();
    for (const statistics of statisticsPairs) for (let seed = 0; seed < 12; seed++) {
        const config = {comparison: {profile: 'independent-population-samples' as const, statistics}};
        setSeed(seed);
        const {data} = generator.generate(config);
        setSeed(seed);
        expect(generator.generate(config).data).toEqual(data);
        expect(isComparativeSamplesProblem(data)).toBe(true);
        if (data.profile !== 'independent-population-samples') throw new Error('Expected samples with frames.');
        setSeed(seed);
        const otherPair = generator.generate({comparison: {...config.comparison,
            statistics: statistics === 'mean-mad' ? 'median-iqr' : 'mean-mad'}}).data;
        if (otherPair.profile !== 'independent-population-samples') throw new Error('Expected samples with frames.');
        expect(otherPair.sampling).toEqual(data.sampling);
        expect(data.sampling[0].drawUnitIds).not.toEqual(data.sampling[1].drawUnitIds);
        for (const sampling of data.sampling) {
            expect(sampling.frame).toHaveLength(16);
            expect(new Set(sampling.drawUnitIds).size).toBe(8);
        }
        observedOrders.add(data.centerOrder);
    }
    expect(observedOrders).toEqual(new Set([-1, 0, 1]));
});

it('draws overlap scenarios and rejects malformed configs', () => {
    setSeed(23);
    expect(generator.generate({comparison: {profile: 'spread-scaled-overlap', statistics: 'mean-mad'}}).data.profile).toBe('spread-scaled-overlap');
    expect(() => generator.generate({} as never)).toThrow('comparison');
    expect(() => generator.generate({comparison: {profile: 'overlap', statistics: 'mean-mad'}} as never)).toThrow('supported comparison');
    expect(() => generator.generate({comparison: {profile: 'spread-scaled-overlap', statistics: 'mean-iqr'}} as never)).toThrow('supported comparison');
});
