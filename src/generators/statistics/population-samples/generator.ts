import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RepeatedSamplingEstimateProblem} from '../../../types/problems.ts';
import {drawPopulationSample} from '../population-sampling-draw.ts';
import {PopulationSamplesGeneratorSchema, type PopulationSamplesGeneratorConfig} from './spec.ts';

const generatorId = 'population-samples';

export class PopulationSamplesGenerator implements ProblemGenerator<RepeatedSamplingEstimateProblem, PopulationSamplesGeneratorConfig> {
    type = 'statistics' as const;
    schema = PopulationSamplesGeneratorSchema;

    generate(config: PopulationSamplesGeneratorConfig): ProblemStub<RepeatedSamplingEstimateProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const {profile} = config;
        if (profile !== 'repeated-roster' && profile !== 'repeated-model') {
            throw new GeneratorValidationError(generatorId, 'Choose one of the repeated sampling procedures.');
        }
        return drawPopulationSample(profile);
    }
}
