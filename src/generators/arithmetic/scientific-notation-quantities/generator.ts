import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ScientificNotationQuantitiesProblem} from '../../../types/problems.ts';
import {scientificValue, writeScaledDecimal} from '../scientific-value.ts';
import {ScientificNotationQuantitiesGeneratorSchema, type ScientificNotationQuantitiesGeneratorConfig} from './spec.ts';

const ID = 'scientific-notation-quantities';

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
                const leftCoefficient = random() < 0.5 ? 5 : 7;
                const rightCoefficient = random() < 0.5 ? 2 : 4;
                const leftExponent = config.profile === 'factor-large' ? magnitude + 1 : -magnitude + 1;
                return {data: {kind: 'scientific-factor',
                    leftRaw: writeScaledDecimal(leftCoefficient + 0.3, leftExponent),
                    rightRaw: writeScaledDecimal(rightCoefficient - 0.2, leftExponent - 1),
                    left: scientificValue(leftCoefficient, leftExponent),
                    right: scientificValue(rightCoefficient, leftExponent - 1),
                    factor: scientificValue(leftCoefficient / rightCoefficient, 1)}};
            }
            case 'calculator-positive':
            case 'calculator-negative':
                return {data: {kind: 'scientific-calculator',
                    value: scientificValue(estimate + 0.2, config.profile === 'calculator-positive' ? magnitude : -magnitude)}};
            default: throw new GeneratorValidationError(ID, 'Expected a supported notation profile.');
        }
    }
}
