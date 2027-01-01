import {affineCalculusIntegral, affineCalculusValue, calculusFraction, isCalculusAffineRule, isExactCalculusValue,
    type CalculusAffineRule, type CalculusInterval} from './calculus-affine.ts';
import {addAffineScalars, divideAffineScalars} from './problem-guards/algebra-affine.ts';
import {isDenseArray, isRecord, isSafeInteger} from './problem-guards/values.ts';
import type {AlgebraicScalar} from './problems.ts';

export type RateAccumulationScenario = 'tank' | 'hopper';
export type RateAccumulationTask = 'stock' | 'meaning' | 'theorem';

export type AccumulationStripStep = Readonly<{width: AlgebraicScalar; change: AlgebraicScalar; average: AlgebraicScalar}>;
export type AccumulationStrip = Readonly<{at: number; height: AlgebraicScalar; refinements: readonly AccumulationStripStep[]}>;

export type RateAccumulationProblem = Readonly<{
    kind: 'rate-accumulations';
    task: RateAccumulationTask;
    scenario: RateAccumulationScenario;
    interval: CalculusInterval;
    rule: CalculusAffineRule;
    zeroAt: number;
    initialStock: number;
    changes: readonly [AlgebraicScalar, AlgebraicScalar];
    netChange: AlgebraicScalar;
    finalStock: AlgebraicScalar;
    primitive: Readonly<{quadratic: AlgebraicScalar; linear: number; endpoints: readonly [AlgebraicScalar, AlgebraicScalar]}> | null;
    strip: AccumulationStrip | null;
}>;

export function accumulationStrip(rule: CalculusAffineRule, at: number): AccumulationStrip {
    const anchor = calculusFraction(at);
    const widths = [calculusFraction(-1, 2), calculusFraction(-1, 4), calculusFraction(1, 4), calculusFraction(1, 2)];
    return {at, height: affineCalculusValue(rule, anchor), refinements: widths.map(width => {
        const change = affineCalculusIntegral(rule, anchor, addAffineScalars(anchor, width));
        return {width, change, average: divideAffineScalars(change, width)};
    })};
}

export function rateAccumulation(task: RateAccumulationTask, scenario: RateAccumulationScenario, interval: CalculusInterval,
    rule: CalculusAffineRule, zeroAt: number, initialStock: number, at: number): RateAccumulationProblem {
    const [start, end] = interval.map(value => calculusFraction(value));
    const zero = calculusFraction(zeroAt);
    const changes = [affineCalculusIntegral(rule, start!, zero), affineCalculusIntegral(rule, zero, end!)] as const;
    const netChange = addAffineScalars(...changes);
    return {kind: 'rate-accumulations', task, scenario, interval, rule, zeroAt, initialStock, changes, netChange,
        finalStock: addAffineScalars(calculusFraction(initialStock), netChange),
        primitive: task === 'stock' ? {
            quadratic: calculusFraction(rule.slope, 2),
            linear: rule.intercept,
            endpoints: [affineCalculusIntegral(rule, calculusFraction(0), start!), affineCalculusIntegral(rule, calculusFraction(0), end!)]
        } : null,
        strip: task === 'theorem' ? accumulationStrip(rule, at) : null};
}

export function isRateAccumulationProblem(data: unknown): data is RateAccumulationProblem {
    if (!isRecord(data) || data.kind !== 'rate-accumulations') return false;
    const {task, scenario, interval, rule, zeroAt, initialStock, strip, changes, primitive} = data;
    if ((task !== 'stock' && task !== 'meaning' && task !== 'theorem') || (scenario !== 'tank' && scenario !== 'hopper')
        || !isDenseArray(interval) || interval.length !== 2 || !interval.every((x): x is number => isSafeInteger(x) && x >= 0 && x <= 12)
        || !isCalculusAffineRule(rule) || !isSafeInteger(zeroAt) || !isSafeInteger(initialStock) || initialStock < 0 || initialStock > 500
        || !isDenseArray(changes) || changes.length !== 2) return false;
    const [start, end] = [interval[0]!, interval[1]!];
    if (!(start < zeroAt && zeroAt < end) || rule.slope * zeroAt + rule.intercept !== 0) return false;
    if (task === 'theorem' && (!isRecord(strip) || !isSafeInteger(strip.at) || strip.at <= start || strip.at >= end)) return false;
    const expected = rateAccumulation(task, scenario, [start, end], rule, zeroAt, initialStock, isRecord(strip) ? strip.at as number : start);
    if (!expected.changes.every((change, index) => isExactCalculusValue(changes[index], change))
        || !isExactCalculusValue(data.netChange, expected.netChange) || !isExactCalculusValue(data.finalStock, expected.finalStock)
        || expected.finalStock.numerator < 0
        || initialStock * expected.changes[0].denominator + expected.changes[0].numerator < 0) return false;
    if (expected.primitive) {
        if (!isRecord(primitive) || !isExactCalculusValue(primitive.quadratic, expected.primitive.quadratic)
            || primitive.linear !== expected.primitive.linear || !isDenseArray(primitive.endpoints) || primitive.endpoints.length !== 2) return false;
        const {endpoints} = primitive;
        if (!expected.primitive.endpoints.every((value, index) => isExactCalculusValue(endpoints[index], value))) return false;
    } else if (primitive !== null) return false;
    if (!expected.strip) return strip === null;
    if (!isRecord(strip) || !isExactCalculusValue(strip.height, expected.strip.height) || !isDenseArray(strip.refinements)
        || strip.refinements.length !== expected.strip.refinements.length) return false;
    const refinements = strip.refinements;
    return expected.strip.refinements.every(({width, change, average}, index) => {
        const step = refinements[index];
        return isRecord(step) && isExactCalculusValue(step.width, width)
            && isExactCalculusValue(step.change, change) && isExactCalculusValue(step.average, average);
    });
}
