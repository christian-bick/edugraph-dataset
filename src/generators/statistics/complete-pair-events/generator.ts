import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PairedEncounterProblem} from '../../../types/paired-encounter.ts';
import {type CompletePairEventsGeneratorConfig, CompletePairEventsGeneratorSchema} from './spec.ts';

const contexts = ['handshakes', 'team-matches', 'class-projects'] as const;

export class CompletePairEventsGenerator implements ProblemGenerator<PairedEncounterProblem, CompletePairEventsGeneratorConfig> {
    type = 'statistics' as const;
    schema = CompletePairEventsGeneratorSchema;

    generate(): ProblemStub<PairedEncounterProblem> {
        return {data: {kind: 'paired-encounters', count: 5 + Math.floor(random() * 12),
            context: contexts[Math.floor(random() * contexts.length)]!}};
    }
}
