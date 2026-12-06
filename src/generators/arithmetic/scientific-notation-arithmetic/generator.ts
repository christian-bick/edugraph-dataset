import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ScientificNotationArithmeticProblem} from '../../../types/problems.ts';
import {scientificValue} from '../scientific-value.ts';
import {ScientificNotationArithmeticGeneratorSchema, type ScientificNotationArithmeticGeneratorConfig} from './spec.ts';

const ID = 'scientific-notation-arithmetic';

export class ScientificNotationArithmeticGenerator implements ProblemGenerator<ScientificNotationArithmeticProblem, ScientificNotationArithmeticGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = ScientificNotationArithmeticGeneratorSchema;

    generate(config: ScientificNotationArithmeticGeneratorConfig): ProblemStub<ScientificNotationArithmeticProblem> {
        validateConfigFields(ID, config, ['operation']);
        const {operation} = config;
        const leftCoefficient = 6 + Math.floor(random() * 4);
        const isInverse = operation === '÷';
        const rightCoefficient = isInverse ? leftCoefficient : 2 + Math.floor(random() * 4);
        const leftExponent = random() < 0.5 ? -2 : -1;
        // Distinct negative input exponents guarantee a signed, nonzero exponent in the question
        // and avoid a zero intermediate exponent when subtracting exponents for division.
        const rightExponents = operation === '−' ? [leftExponent - 1, leftExponent - 2]
            : [-1, -2, -3].filter(exponent => exponent !== leftExponent);
        const rightExponent = rightExponents[Math.floor(random() * rightExponents.length)]!;
        const left = scientificValue(leftCoefficient, leftExponent);
        const right = scientificValue(rightCoefficient, rightExponent);
        const alignedRightCoefficient = rightCoefficient * 10 ** (rightExponent - leftExponent);
        let result;
        switch (operation) {
            case '+':
                result = scientificValue(Number((leftCoefficient + alignedRightCoefficient).toFixed(4)), leftExponent);
                break;
            case '−':
                result = scientificValue(Number((leftCoefficient - alignedRightCoefficient).toFixed(4)), leftExponent);
                break;
            case '×':
                result = scientificValue(leftCoefficient * rightCoefficient, leftExponent + rightExponent);
                break;
            case '÷':
                result = scientificValue(1, leftExponent - rightExponent);
                break;
            default: throw new GeneratorValidationError(ID, 'Expected a supported arithmetic operation.');
        }
        return {data: {kind: 'scientific-notation-arithmetic', operation, left, right, result,
            alignedRightCoefficient: Number(alignedRightCoefficient.toFixed(4))}};
    }
}
