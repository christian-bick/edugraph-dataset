import {random} from '../../lib/random.ts';
import {commonRecordedValues, comparativeStatistics} from '../../types/problem-guards/comparative-samples.ts';
import {num as q} from '../../types/problem-guards/numerical-data-core.ts';
import type {ComparativeSampleFrame, ComparativeSampleGroup, ComparativeSampleStatistics, DistributionOverlapProblem,
    IndependentPopulationComparisonProblem, NumericalDataRecord, NumericalDataStudy} from '../../types/problems.ts';
import {affineCoefficientArithmetic, compareAffineScalars} from '../algebra/algebra-affine-helpers.ts';
import {makeSignedRationalAxis} from '../number/signed-rational-axis-helpers.ts';
import {buildNumericalDataBackbone} from './numerical-data-core-helpers.ts';

type Attribute = NumericalDataStudy['attribute'];
type Scene = Readonly<{names: readonly [string, string]; unitName: string; attribute: Attribute; multiplier: number}>;
type Frame = ComparativeSampleFrame['frame'];
type Unit = Frame[number];

export const comparisonScenes: readonly Scene[] = [
    {names: ['East tray seedlings', 'West tray seedlings'], unitName: 'seedling', multiplier: 2,
        attribute: {id: 'height', name: 'Seedling height', kind: 'length', unit: 'centimeters', method: 'ruler', precision: q(1)}},
    {names: ['Friday practice runners', 'Saturday practice runners'], unitName: 'runner', multiplier: 5,
        attribute: {id: 'time', name: 'Cone course time', kind: 'duration', unit: 'seconds', method: 'timer', precision: q(1)}},
    {names: ['Words on List A', 'Words on List B'], unitName: 'word', multiplier: 1,
        attribute: {id: 'letters', name: 'Word length', kind: 'count', unit: 'items', method: 'counted', countedObject: 'letters'}}
];
const overlapValues = [[0, 1, 1, 2, 2, 3, 3, 4], [0, 0, 1, 1, 3, 3, 4, 4]] as const;
export const overlapShifts = [1, 2, 4, 5] as const;
export const frameShifts = [0, 1, 3, 5] as const;
const frameValues = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8] as const;
const sampleSize = 8;

export const drawComparisonIndex = (size: number) => Math.floor(random() * size);
export const drawComparisonOption = <Value>(values: readonly Value[]): Value => values[drawComparisonIndex(values.length)]!;

function measuredUnits(scene: Scene, group: number, values: readonly number[], shift: number): Unit[] {
    return values.map((value, index) => ({unitId: `group-${group + 1}-${index + 1}`, value: q((value + shift) * scene.multiplier)}));
}

function groupData(scene: Scene, group: 0 | 1, observed: readonly Unit[], axisFactor: number): ComparativeSampleGroup {
    const step = q(scene.multiplier * axisFactor);
    const unit = ({unitId}: Unit, index: number) => ({id: unitId, name: `${scene.unitName} ${index + 1}`});
    const records = observed.map(({unitId, value}, index): NumericalDataRecord => ({
        id: `record-${index + 1}`, unitId, value, occasionId: 'recording'
    }));
    return buildNumericalDataBackbone({
        study: {
            id: `study-${group + 1}`, populationName: scene.names[group], observationalUnitName: scene.unitName,
            units: [unit(observed[0]!, 0), ...observed.slice(1).map((member, index) => unit(member, index + 1))],
            occasions: [{id: 'recording', name: 'Recording session'}], selection: 'distinct-units',
            attribute: scene.attribute, goal: {kind: 'describe-recorded-collection'}
        },
        records: [records[0]!, records[1]!, records[2]!, records[3]!, ...records.slice(4)],
        axes: {value: makeSignedRationalAxis(step, 0, 10), count: makeSignedRationalAxis(q(1), 0, sampleSize)},
        histogramEdges: [q(0), q(step.numerator * 2), q(step.numerator * 4), q(step.numerator * 6), q(step.numerator * 8), q(step.numerator * 10)],
        quartileConvention: 'median-of-halves-excluding-odd-center', whiskerConvention: 'observed-minimum-maximum', departureCriterion: null
    });
}

export function overlapComparison(scene: Scene, statistics: ComparativeSampleStatistics, shift: number, shape: 0 | 1,
    firstHigher: boolean): DistributionOverlapProblem {
    const values = overlapValues[shape];
    const first = groupData(scene, 0, measuredUnits(scene, 0, values, 1 + (firstHigher ? shift : 0)), 1);
    const second = groupData(scene, 1, measuredUnits(scene, 1, values, 1 + (firstHigher ? 0 : shift)), 1);
    const low = comparativeStatistics(firstHigher ? second : first, statistics);
    const high = comparativeStatistics(firstHigher ? first : second, statistics);
    const centerDifference = affineCoefficientArithmetic('subtraction', high.center, low.center);
    return {kind: 'comparative-samples', profile: 'spread-scaled-overlap', statistics,
        groups: [first, second], commonSpread: low.spread, centerDifference,
        gapInSpreads: affineCoefficientArithmetic('division', centerDifference.result, low.spread),
        sharedRecordedValues: commonRecordedValues(first, second)};
}

/**
 * Draw uniformly among the remaining units at each step. Each k-subset is
 * reached by k! equal-probability ordered paths.
 */
export function drawUnits<T>(frame: readonly T[], count: number, drawIndex: (remaining: number) => number): T[] {
    const remaining = [...frame];
    return Array.from({length: count}, () => remaining.splice(drawIndex(remaining.length), 1)[0]!);
}

export function populationComparison(scene: Scene, statistics: ComparativeSampleStatistics, shift: number, firstHigher: boolean,
    drawIndex: (remaining: number) => number): IndependentPopulationComparisonProblem {
    const frames = [
        measuredUnits(scene, 0, frameValues, firstHigher ? shift : 0),
        measuredUnits(scene, 1, frameValues, firstHigher ? 0 : shift)
    ] as const;
    const sampled = frames.map(frame => drawUnits(frame, sampleSize, drawIndex));
    const first = groupData(scene, 0, sampled[0]!, 2);
    const second = groupData(scene, 1, sampled[1]!, 2);
    const left = comparativeStatistics(first, statistics);
    const right = comparativeStatistics(second, statistics);
    const centerOrder = compareAffineScalars(left.center, right.center);
    const [high, low] = centerOrder < 0 ? [right.center, left.center] : [left.center, right.center];
    const gap = affineCoefficientArithmetic('subtraction', high, low).result;
    const samplingFrame = (group: 0 | 1): ComparativeSampleFrame => ({method: 'simple-random-without-replacement',
        frame: frames[group], drawUnitIds: sampled[group]!.map(unit => unit.unitId)});
    return {kind: 'comparative-samples', profile: 'independent-population-samples', statistics, groups: [first, second],
        sampling: [samplingFrame(0), samplingFrame(1)], centerOrder, spreadOrder: compareAffineScalars(left.spread, right.spread),
        gapToSpreadOrders: [compareAffineScalars(gap, left.spread), compareAffineScalars(gap, right.spread)]};
}
