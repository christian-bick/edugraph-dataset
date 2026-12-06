import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {UniformChanceEventProbabilityProblem} from '../../../types/problems.ts';
import {drawChanceOption} from '../chance-process-domain.ts';
import {uniformEventProbability, uniformEventSizes, uniformRules} from '../chance-uniform-domain.ts';
import {UniformChanceEventGeneratorSchema, type UniformChanceEventGeneratorConfig} from './spec.ts';

const generatorId = 'uniform-chance-event';

export class UniformChanceEventGenerator implements ProblemGenerator<UniformChanceEventProbabilityProblem, UniformChanceEventGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = UniformChanceEventGeneratorSchema;

    generate(config: UniformChanceEventGeneratorConfig): ProblemStub<UniformChanceEventProbabilityProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        if (config.profile !== 'uniform-event-probability') throw new GeneratorValidationError(generatorId, 'Choose the equal-likelihood event profile.');
        const size = drawChanceOption(uniformEventSizes);
        return {data: uniformEventProbability(size, drawChanceOption(uniformRules(size)))};
    }
}
