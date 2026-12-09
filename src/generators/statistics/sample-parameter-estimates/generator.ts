import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SampleParameterEstimateProblem} from '../../../types/problems.ts';
import {drawPopulationSample} from '../population-sampling-draw.ts';
import {SampleParameterEstimatesGeneratorSchema, type SampleParameterEstimatesGeneratorConfig} from './spec.ts';

export class SampleParameterEstimatesGenerator
    implements ProblemGenerator<SampleParameterEstimateProblem, SampleParameterEstimatesGeneratorConfig>
{
    type = 'statistics' as const;
    schema = SampleParameterEstimatesGeneratorSchema;

    generate(config: SampleParameterEstimatesGeneratorConfig = {}): ProblemStub<SampleParameterEstimateProblem> {
        validateConfigFields('sample-parameter-estimates', config, ['evidence']);
        if (config.evidence !== undefined && config.evidence !== 'estimate' && config.evidence !== 'inference')
            throw new GeneratorValidationError(
                'sample-parameter-estimates',
                'Choose a sample estimate or inference witness.'
            );
        const sample = drawPopulationSample('infer');
        if (config.evidence !== 'inference') return sample;
        const {data} = sample;
        return {
            ...sample,
            data: {
                ...data,
                inference: {
                    parameter: data.estimate.kind === 'mean' ? 'mean-minutes' : 'support-proportion',
                    unobservedMembers: data.roster.length - data.observations.length
                }
            }
        };
    }
}
