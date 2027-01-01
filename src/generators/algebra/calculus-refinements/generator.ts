import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {quadraticDifferenceQuotient, rectangleSumRefinement} from '../../../types/calculus-refinement-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CalculusRefinementsProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {CalculusRefinementsGeneratorSchema, type CalculusRefinementsGeneratorConfig} from './spec.ts';

const id = 'calculus-refinements';

export class CalculusRefinementsGenerator implements ProblemGenerator<CalculusRefinementsProblem, CalculusRefinementsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = CalculusRefinementsGeneratorSchema;

    generate(config: CalculusRefinementsGeneratorConfig): ProblemStub<CalculusRefinementsProblem> {
        validateConfigFields(id, config, ['task']);
        if (config.task === 'derivative') {
            const at = randomInteger(-3, 3), quadratic = pick([-3, -2, -1, 1, 2, 3]);
            const derivative = pick([-6, -3, 0, 2, 5]);
            return {data: quadraticDifferenceQuotient(
                [randomInteger(-4, 4), derivative - 2 * quadratic * at, quadratic], at)};
        }
        if (config.task === 'integral') {
            const start = randomInteger(-3, 2), width = randomInteger(3, 6);
            const crossing = start + randomInteger(1, width - 1);
            const slope = pick([-3, -2, -1, 1, 2, 3]);
            return {data: rectangleSumRefinement({slope, intercept: -slope * crossing || 0}, [start, start + width])};
        }
        throw new GeneratorValidationError(id, 'Expected difference quotients or rectangle sums.');
    }
}
