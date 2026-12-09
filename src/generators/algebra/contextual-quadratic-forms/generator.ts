import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {ContextualQuadraticFormProblem} from '../../../types/contextual-quadratic-form-problems.ts';
import {quadraticSpecialization} from '../../../types/problem-guards/quadratic-equation.ts';
import {ContextualQuadraticFormsGeneratorSchema, type ContextualQuadraticFormsGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class ContextualQuadraticFormsGenerator implements ProblemGenerator<ContextualQuadraticFormProblem, ContextualQuadraticFormsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = ContextualQuadraticFormsGeneratorSchema;

    generate(config: ContextualQuadraticFormsGeneratorConfig) {
        validateConfigFields('contextual-quadratic-forms', config, ['task']);
        const {task} = config;
        if (task !== 'zeros' && task !== 'vertex') {
            throw new GeneratorValidationError('contextual-quadratic-forms', 'Choose the property revealed by the form.');
        }
        const negativeRoot = -integer(1, 4), landingTime = Math.abs(negativeRoot) + integer(3, 10);
        const a = -integer(1, 4), b = -a * (negativeRoot + landingTime), c = a * negativeRoot * landingTime;
        const {square, roots} = quadraticSpecialization(a, b, c);
        const middle = square.h.numerator / square.h.denominator;
        const offset = Math.min(middle, landingTime - middle) / 2;
        const pairedTimes = [middle - offset, middle + offset] as const;
        return {data: {task, a, b, c, square, roots, negativeRoot, landingTime, pairedTimes}};
    }
}
