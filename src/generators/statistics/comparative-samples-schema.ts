import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../lib/resolvers.ts';

const meanMad = [Area.ArithmeticMean, Area.MeanAbsoluteDeviation] as const;
const meanStandardDeviation = [Area.ArithmeticMean, Area.DataStandardDeviation] as const;
const medianIqr = [Area.Median, Area.InterquartileRange] as const;

export function comparativeSamplesSchema<const Profile extends string>(
    profile: Profile, comparisonLabels: readonly string[], meanSpread: 'mean-mad' | 'mean-sd' = 'mean-mad'
) {
    const meanLabels = meanSpread === 'mean-mad' ? meanMad : meanStandardDeviation;
    const choices = [
        [[...comparisonLabels, ...meanLabels], {profile, statistics: meanSpread}],
        [[...comparisonLabels, ...medianIqr], {profile, statistics: 'median-iqr'}]
    ] as const;
    return {comparison: [
        [...meanLabels, ...medianIqr, ...comparisonLabels], selectExactLabelSetMap(choices), choices.map(([labels]) => labels)
    ]} as const;
}
