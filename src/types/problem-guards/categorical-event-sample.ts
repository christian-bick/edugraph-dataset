import type {BivariateCategoricalDataProblem, CategoricalEventSample} from '../functions-and-bivariate-statistics.ts';
import {affineScalar, equalAffineScalars, multiplyAffineScalars} from './algebra-affine.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {isBivariateCategoricalDataProblem} from './functions-and-bivariate-statistics.ts';

export function tableEventCell(data: BivariateCategoricalDataProblem, group: 0 | 1): readonly [0|1,0|1] {
    return data.conditional.orientation === 'row' ? [group,0] : [0,group];
}
export function categoricalEventSample(data: BivariateCategoricalDataProblem, group: 0|1): CategoricalEventSample {
    const [row,column] = tableEventCell(data,group);
    const probability = (count: number) => affineScalar(BigInt(count),BigInt(data.total));
    const jointProbability = probability(data.counts[row][column]);
    const rowProbability = probability(data.rowTotals[row]), columnProbability = probability(data.columnTotals[column]);
    const productOfMarginals = multiplyAffineScalars(rowProbability,columnProbability);
    return {population:'students at the sampled school',sampling:'simple-random-sample',recordSelection:'uniform',
        group,jointProbability,rowProbability,columnProbability,productOfMarginals,independent:equalAffineScalars(jointProbability,productOfMarginals)};
}
export function isEventTable(data: unknown): data is BivariateCategoricalDataProblem {
    if (!isBivariateCategoricalDataProblem(data)) return false;
    if (data.eventSample === undefined) return true;
    const group = data.eventSample?.group;
    return (group === 0 || group === 1) && sameStatementEvidence(categoricalEventSample(data,group),data.eventSample);
}
