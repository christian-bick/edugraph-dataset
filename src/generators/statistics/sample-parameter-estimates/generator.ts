import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SampleParameterEstimateProblem} from '../../../types/problems.ts';
import {drawPopulationSample} from '../population-sampling-draw.ts';
import {SampleParameterEstimatesGeneratorSchema, type SampleParameterEstimatesGeneratorConfig} from './spec.ts';

export class SampleParameterEstimatesGenerator implements ProblemGenerator<SampleParameterEstimateProblem, SampleParameterEstimatesGeneratorConfig> {
    type = 'statistics' as const;
    schema = SampleParameterEstimatesGeneratorSchema;

    generate(): ProblemStub<SampleParameterEstimateProblem> {
        return drawPopulationSample('infer');
    }
}
