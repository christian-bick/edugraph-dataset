import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PopulationSamplingFrameProblem} from '../../../types/problems.ts';
import {drawPopulationSample} from '../population-sampling-draw.ts';
import {PopulationSamplingFramesGeneratorSchema, type PopulationSamplingFramesGeneratorConfig} from './spec.ts';

export class PopulationSamplingFramesGenerator implements ProblemGenerator<PopulationSamplingFrameProblem, PopulationSamplingFramesGeneratorConfig> {
    type = 'statistics' as const;
    schema = PopulationSamplingFramesGeneratorSchema;

    generate(): ProblemStub<PopulationSamplingFrameProblem> {
        return drawPopulationSample('compare');
    }
}
