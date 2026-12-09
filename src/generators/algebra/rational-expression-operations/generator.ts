import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RationalExpressionOperationProblem} from '../../../types/problems.ts';
import type {RationalExpressionOperand} from '../../../types/rational-expression-operation-problems.ts';
import {evaluatePolynomialAt, rationalExpressionOperations, splitPolynomial} from '../../../types/problem-guards/rational-expression-operation.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {RationalExpressionOperationsGeneratorSchema, type RationalExpressionOperationsGeneratorConfig} from './spec.ts';

function integerPair(operand: RationalExpressionOperand, input: number): readonly [number, number] {
    return [evaluatePolynomialAt(operand.numerator.coefficients, input), evaluatePolynomialAt(operand.denominator.coefficients, input)];
}

export class RationalExpressionOperationsGenerator implements ProblemGenerator<RationalExpressionOperationProblem, RationalExpressionOperationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RationalExpressionOperationsGeneratorSchema;

    generate(config: RationalExpressionOperationsGeneratorConfig): ProblemStub<RationalExpressionOperationProblem> {
        validateConfigFields('rational-expression-operations', config, ['relation']);
        const relation = config.relation;
        if (!relation || !['sum', 'difference', 'product', 'quotient', 'closure'].includes(relation)) {
            throw new GeneratorValidationError('rational-expression-operations', 'Choose an expression operation or the closure relation.');
        }
        const operation = relation === 'closure' ? pick(['sum', 'difference', 'product', 'quotient'] as const) : relation;
        const pool = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
        const nextRoot = () => pool.splice(randomInteger(0, pool.length - 1), 1)[0];
        const firstPole = nextRoot(), secondPole = nextRoot(), divisorZero = nextRoot(), extra = nextRoot();
        const additive = operation === 'sum' || operation === 'difference';
        const commonPole = additive && random() < 0.3;
        const rightPoles = commonPole ? [firstPole] : [secondPole];
        // A shared denominator factor makes the LCD distinct from the product.
        if (additive && !commonPole && random() < 0.5) rightPoles.push(firstPole);
        const leftZeros = operation === 'product' ? [secondPole] : operation === 'quotient' ? [divisorZero]
            : random() < 0.5 ? [firstPole, extra] : [extra];
        if (!additive && random() < 0.5) leftZeros.push(extra);
        const left = {numerator: splitPolynomial(leftZeros), denominator: splitPolynomial([firstPole])};
        const right = {numerator: splitPolynomial([divisorZero]), denominator: splitPolynomial(rightPoles)};
        const input = randomInteger(5, 9);
        return {data: {left, right, operation, ...rationalExpressionOperations(left, right),
            example: {input, left: integerPair(left, input), right: integerPair(right, input)}}};
    }
}
