import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CompoundTrialEnumerationProblem} from '../../../types/problems.ts';
import {sampleCompoundEnumeration} from '../compound-chance-domain.ts';
import {CompoundTrialSampleSpacesGeneratorSchema, type CompoundTrialSampleSpacesGeneratorConfig} from './spec.ts';

const generatorId = 'compound-trial-sample-spaces';

export class CompoundTrialSampleSpacesGenerator implements ProblemGenerator<CompoundTrialEnumerationProblem, CompoundTrialSampleSpacesGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = CompoundTrialSampleSpacesGeneratorSchema;

    generate(config: CompoundTrialSampleSpacesGeneratorConfig): ProblemStub<CompoundTrialEnumerationProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        switch (config.profile) {
            case 'enumerate-fixed': return {data: sampleCompoundEnumeration('fixed')};
            case 'enumerate-stopped': return {data: sampleCompoundEnumeration('stopped')};
            default: throw new GeneratorValidationError(generatorId, 'Choose a supported compound-chance profile.');
        }
    }
}
