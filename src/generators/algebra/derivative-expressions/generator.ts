import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {elementaryDerivation, hasReciprocal, weightedDerivative} from '../../../types/derivative-expression-problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {DerivativeExpressionProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {DerivativeExpressionsGeneratorSchema, type DerivativeExpressionsGeneratorConfig} from './spec.ts';

const id = 'derivative-expressions';
const kind = 'derivative-expressions' as const;
const power = (exponent: number, coefficient = 1) => ({kind: 'power' as const, exponent, coefficient});
const exponential = (base: 'e' | 2 | 3 = 'e') => ({kind: 'exponential' as const, coefficient: 1, base});

export class DerivativeExpressionsGenerator implements ProblemGenerator<DerivativeExpressionProblem, DerivativeExpressionsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = DerivativeExpressionsGeneratorSchema;

    generate(config: DerivativeExpressionsGeneratorConfig): {data: DerivativeExpressionProblem} {
        validateConfigFields(id, config, ['task']);
        const {task} = config;
        switch (task) {
            case 'constant':
                return {data: {kind, task, excludedInput: null, expression: elementaryDerivation(power(0, pick([-7, -4, 2, 5, 8])))}};
            case 'power': {
                const rule = power(pick([-3, -2, -1, 1, 2]), pick([-3, -2, 1, 2, 3]));
                return {data: {kind, task, excludedInput: hasReciprocal(rule) ? 0 : null, expression: elementaryDerivation(rule)}};
            }
            case 'exponential':
                return {data: {kind, task, excludedInput: null, expression: elementaryDerivation(exponential(pick(['e', 2, 3] as const)))}};
            case 'trigonometric':
                return {data: {kind, task, excludedInput: null, expression: elementaryDerivation({
                    kind: 'trigonometric', coefficient: 1, function: pick(['sin', 'cos'] as const)
                })}};
            case 'linearity': {
                const a = pick([-5, -2, 2, 3]);
                const b = pick([-4, -3, 2, 5]);
                const left = elementaryDerivation(power(randomInteger(2, 4)));
                const right = elementaryDerivation(pick([power(-1), power(-2), exponential(), power(1)]));
                return {data: {kind, task, excludedInput: hasReciprocal(right.rule) ? 0 : null, weights: [a, b], terms: [left, right],
                    result: [weightedDerivative(left.derivative, a), weightedDerivative(right.derivative, b)]}};
            }
            case 'product': {
                const left = elementaryDerivation({kind: 'affine', slope: pick([-3, -2, 1, 2]), intercept: pick([-4, -1, 2, 5])});
                const right = elementaryDerivation(pick([power(-1), power(2), power(3), exponential()]));
                return {data: {kind, task, excludedInput: hasReciprocal(right.rule) ? 0 : null, factors: [left, right]}};
            }
            case 'composition': {
                const slope = pick([-3, -2, 2, 3]);
                const zero = pick([-2, -1, 1, 2]);
                const inner = elementaryDerivation({kind: 'affine', slope, intercept: -slope * zero});
                const outer = elementaryDerivation(pick([power(-2), power(-1), power(2), power(3), exponential()]));
                return {data: {kind, task, excludedInput: hasReciprocal(outer.rule) ? zero : null, inner, outer}};
            }
            default:
                throw new GeneratorValidationError(id, 'Expected one supported differentiation task.');
        }
    }
}
