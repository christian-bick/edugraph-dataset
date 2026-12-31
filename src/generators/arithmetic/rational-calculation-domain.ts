import {random} from '../../lib/random.ts';
import type {ArithmeticOperation, ExactNumericLiteral as Literal, ExactNumericalExpressionNode as Node,
    RationalBinaryCalculationProblem, RationalCalculatorCalculationProblem, RationalEstimateCalculationProblem,
    RationalFormCalculationProblem, RationalLineCalculationProblem} from '../../types/problems.ts';
import {makeCoordinateNotation} from '../coordinate/coordinate-helpers.ts';
import {orderedContextMetadata} from '../number/ordered-context-helpers.ts';
import {makeSignedRational} from '../number/signed-rational-helpers.ts';
import {makeSignedRationalAxis, makeSignedRationalLocation} from '../number/signed-rational-axis-helpers.ts';
import {buildExactNumericCalculation} from './exact-numeric-calculation-helpers.ts';

type Operand = Pick<Literal, 'value' | 'notation'>;
type BinaryFrame = readonly [Operand, Operand];
export type FormFrame = readonly [numerator: number, denominator: number, referenceCents: number, adjustmentCents: number];
type ToolFrame = readonly [denominator: number, startTick: number, firstJump: number, secondJump: number];
type CalculatorFrame = readonly [firstThousandths: number, secondThousandths: number, thirdThousandths: number];
type EstimateFrame = readonly [firstCents: number, secondCents: number, thirdCents: number, plausibleCents: number, implausibleCents: number];

export const metricContexts = ['temperature', 'elevation'] as const;
export const drawCalculationFrame = <Value>(frames: readonly Value[]): Value => frames[Math.floor(random() * frames.length)]!;

function value(numerator: number, denominator: number, kind: Operand['notation']['kind'], scale = 2): Operand {
    const scalar = makeSignedRational(numerator, denominator);
    return {value: scalar, notation: makeCoordinateNotation(scalar, kind, scale)};
}

const integer = (amount: number): Operand => value(amount, 1, 'integer');
const fraction = (numerator: number, denominator: number): Operand => value(numerator, denominator, 'fraction');
const cents = (amount: number): Operand => value(amount, 100, 'decimal');
const tenths = (amount: number): Operand => value(amount, 10, 'decimal', 1);

export const binaryFrames = {
    addition: [[integer(-2), cents(75)], [fraction(-3, 4), cents(125)], [integer(-1), fraction(3, 5)]],
    subtraction: [[cents(-150), fraction(3, 4)], [fraction(-5, 4), integer(2)], [integer(-1), cents(125)]],
    multiplication: [[integer(-2), cents(75)], [fraction(-3, 4), cents(40)], [integer(-2), fraction(3, 5)]],
    'decimal-by-integer': [[cents(-250), integer(2)]],
    'integer-by-decimal': [[integer(-3), cents(125)]],
    'decimal-by-decimal': [[cents(-175), cents(50)]],
    'fraction-over-integer': [[fraction(-3, 4), integer(2)], [fraction(-5, 6), integer(3)], [fraction(-7, 5), integer(4)]],
    'integer-over-fraction': [[integer(-2), fraction(3, 4)], [integer(-3), fraction(4, 5)], [integer(-2), fraction(5, 6)]],
    'fraction-over-fraction': [[fraction(-3, 5), fraction(4, 5)], [fraction(-5, 6), fraction(2, 3)],
        [fraction(-7, 8), fraction(3, 5)]]
} as const satisfies Record<string, readonly BinaryFrame[]>;
export type BinaryProfile = keyof typeof binaryFrames;

export const formFrames = {
    decimal: [[3, 16, 4000, 135], [5, 16, 6000, 175], [7, 16, 7000, 230]],
    percentage: [[1, 4, 4800, 150], [1, 2, 3860, 230], [1, 5, 3500, 120]]
} as const satisfies Record<'decimal' | 'percentage', readonly FormFrame[]>;

// Reserve two outside ticks for arrow endpoints on an axis with at most eleven ticks.
export const toolFrames: readonly ToolFrame[] = [20, 4].flatMap(denominator => [-5, -4, -3, -2].flatMap(start =>
    [1, 2, 3, 4].filter(middle => middle - start <= 8).flatMap(middle => [-3, -2, -1, 0, 1]
        .filter(end => end < middle)
        .map(end => [denominator, start, middle - start, end - middle] as const))));

export const calculatorFrames = [[1127, -2849, 1207], [-1743, 2059, -410], [2043, -3701, 2076],
    [2884, -3551, 471], [-2902, 1837, 2573], [-2315, 3956, -589]] as const satisfies readonly CalculatorFrame[];

export const estimateFrames = [[-642, 176, 58, -520, 520], [-768, 291, 48, -515, -800],
    [-583, 136, 139, -585, -425]] as const satisfies readonly EstimateFrame[];

const literal = (id: string, operand: Operand): Literal => ({id, kind: 'number', ...operand});
const binary = (id: string, operation: ArithmeticOperation, left: Node, right: Node): Node =>
    ({id, kind: 'binary', operation, left, right});

function calculation(expression: Node, upper: number, domain: 'rational' | 'nonnegative-rational' = 'rational') {
    return buildExactNumericCalculation(expression, {domain, maximumAbsoluteValue: {numerator: upper, denominator: 1},
        maximumNodes: 6, maximumDepth: 4, maximumExponent: 0});
}

function chain(firstOperation: ArithmeticOperation, secondOperation: ArithmeticOperation, first: Literal, second: Literal, third: Literal): Node {
    return binary('answer', secondOperation,
        {kind: 'group', id: 'group', expression: binary('intermediate', firstOperation, first, second)}, third);
}

export function buildBinary(profile: BinaryProfile, frame: BinaryFrame, context: typeof metricContexts[number]):
    RationalBinaryCalculationProblem {
    const nested = profile.includes('-over-');
    const operation = profile === 'addition' || profile === 'subtraction' || profile === 'multiplication' ? profile : 'division';
    const operands = [literal('first', frame[0]), literal('second', frame[1])] as const;
    const data = {kind: 'rational-problem-calculations', profile: 'binary', operands, layout: nested ? 'stacked-fraction' : 'infix',
        context: orderedContextMetadata(context), calculation: calculation(binary('answer', operation, ...operands), 5)} as const;
    if (operation !== 'division') return {...data, operation};
    const {numerator, denominator} = operands[1].value;
    const reciprocal = literal('reciprocal', numerator === 1 ? integer(denominator) : fraction(denominator, numerator));
    return {...data, operation, reciprocal};
}

export function buildForm(kind: keyof typeof formFrames, [numerator, denominator, referenceCents, adjustmentCents]: FormFrame):
    RationalFormCalculationProblem {
    const decimal = kind === 'decimal';
    const factor = literal('factor', value(numerator, denominator, decimal ? 'decimal' : 'fraction', denominator === 16 ? 4 : 3));
    const original = literal('original', kind === 'decimal' ? fraction(numerator, denominator) : integer(100 * numerator / denominator));
    const reference = literal('reference', decimal ? integer(referenceCents / 100) : cents(referenceCents));
    const adjustment = literal('adjustment', cents(adjustmentCents));
    return {kind: 'rational-problem-calculations', profile: 'form', conversion: {kind, original}, factor, reference, adjustment,
        calculation: calculation(chain('multiplication', 'subtraction', factor, reference, adjustment), 100, 'nonnegative-rational')};
}

export function buildTool([denominator, startTick, firstJump, secondJump]: ToolFrame):
    RationalLineCalculationProblem {
    const middle = startTick + firstJump;
    const end = middle + secondJump;
    const firstTick = Math.min(0, startTick, middle, end) - 1;
    const lastTick = Math.max(0, startTick, middle, end) + 1;
    const axis = makeSignedRationalAxis(makeSignedRational(1, denominator), firstTick, lastTick);
    const positions = [startTick, middle, end].map(tick => makeSignedRationalLocation(axis, tick - firstTick));
    const start = literal('start', value(startTick, denominator, 'decimal'));
    const first = literal('first-jump', value(firstJump, denominator, 'decimal'));
    const second = literal('second-jump', value(secondJump, denominator, 'decimal'));
    return {kind: 'rational-problem-calculations', profile: 'tool', axis,
        positions: [positions[0]!, positions[1]!, positions[2]!], displacements: [first, second],
        calculation: calculation(chain('addition', 'addition', start, first, second), 5)};
}

export function buildCalculatorTool([firstChange, secondChange, thirdChange]: CalculatorFrame): RationalCalculatorCalculationProblem {
    const start = literal('start', value(0, 1000, 'decimal', 3));
    const first = literal('first-jump', value(firstChange, 1000, 'decimal', 3));
    const second = literal('second-jump', value(secondChange, 1000, 'decimal', 3));
    const third = literal('third-jump', value(thirdChange, 1000, 'decimal', 3));
    const priorMoves: Node = {kind: 'group', id: 'continued', expression: chain('addition', 'addition', start, first, second)};
    const expression = binary('total', 'addition', priorMoves, third);
    const calculation = buildExactNumericCalculation(expression, {domain: 'rational', maximumAbsoluteValue: {numerator: 5, denominator: 1},
        maximumNodes: 9, maximumDepth: 6, maximumExponent: 0});
    return {kind: 'rational-problem-calculations', profile: 'calculator-tool', calculation, displacements: [first, second, third],
        positions: [start.value, first.value, makeSignedRational(firstChange + secondChange, 1000), calculation.finalValue]};
}

function estimateCalculation(first: Operand, second: Operand, third: Operand) {
    return calculation(chain('addition', 'subtraction', literal('initial', first), literal('increase', second), literal('decrease', third)), 10);
}

export function buildEstimate([first, second, third, plausible, implausible]: EstimateFrame, inBounds: boolean):
    RationalEstimateCalculationProblem {
    return {kind: 'rational-problem-calculations', profile: 'estimate', calculation: estimateCalculation(cents(first), cents(second), cents(third)),
        lower: estimateCalculation(tenths(Math.floor(first / 10)), tenths(Math.floor(second / 10)), tenths(Math.ceil(third / 10))),
        upper: estimateCalculation(tenths(Math.ceil(first / 10)), tenths(Math.ceil(second / 10)), tenths(Math.floor(third / 10))),
        proposed: literal('proposed', cents(inBounds ? plausible : implausible))};
}
