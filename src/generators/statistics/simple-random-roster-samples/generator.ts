import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SimpleRandomRosterProblem} from '../../../types/problems.ts';
import {drawPopulationSample} from '../population-sampling-draw.ts';
import {SimpleRandomRosterSamplesGeneratorSchema, type SimpleRandomRosterSamplesGeneratorConfig} from './spec.ts';

export class SimpleRandomRosterSamplesGenerator implements ProblemGenerator<SimpleRandomRosterProblem, SimpleRandomRosterSamplesGeneratorConfig> {
    type = 'statistics' as const;
    schema = SimpleRandomRosterSamplesGeneratorSchema;

    generate(): ProblemStub<SimpleRandomRosterProblem> {
        return drawPopulationSample('random');
    }
}
