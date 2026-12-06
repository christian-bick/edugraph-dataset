import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SamplePopulationObservationProblem} from '../../../types/problems.ts';
import {drawPopulationSample} from '../population-sampling-draw.ts';
import {PopulationSampleObservationsGeneratorSchema, type PopulationSampleObservationsGeneratorConfig} from './spec.ts';

export class PopulationSampleObservationsGenerator implements ProblemGenerator<SamplePopulationObservationProblem, PopulationSampleObservationsGeneratorConfig> {
    type = 'statistics' as const;
    schema = PopulationSampleObservationsGeneratorSchema;

    generate(): ProblemStub<SamplePopulationObservationProblem> {
        return drawPopulationSample('explain');
    }
}
