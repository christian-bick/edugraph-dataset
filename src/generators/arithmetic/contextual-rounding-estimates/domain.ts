import {arithmeticTraceResult} from '../../../types/problem-guards/arithmetic-error-trace.ts';
import {contextualEstimateOptions, roundContextualQuantity} from '../../../types/problem-guards/contextual-rounding.ts';
import type {ArithmeticOperation, ContextualRoundingEstimateProblem} from '../../../types/problems.ts';

type Operands = readonly [number, number];
type Place = 10 | 100;
type Frame = Readonly<{
    operands: Operands;
    tolerance: number;
    smallestResult: number;
    largestResult: number;
}>;

export const estimatePlaces = [10, 100] as const;
const changesNearTens = [[-3, 1], [-2, 3], [1, -3], [2, -1], [3, 2]] as const;
const changesNearHundreds = [[-9, 7], [-8, 8], [-7, 9], [7, 7], [8, 9], [9, 8]] as const;

function operationsOperands(place: Place): Operands[] {
    const [leftAnchors, rightAnchors, changes] = place === 10
        ? [[170, 180, 230, 260, 280, 330, 360], [130, 140, 150, 160, 170], changesNearTens] as const
        : [[200, 300, 400], [100, 200], changesNearHundreds] as const;

    return leftAnchors.flatMap(left => rightAnchors.flatMap(right =>
        changes.map(([stepLeft, stepRight]) => [left + stepLeft, right + stepRight] as const)));
}

function divisionOperands(place: Place): Operands[] {
    const anchors = place === 10 ? [140, 150, 160, 170] : [200, 300];
    const offsets = place === 10 ? [-2, -1, 1, 2] : [-12, -11, -9, -8, 8, 9, 11, 12];
    return anchors.flatMap(anchor => offsets.flatMap(offset => [2, 3, 4].flatMap(quotient => {
        const right = anchor + offset;
        const left = right * quotient;
        return left < 1_000 ? [[left, right] as const] : [];
    })));
}

function frame(operation: ArithmeticOperation, operands: Operands, intendedPlace: Place): Frame | undefined {
    const tolerance = Math.max(...operands.map(value => Math.abs(value - roundContextualQuantity(value, intendedPlace))));
    const sample: ContextualRoundingEstimateProblem = {
        kind: 'contextual-rounding-estimate', operation, operands, tolerance, places: estimatePlaces, threshold: 1
    };
    const options = contextualEstimateOptions(sample).filter(option => option.adequate);
    if (options.at(-1)?.place !== intendedPlace) return undefined;

    const results = [arithmeticTraceResult(operation, operands),
        ...options.map(({roundedOperands}) => arithmeticTraceResult(operation, roundedOperands))];
    if (!results.every(result => Number.isSafeInteger(result) && result > 0)) return undefined;

    return {operands, tolerance, smallestResult: Math.min(...results), largestResult: Math.max(...results)};
}

export const estimateOperations = ['addition', 'subtraction', 'multiplication', 'division'] as const;

function framesFor(operation: ArithmeticOperation, place: Place): Frame[] {
    const operands = operation === 'division' ? divisionOperands(place) : operationsOperands(place);
    return operands.flatMap(pair => {
        const candidate = frame(operation, pair, place);
        return candidate ? [candidate] : [];
    });
}

function operationFrames(operation: ArithmeticOperation): Record<Place, readonly Frame[]> {
    return {10: framesFor(operation, 10), 100: framesFor(operation, 100)};
}

export const estimateFrames = {
    addition: operationFrames('addition'),
    subtraction: operationFrames('subtraction'),
    multiplication: operationFrames('multiplication'),
    division: operationFrames('division')
} satisfies Record<ArithmeticOperation, Record<Place, readonly Frame[]>>;

export function estimateThreshold(frame: Frame, meetsThreshold: boolean, gap: number): number {
    return meetsThreshold ? Math.max(1, frame.smallestResult - gap) : frame.largestResult + gap;
}
