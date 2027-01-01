import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PracticalFunctionAssignmentProblem} from '../../../types/practical-function-assignment.ts';
import {type PracticalFunctionAssignmentsGeneratorConfig, PracticalFunctionAssignmentsGeneratorSchema} from './spec.ts';

const choose = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!;
const rideLengths = [
    {coefficient: 120, inputs: [20, 24, 30]}, {coefficient: 144, inputs: [18, 24, 36]},
    {coefficient: 180, inputs: [20, 30, 45]}, {coefficient: 216, inputs: [24, 36, 54]},
    {coefficient: 240, inputs: [20, 40, 48]}, {coefficient: 288, inputs: [32, 48, 72]}
] as const;
const countRows = [[2, 4, 6], [3, 5, 8], [2, 5, 9], [3, 6, 10], [4, 7, 11], [2, 6, 12]] as const;

export class PracticalFunctionAssignmentsGenerator implements ProblemGenerator<PracticalFunctionAssignmentProblem, PracticalFunctionAssignmentsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = PracticalFunctionAssignmentsGeneratorSchema;

    generate(config: PracticalFunctionAssignmentsGeneratorConfig): ProblemStub<PracticalFunctionAssignmentProblem> {
        validateConfigFields('practical-function-assignments', config, ['model']);
        const {model} = config;
        if (model !== 'affine' && model !== 'direct' && model !== 'inverse') {
            throw new GeneratorValidationError('practical-function-assignments', 'Expected an affine, direct or inverse model.');
        }
        const parameters = model === 'inverse' ? {...choose(rideLengths), intercept: 0} : {
            inputs: choose(countRows), coefficient: choose([3, 4, 5, 6, 8, 9]), intercept: model === 'affine' ? choose([6, 8, 10, 12, 14]) : 0
        };
        return {data: {kind: 'practical-function-assignment', model, ...parameters}};
    }
}
import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';

export default new PracticalFunctionAssignmentsGenerator();
