import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {arithmeticMethodOperationValue, isArithmeticMethodPairProblem} from '../../../types/problem-guards/arithmetic-method-pair.ts';
import type {ArithmeticMethod, ArithmeticMethodPairProblem, ArithmeticOperation, NumericalExpressionNode} from '../../../types/problems.ts';
import {ArithmeticMethodPairsGeneratorSchema, type ArithmeticMethodPairsGeneratorConfig} from './spec.ts';

const generatorId = 'arithmetic-method-pairs';

function drawInteger(minimum: number, maximum: number): number {
    return minimum + Math.floor(random() * (maximum - minimum + 1));
}

function choose<T>(choices: readonly T[]): T {
    return choices[drawInteger(0, choices.length - 1)]!;
}

function grouped(expression: NumericalExpressionNode): NumericalExpressionNode {
    return {kind: 'group', expression, value: expression.value};
}

function expression(value: number | NumericalExpressionNode): NumericalExpressionNode {
    return typeof value === 'number' ? {kind: 'number', value} : value;
}

function calculation(operation: ArithmeticOperation, left: number | NumericalExpressionNode,
    right: number | NumericalExpressionNode): NumericalExpressionNode {
    const lhs = expression(left);
    const rhs = expression(right);
    return {kind: 'operation', operation, left: lhs, right: rhs, value: arithmeticMethodOperationValue(operation, lhs.value, rhs.value)};
}

function roundAndCompensate(operation: Exclude<ArithmeticOperation, 'division'>, left: number, right: number): ArithmeticMethod {
    const rounded = Math.ceil(right / 10) * 10;
    const adjustment = rounded - right;
    const correction = operation === 'subtraction' ? 'addition' : 'subtraction';
    return {
        kind: 'round-and-compensate',
        rewrites: [calculation('subtraction', rounded, adjustment)],
        expression: calculation(correction, grouped(calculation(operation, left, rounded)),
            operation === 'multiplication' ? left : adjustment)
    };
}

function placeValueMethod(operation: 'addition' | 'subtraction', left: number, right: number): ArithmeticMethod {
    const leftOnes = left % 10 + (operation === 'subtraction' ? 10 : 0);
    const rightOnes = right % 10;
    const leftTens = left - leftOnes;
    const rightTens = right - rightOnes;
    return {
        kind: operation === 'addition' ? 'place-value-sums' : 'place-value-differences',
        rewrites: [calculation('addition', leftTens, leftOnes), calculation('addition', rightTens, rightOnes)],
        expression: calculation('addition', grouped(calculation(operation, leftTens, rightTens)),
            grouped(calculation(operation, leftOnes, rightOnes)))
    };
}

function pair(operation: ArithmeticOperation, left: number, right: number, first: ArithmeticMethod,
    second: ArithmeticMethod): ArithmeticMethodPairProblem {
    return {kind: 'arithmetic-method-pair', operation, operands: [left, right],
        result: arithmeticMethodOperationValue(operation, left, right), methods: [first, second]};
}

function addition(): ArithmeticMethodPairProblem {
    const left = choose([76, 77, 78, 79, 81, 82, 83, 84, 85, 86]);
    const right = drawInteger(27, 29);
    return pair('addition', left, right, placeValueMethod('addition', left, right), roundAndCompensate('addition', left, right));
}

function subtraction(): ArithmeticMethodPairProblem {
    const left = 10 * drawInteger(6, 9) + drawInteger(1, 6);
    const right = 10 * drawInteger(2, 4) + drawInteger(7, 9);
    return pair('subtraction', left, right, placeValueMethod('subtraction', left, right), roundAndCompensate('subtraction', left, right));
}

function multiplication(): ArithmeticMethodPairProblem {
    const left = drawInteger(12, 30);
    const rightTens = choose([10, 20]);
    const right = rightTens + 9;
    const partialProducts: ArithmeticMethod = {
        kind: 'partial-products',
        rewrites: [calculation('addition', rightTens, 9)],
        expression: calculation('addition', grouped(calculation('multiplication', left, rightTens)),
            grouped(calculation('multiplication', left, 9)))
    };
    return pair('multiplication', left, right, partialProducts, roundAndCompensate('multiplication', left, right));
}

function division(): ArithmeticMethodPairProblem {
    const [firstFactor, secondFactor] = choose([[3, 4], [3, 5], [4, 4], [3, 6], [4, 5]] as const);
    const divisor = firstFactor * secondFactor;
    const tensPart = 10 * drawInteger(2, 3) * divisor;
    const onesPart = drawInteger(1, 9) * divisor;
    const dividend = tensPart + onesPart;
    const partialQuotients: ArithmeticMethod = {
        kind: 'partial-quotients',
        rewrites: [calculation('addition', tensPart, onesPart)],
        expression: calculation('addition', grouped(calculation('division', tensPart, divisor)),
            grouped(calculation('division', onesPart, divisor)))
    };
    const successiveDivision: ArithmeticMethod = {
        kind: 'successive-division',
        rewrites: [calculation('multiplication', firstFactor, secondFactor)],
        expression: calculation('division', grouped(calculation('division', dividend, firstFactor)), secondFactor)
    };
    return pair('division', dividend, divisor, partialQuotients, successiveDivision);
}

const builders = {addition, subtraction, multiplication, division} satisfies Record<ArithmeticOperation, () => ArithmeticMethodPairProblem>;

export class ArithmeticMethodPairsGenerator implements ProblemGenerator<ArithmeticMethodPairProblem, ArithmeticMethodPairsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = ArithmeticMethodPairsGeneratorSchema;

    generate(config: ArithmeticMethodPairsGeneratorConfig): ProblemStub<ArithmeticMethodPairProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const profile = config.profile!;
        if (!Object.hasOwn(builders, profile)) throw new GeneratorValidationError(generatorId, 'Expected one reviewed arithmetic profile.');
        const data = builders[profile]();
        if (!isArithmeticMethodPairProblem(data)) throw new GeneratorValidationError(generatorId, 'Expected two exact arithmetic methods.');
        return {data};
    }
}
