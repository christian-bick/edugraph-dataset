import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CompoundEventIdentificationProblem} from '../../../types/problems.ts';
import {sampleCompoundIdentification} from '../compound-chance-domain.ts';
import {CompoundEventSubsetsGeneratorSchema, type CompoundEventSubsetsGeneratorConfig} from './spec.ts';

const generatorId = 'compound-event-subsets';

export class CompoundEventSubsetsGenerator implements ProblemGenerator<CompoundEventIdentificationProblem, CompoundEventSubsetsGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = CompoundEventSubsetsGeneratorSchema;

    generate(config: CompoundEventSubsetsGeneratorConfig): ProblemStub<CompoundEventIdentificationProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        switch (config.profile) {
            case 'identify-dice': return {data: sampleCompoundIdentification('dice')};
            case 'identify-card': return {data: sampleCompoundIdentification('card')};
            default: throw new GeneratorValidationError(generatorId, 'Choose a supported compound-chance profile.');
        }
    }
}
