import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {functionDerivativeGraph} from '../../../types/function-derivative-graph-problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {FunctionDerivativeGraphProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {FunctionDerivativeGraphsGeneratorSchema, type FunctionDerivativeGraphsGeneratorConfig} from './spec.ts';

const id = 'function-derivative-graphs';

export class FunctionDerivativeGraphsGenerator implements ProblemGenerator<FunctionDerivativeGraphProblem, FunctionDerivativeGraphsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = FunctionDerivativeGraphsGeneratorSchema;

    generate(config: FunctionDerivativeGraphsGeneratorConfig) {
        validateConfigFields(id, config, ['task']);
        const {task} = config;
        const sign = pick([-1, 1]);
        const endLeft = sign * pick([2, 4]);
        const startLeft = endLeft - sign * 6;
        if (task === 'derivative') {
            const startRight = pick([-endLeft, sign * 6 - endLeft]);
            const endRight = startRight - Math.sign(startRight) * 6;
            return {data: functionDerivativeGraph(task, [startLeft, endLeft, startRight, endRight], randomInteger(-4, 4), false)};
        }
        if (task === 'primitive') {
            const anchored = pick([true, false]);
            return {data: functionDerivativeGraph(task, [startLeft, endLeft, endLeft, startLeft], anchored ? pick([-3, -2, 2, 3]) : 0, anchored)};
        }
        throw new GeneratorValidationError(id, 'Expected one function graph relationship.');
    }
}
