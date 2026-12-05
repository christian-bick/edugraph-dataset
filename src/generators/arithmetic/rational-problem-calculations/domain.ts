import type {ArithmeticOperation, ExactNumericLiteral as Literal, ExactNumericalExpressionNode as Node,
    RationalProblemCalculationProblem} from '../../../types/problems.ts';
import {makeCoordinateNotation} from '../../coordinate/coordinate-helpers.ts';
import {orderedContextMetadata} from '../../number/ordered-context-helpers.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {makeSignedRationalAxis, makeSignedRationalLocation} from '../../number/signed-rational-axis-helpers.ts';
import {buildExactNumericCalculation} from '../exact-numeric-calculation-helpers.ts';
import type {BinaryProfile} from './spec.ts';

type Operand = Pick<Literal, 'value' | 'notation'>;
type BinaryFrame = readonly [Operand, Operand];
type FormFrame = readonly [numerator: number, denominator: number, referenceCents: number, adjustmentCents: number];
type ToolFrame = readonly [denominator: number, startTick: number, firstJump: number, secondJump: number];
type EstimateFrame = readonly [firstCents: number, secondCents: number, thirdCents: number, plausibleCents: number, implausibleCents: number];

export const metricContexts = ['temperature', 'elevation'] as const;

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
    division: [[cents(-250), integer(2)], [integer(-3), cents(125)], [cents(-175), cents(50)]],
    'fraction-over-integer': [[fraction(-3, 4), integer(2)], [fraction(-5, 6), integer(3)], [fraction(-7, 5), integer(4)]],
    'integer-over-fraction': [[integer(-2), fraction(3, 4)], [integer(-3), fraction(4, 5)], [integer(-2), fraction(5, 6)]],
    'fraction-over-fraction': [[fraction(-3, 5), fraction(4, 5)], [fraction(-5, 6), fraction(2, 3)],
        [fraction(-7, 8), fraction(3, 5)]]
} as const satisfies Record<BinaryProfile, readonly BinaryFrame[]>;

export const formFrames = {
    decimal: [[3, 4, 2480, 135], [3, 5, 3550, 175], [1, 2, 3260, 230]],
    percentage: [[1, 4, 4800, 150], [1, 2, 3860, 230], [1, 5, 3500, 120]]
} as const satisfies Record<'decimal' | 'percentage', readonly FormFrame[]>;

// Reserve two outside ticks for arrow endpoints on an axis with at most eleven ticks.
export const toolFrames: readonly ToolFrame[] = [20, 4].flatMap(denominator => [-5, -4, -3, -2].flatMap(start =>
    [1, 2, 3, 4].filter(middle => middle - start <= 8).flatMap(middle => [-3, -2, -1, 0, 1]
        .filter(end => end < middle)
        .map(end => [denominator, start, middle - start, end - middle] as const))));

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
    Extract<RationalProblemCalculationProblem, {profile: 'binary'}> {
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
    Extract<RationalProblemCalculationProblem, {profile: 'form'}> {
    const factor = literal('factor', value(numerator, denominator, kind === 'decimal' ? 'decimal' : 'fraction'));
    const original = literal('original', kind === 'decimal' ? fraction(numerator, denominator) : integer(100 * numerator / denominator));
    const reference = literal('reference', cents(referenceCents));
    const adjustment = literal('adjustment', cents(adjustmentCents));
    return {kind: 'rational-problem-calculations', profile: 'form', conversion: {kind, original}, factor, reference, adjustment,
        calculation: calculation(chain('multiplication', 'subtraction', factor, reference, adjustment), 100, 'nonnegative-rational')};
}

export function buildTool([denominator, startTick, firstJump, secondJump]: ToolFrame):
    Extract<RationalProblemCalculationProblem, {profile: 'tool'}> {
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

function estimateCalculation(first: Operand, second: Operand, third: Operand) {
    return calculation(chain('addition', 'subtraction', literal('initial', first), literal('increase', second), literal('decrease', third)), 10);
}

export function buildEstimate([first, second, third, plausible, implausible]: EstimateFrame, inBounds: boolean):
    Extract<RationalProblemCalculationProblem, {profile: 'estimate'}> {
    return {kind: 'rational-problem-calculations', profile: 'estimate', calculation: estimateCalculation(cents(first), cents(second), cents(third)),
        lower: estimateCalculation(tenths(Math.floor(first / 10)), tenths(Math.floor(second / 10)), tenths(Math.ceil(third / 10))),
        upper: estimateCalculation(tenths(Math.ceil(first / 10)), tenths(Math.ceil(second / 10)), tenths(Math.floor(third / 10))),
        proposed: literal('proposed', cents(inBounds ? plausible : implausible))};
}
