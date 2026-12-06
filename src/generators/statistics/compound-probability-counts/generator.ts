import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CompoundProbabilityProblem} from '../../../types/problems.ts';
import {sampleCompoundProbability} from '../compound-chance-domain.ts';
import {CompoundProbabilityCountsGeneratorSchema, type CompoundProbabilityCountsGeneratorConfig} from './spec.ts';

const generatorId = 'compound-probability-counts';

export class CompoundProbabilityCountsGenerator implements ProblemGenerator<CompoundProbabilityProblem, CompoundProbabilityCountsGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = CompoundProbabilityCountsGeneratorSchema;

    generate(config: CompoundProbabilityCountsGeneratorConfig): ProblemStub<CompoundProbabilityProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        switch (config.profile) {
            case 'count-dice': return {data: sampleCompoundProbability('dice')};
            case 'count-card': return {data: sampleCompoundProbability('card')};
            default: throw new GeneratorValidationError(generatorId, 'Choose a supported compound-chance profile.');
        }
    }
}
