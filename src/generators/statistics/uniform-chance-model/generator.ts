import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {UniformChanceModelProblem} from '../../../types/problems.ts';
import {colorOffsets, drawChanceOption} from '../chance-process-domain.ts';
import {constructUniformModel, uniformSizes} from '../chance-uniform-domain.ts';
import {UniformChanceModelGeneratorSchema, type UniformChanceModelGeneratorConfig} from './spec.ts';

const generatorId = 'uniform-chance-model';

export class UniformChanceModelGenerator implements ProblemGenerator<UniformChanceModelProblem, UniformChanceModelGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = UniformChanceModelGeneratorSchema;

    generate(config: UniformChanceModelGeneratorConfig): ProblemStub<UniformChanceModelProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        if (config.profile !== 'construct-uniform-model') throw new GeneratorValidationError(generatorId, 'Choose the equal-likelihood model profile.');
        return {data: constructUniformModel(drawChanceOption(uniformSizes), drawChanceOption(colorOffsets))};
    }
}
