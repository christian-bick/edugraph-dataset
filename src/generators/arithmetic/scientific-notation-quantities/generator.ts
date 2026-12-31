import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ScientificNotationQuantitiesProblem} from '../../../types/problems.ts';
import {scientificValue, writeScaledDecimal} from '../scientific-value.ts';
import {ScientificNotationQuantitiesGeneratorSchema, type ScientificNotationQuantitiesGeneratorConfig} from './spec.ts';

const ID = 'scientific-notation-quantities';
const factorCoefficients = [2, 3, 4, 5, 6, 7, 8, 9];
const factorDivisors = [2, 4, 5, 8];

export class ScientificNotationQuantitiesGenerator implements ProblemGenerator<ScientificNotationQuantitiesProblem, ScientificNotationQuantitiesGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = ScientificNotationQuantitiesGeneratorSchema;

    generate(config: ScientificNotationQuantitiesGeneratorConfig): ProblemStub<ScientificNotationQuantitiesProblem> {
        validateConfigFields(ID, config, ['profile']);
        const magnitude = 3 + Math.floor(random() * 5);
        const estimate = 2 + Math.floor(random() * 7);
        switch (config.profile) {
            case 'large':
            case 'small': {
                const exponent = config.profile === 'large' ? magnitude : -magnitude;
                if (random() < 0.25) {
                    return {data: {kind: 'scientific-magnitude',
                        raw: writeScaledDecimal(9.8, exponent - 1), estimate: scientificValue(1, exponent)}};
                }
                const change = random() < 0.5 ? -0.2 : 0.3;
                return {data: {kind: 'scientific-magnitude',
                    raw: writeScaledDecimal(Number((estimate + change).toFixed(1)), exponent),
                    estimate: scientificValue(estimate, exponent)}};
            }
            case 'factor-large':
            case 'factor-small': {
                const leftCoefficient = factorCoefficients[Math.floor(random() * factorCoefficients.length)]!;
                const divisors = factorDivisors.filter(value => leftCoefficient % value !== 0);
                const rightCoefficient = divisors[Math.floor(random() * divisors.length)]!;
                // A coefficient ratio below one lowers the normalized exponent by one.
                const minimumGap = leftCoefficient < rightCoefficient ? 2 : 1;
                const gap = minimumGap + Math.floor(random() * (4 - minimumGap));
                const leftExponent = config.profile === 'factor-large' ? magnitude + gap : -magnitude + 1;
                const rightExponent = leftExponent - gap;
                return {data: {kind: 'scientific-factor',
                    leftRaw: writeScaledDecimal(leftCoefficient + 0.3, leftExponent),
                    rightRaw: writeScaledDecimal(rightCoefficient - 0.2, rightExponent),
                    left: scientificValue(leftCoefficient, leftExponent),
                    right: scientificValue(rightCoefficient, rightExponent),
                    factor: scientificValue(leftCoefficient / rightCoefficient, gap)}};
            }
            case 'calculator-positive':
            case 'calculator-negative':
                return {data: {kind: 'scientific-calculator',
                    value: scientificValue(estimate + 0.2, config.profile === 'calculator-positive' ? magnitude : -magnitude)}};
            case 'context-form':
                return {data: {kind: 'scientific-calculator', value: scientificValue(estimate + 0.2, magnitude - 1),
                    purpose: random() < 0.5 ? 'scale-comparison' : 'direct-entry'}};
            default: throw new GeneratorValidationError(ID, 'Expected a supported notation profile.');
        }
    }
}
