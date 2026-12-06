import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ScientificNotationArithmeticProblem} from '../../../types/problems.ts';
import {scientificValue} from '../scientific-value.ts';
import {ScientificNotationArithmeticGeneratorSchema, type ScientificNotationArithmeticGeneratorConfig} from './spec.ts';

const ID = 'scientific-notation-arithmetic';
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const coefficients = [2, 3, 4, 5, 6, 7, 8, 9];
const divisionPairs = [[2, 4], [3, 4], [5, 8], [6, 8], [7, 2], [8, 5], [9, 2], [9, 5]] as const;
const exactDecimal = (coefficient: number): number => Number(coefficient.toFixed(7));

function drawOperands(operation: ScientificNotationArithmeticProblem['operation']) {
    const leftExponent = pick([-4, -3, -2]);
    if (operation === '−') {
        const rightCoefficient = pick(coefficients);
        if (random() < 0.6) {
            // Equal powers and nearby significands force a downward renormalization.
            const leftCoefficient = rightCoefficient + pick([2, 4, 6, 8]) / 10;
            return {leftCoefficient, rightCoefficient, leftExponent, rightExponent: leftExponent};
        }
        return {leftCoefficient: pick(coefficients), rightCoefficient, leftExponent, rightExponent: leftExponent - pick([1, 2, 3])};
    }

    if (operation === '÷') {
        const [leftCoefficient, rightCoefficient] = pick(divisionPairs);
        const rightExponent = random() < 0.5 ? pick([1, 2, 3]) : leftExponent - pick([2, 3, 4]);
        return {leftCoefficient, rightCoefficient, leftExponent, rightExponent};
    }

    const rightExponent = random() < 0.5
        ? operation === '×' ? -leftExponent + pick([1, 2]) : pick([1, 2, 3])
        : pick([-4, -3, -2].filter(exponent => exponent !== leftExponent));
    return {leftCoefficient: pick(coefficients), rightCoefficient: pick(coefficients), leftExponent, rightExponent};
}

export class ScientificNotationArithmeticGenerator implements ProblemGenerator<ScientificNotationArithmeticProblem, ScientificNotationArithmeticGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = ScientificNotationArithmeticGeneratorSchema;

    generate(config: ScientificNotationArithmeticGeneratorConfig): ProblemStub<ScientificNotationArithmeticProblem> {
        validateConfigFields(ID, config, ['operation']);
        const {operation} = config;
        if (!operation || !['+', '−', '×', '÷'].includes(operation)) {
            throw new GeneratorValidationError(ID, 'Expected a supported arithmetic operation.');
        }
        const {leftCoefficient, rightCoefficient, leftExponent, rightExponent} = drawOperands(operation);
        const left = scientificValue(leftCoefficient, leftExponent);
        const right = scientificValue(rightCoefficient, rightExponent);
        const alignedRightCoefficient = exactDecimal(rightCoefficient * 10 ** (rightExponent - leftExponent));
        let result;
        switch (operation) {
            case '+':
                result = scientificValue(exactDecimal(leftCoefficient + alignedRightCoefficient), leftExponent);
                break;
            case '−':
                result = scientificValue(exactDecimal(leftCoefficient - alignedRightCoefficient), leftExponent);
                break;
            case '×':
                result = scientificValue(leftCoefficient * rightCoefficient, leftExponent + rightExponent);
                break;
            case '÷':
                result = scientificValue(leftCoefficient / rightCoefficient, leftExponent - rightExponent);
                break;
        }
        return {data: {kind: 'scientific-notation-arithmetic', operation, left, right, result,
            alignedRightCoefficient}};
    }
}
