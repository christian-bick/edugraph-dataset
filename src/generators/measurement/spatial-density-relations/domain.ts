import {Scope} from 'edugraph-ts';
import type {SpatialDensityProblem} from '../../../types/spatial-density-problems.ts';
import {operandWidthLabels} from '../../operand-width-labels.ts';
import {measurementDivision, measurementProfiles, measurementRange} from '../operation-profiles.ts';

const scales = [
    [Scope.ImperialAreaScale, 'imperial-area'], [Scope.MetricAreaScale, 'metric-area'],
    [Scope.ImperialVolumeScale, 'imperial-volume'], [Scope.MetricVolumeScale, 'metric-volume']
] as const;

function inputs(profile: SpatialDensityProblem['profile']) {
    const imperial = profile === 'imperial-area';
    const rows = [];
    for (let extent = 2; extent <= 6; extent++) for (let amount = imperial ? 3 : 4; amount <= (imperial ? 17 : 19); amount++) {
        const quantity = imperial ? 100 * amount : amount;
        for (let groups = 2; groups <= 6; groups++) for (let extra = 1; extra <= 4; extra++) {
            rows.push({measuredExtent: extent * groups, measuredAmount: quantity * groups,
                requestedExtent: extent * (groups + extra), expectedAmount: quantity * (groups + extra)});
        }
    }
    return rows;
}

export const densityProfiles = scales.flatMap(([label, profile]) => {
    const rows = inputs(profile);
    return measurementProfiles(rows, ({measuredExtent, measuredAmount, requestedExtent, expectedAmount}) => {
        const rate = measuredAmount / measuredExtent;
        const steps = [[measuredAmount, measuredExtent]];
        if (Number.isInteger(rate)) steps.push([rate, requestedExtent]);
        return [label, ...measurementRange(measuredExtent, measuredAmount, rate, requestedExtent, expectedAmount),
            ...measurementDivision(measuredAmount, measuredExtent), ...operandWidthLabels(...steps)];
    }).map(group => ({...group, profile, weight: group.rows.length / rows.length}));
});
