import type {ComparativeSampleGroup, ComparativeSamplesProblem, ComparativeSampleStatistics, ExactCoefficientArithmetic,
    NumericalDataScalar, NumericalDataStudy} from '../problems.ts';
import {affineCoefficientArithmetic, compareAffineScalars} from './algebra-affine.ts';
import {dense, isNumericalDataBackbone, isNumericalDataRecordedValue, same} from './numerical-data-core.ts';
import {isRecord, isTrimmedNonemptyString} from './values.ts';

export function comparativeStatistics(group: ComparativeSampleGroup, statistics: ComparativeSampleStatistics) {
    const {summary} = group;
    return statistics === 'mean-mad' ? {center: summary.mean, spread: summary.mad}
        : {center: summary.median.value, spread: summary.iqr};
}

export function commonRecordedValues(first: ComparativeSampleGroup, second: ComparativeSampleGroup): NumericalDataScalar[] {
    return first.frequencies.filter(({value}) => second.frequencies.some(row => same(row.value, value))).map(row => row.value);
}

function sameAttribute(first: NumericalDataStudy['attribute'], second: NumericalDataStudy['attribute']): boolean {
    if (first.id !== second.id || first.name !== second.name || first.unit !== second.unit || first.method !== second.method) return false;
    if (first.kind === 'count') return second.kind === 'count' && first.countedObject === second.countedObject;
    return second.kind === first.kind && same(second.precision, first.precision);
}

function sameAxis(first: ComparativeSampleGroup['plots']['valueAxis'], second: ComparativeSampleGroup['plots']['valueAxis']): boolean {
    return same(first.minimum, second.minimum) && same(first.maximum, second.maximum) && same(first.step, second.step);
}

function exactWork(value: unknown, expected: ExactCoefficientArithmetic): boolean {
    return isRecord(value) && value.kind === 'binary' && value.operation === expected.operation
        && dense(value.operands) && value.operands.length === 2 && same(value.operands[0], expected.operands[0])
        && same(value.operands[1], expected.operands[1]) && same(value.result, expected.result);
}

function matchesFrame(value: unknown, observed: ComparativeSampleGroup): boolean {
    if (!isRecord(value) || value.method !== 'simple-random-without-replacement' || observed.study.selection !== 'distinct-units'
        || !dense(value.frame, observed.records.length + 1) || !dense(value.drawUnitIds) || value.drawUnitIds.length !== observed.records.length) return false;
    const {drawUnitIds} = value;
    const frame = new Map<string, NumericalDataScalar>();
    for (const row of value.frame) {
        if (!isRecord(row) || !isTrimmedNonemptyString(row.unitId) || frame.has(row.unitId)
            || !isNumericalDataRecordedValue(row.value, observed.study.attribute)) return false;
        frame.set(row.unitId, row.value);
    }
    return new Set(drawUnitIds).size === drawUnitIds.length && observed.records.every((record, index) => {
        const source = frame.get(record.unitId);
        return drawUnitIds[index] === record.unitId && source !== undefined && same(record.value, source);
    });
}

function validatesComparison(value: unknown): boolean {
    if (!isRecord(value) || value.kind !== 'comparative-samples' || (value.statistics !== 'mean-mad' && value.statistics !== 'median-iqr')
        || !dense(value.groups) || value.groups.length !== 2) return false;
    const [first, second] = value.groups;
    if (!isNumericalDataBackbone(first) || !isNumericalDataBackbone(second)
        || first.study.id === second.study.id || first.study.populationName === second.study.populationName
        || first.study.observationalUnitName !== second.study.observationalUnitName
        || !sameAttribute(first.study.attribute, second.study.attribute)
        || !sameAxis(first.plots.valueAxis, second.plots.valueAxis) || !sameAxis(first.plots.countAxis, second.plots.countAxis)) return false;
    const left = comparativeStatistics(first, value.statistics), right = comparativeStatistics(second, value.statistics);
    if (left.spread.numerator <= 0 || right.spread.numerator <= 0) return false;
    const centerOrder = compareAffineScalars(left.center, right.center);
    const spreadOrder = compareAffineScalars(left.spread, right.spread);
    const high = centerOrder < 0 ? right.center : left.center;
    const low = centerOrder < 0 ? left.center : right.center;
    const gap = affineCoefficientArithmetic('subtraction', high, low);
    if (value.profile === 'independent-population-samples') {
        return dense(value.sampling) && value.sampling.length === 2
            && matchesFrame(value.sampling[0], first) && matchesFrame(value.sampling[1], second)
            && value.centerOrder === centerOrder && value.spreadOrder === spreadOrder
            && dense(value.gapToSpreadOrders) && value.gapToSpreadOrders.length === 2
            && value.gapToSpreadOrders[0] === compareAffineScalars(gap.result, left.spread)
            && value.gapToSpreadOrders[1] === compareAffineScalars(gap.result, right.spread);
    }
    if (value.profile !== 'spread-scaled-overlap' || spreadOrder !== 0 || !same(value.commonSpread, left.spread)) return false;
    const ratio = affineCoefficientArithmetic('division', gap.result, left.spread);
    const shared = commonRecordedValues(first, second);
    const {sharedRecordedValues} = value;
    return exactWork(value.centerDifference, gap) && exactWork(value.gapInSpreads, ratio)
        && dense(sharedRecordedValues) && sharedRecordedValues.length === shared.length
        && shared.every((entry, index) => same(sharedRecordedValues[index], entry));
}

export function isComparativeSamplesProblem(value: unknown): value is ComparativeSamplesProblem {
    try { return validatesComparison(value); }
    catch { return false; }
}
