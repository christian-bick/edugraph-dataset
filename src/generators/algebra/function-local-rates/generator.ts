import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {functionLocalRate, isFunctionLocalRateTask} from '../../../types/function-local-rate-problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {FunctionLocalRateProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {FunctionLocalRatesGeneratorSchema, type FunctionLocalRatesGeneratorConfig} from './spec.ts';

const id = 'function-local-rates';

export class FunctionLocalRatesGenerator implements ProblemGenerator<FunctionLocalRateProblem, FunctionLocalRatesGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = FunctionLocalRatesGeneratorSchema;

    generate(config: FunctionLocalRatesGeneratorConfig) {
        validateConfigFields(id, config, ['task']);
        const {task} = config;
        if (!isFunctionLocalRateTask(task)) throw new GeneratorValidationError(id, 'Expected one local-rate investigation.');
        const center = randomInteger(1, 5);
        const quadratic = pick([-2, -1, 1, 2]);
        const at = randomInteger(task === 'linearization' ? 2 : 1, task === 'linearization' ? 4 : 5);
        const offset = randomInteger(-6, 8);
        return {data: functionLocalRate(task, pick(['cart', 'temperature'] as const),
            [quadratic * center ** 2 + offset, -2 * quadratic * center, quadratic], [0, 6], at)};
    }
}
