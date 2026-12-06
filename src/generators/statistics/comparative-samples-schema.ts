import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../lib/resolvers.ts';
import type {ComparativeSamplesProblem} from '../../types/problems.ts';

const meanMad = [Area.ArithmeticMean, Area.MeanAbsoluteDeviation] as const;
const medianIqr = [Area.Median, Area.InterquartileRange] as const;

export function comparativeSamplesSchema<const Profile extends ComparativeSamplesProblem['profile']>(
    profile: Profile, comparisonLabels: readonly string[]
) {
    const choices = [
        [[...comparisonLabels, ...meanMad], {profile, statistics: 'mean-mad'}],
        [[...comparisonLabels, ...medianIqr], {profile, statistics: 'median-iqr'}]
    ] as const;
    return {comparison: [
        [...meanMad, ...medianIqr, ...comparisonLabels], selectExactLabelSetMap(choices), choices.map(([labels]) => labels)
    ]} as const;
}
