import type {FunctionPoint, FunctionSegment} from './functions-and-bivariate-statistics.ts';
import {sameStatementEvidence} from './problem-guards/algebra-statement.ts';
import {isDenseArray, isRecord, isSafeInteger} from './problem-guards/values.ts';

export type GraphDifferentiationTask = 'derivative' | 'primitive';
type SlopeEnds = readonly [leftStart: number, leftEnd: number, rightStart: number, rightEnd: number];
export type FunctionDerivativeGraphProblem = Readonly<{
    kind: 'function-derivative-graphs';
    task: GraphDifferentiationTask;
    slopes: SlopeEnds;
    domain: readonly [-3, 3];
    valueAtZero: number;
    anchored: boolean;
    functionGraph: readonly FunctionSegment[];
    derivativeGraph: readonly [FunctionSegment, FunctionSegment];
    references: readonly Readonly<{input: number; functionValue: number; slope: number}>[];
    derivativeZeros: readonly [number, number];
    slopeChange: Readonly<{input: 0; before: number; after: number}> | null;
}>;

function graphSegment(start: FunctionPoint, end: FunctionPoint, control?: FunctionPoint): FunctionSegment {
    const direction = end.y > start.y ? 'increasing' : end.y < start.y ? 'decreasing' : 'constant';
    return control ? {start, end, control, direction, form: 'curved'} : {start, end, direction, form: 'straight'};
}

export function functionDerivativeGraph(task: GraphDifferentiationTask, slopes: SlopeEnds,
    valueAtZero: number, anchored: boolean): FunctionDerivativeGraphProblem {
    const [leftStart, leftEnd, rightStart, rightEnd] = slopes;
    const leftValue = valueAtZero - 3 * (leftStart + leftEnd) / 2;
    const local = (start: -3 | 0, initial: number, from: number, to: number) => {
        const rateOfSlope = (to - from) / 3;
        const zero = start - from / rateOfSlope;
        const slopeAt = (x: number) => rateOfSlope * (x - start) + from;
        const pointAt = (x: number) => ({x, y: initial + (x - start) * (from + rateOfSlope * (x - start) / 2)});
        const part = (lower: number, upper: number) => graphSegment(pointAt(lower), pointAt(upper),
            {x: (lower + upper) / 2, y: pointAt(lower).y + (upper - lower) * slopeAt(lower) / 2});
        return {
            zero,
            segments: [part(start, zero), part(zero, start + 3)],
            derivative: graphSegment({x: start, y: from}, {x: start + 3, y: to}),
            references: [start + 1, start + 2].map(input => ({input, functionValue: pointAt(input).y, slope: slopeAt(input)}))
        };
    };
    const left = local(-3, leftValue, leftStart, leftEnd);
    const right = local(0, valueAtZero, rightStart, rightEnd);
    return {kind: 'function-derivative-graphs', task, slopes, valueAtZero, anchored, domain: [-3, 3],
        functionGraph: [...left.segments, ...right.segments], derivativeGraph: [left.derivative, right.derivative],
        references: [...left.references, ...right.references], derivativeZeros: [left.zero, right.zero],
        slopeChange: leftEnd === rightStart ? null : {input: 0, before: leftEnd, after: rightStart}};
}

export function isFunctionDerivativeGraphProblem(value: unknown): value is FunctionDerivativeGraphProblem {
    if (!isRecord(value) || value.kind !== 'function-derivative-graphs') return false;
    const {task, slopes, valueAtZero, anchored} = value;
    if ((task !== 'derivative' && task !== 'primitive') || typeof anchored !== 'boolean'
        || !isSafeInteger(valueAtZero) || Math.abs(valueAtZero) > 4 || !isDenseArray(slopes) || slopes.length !== 4
        || !slopes.every((slope): slope is number => slope === -4 || slope === -2 || slope === 2 || slope === 4)) return false;
    const [a, b, c, d] = [slopes[0]!, slopes[1]!, slopes[2]!, slopes[3]!];
    if (Math.abs(b - a) !== 6 || Math.abs(d - c) !== 6
        || (task === 'derivative' ? b === c || anchored : b !== c || !anchored && valueAtZero !== 0)) return false;
    return sameStatementEvidence(functionDerivativeGraph(task, [a, b, c, d], valueAtZero, anchored), value);
}
