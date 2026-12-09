import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {FairAllocationProblem} from '../../../types/random-variable-problems.ts';
import {RandomAllocationRuleGeneratorSchema} from './spec.ts';

export class RandomAllocationRuleGenerator implements ProblemGenerator<FairAllocationProblem, typeof RandomAllocationRuleGeneratorSchema> {
    type = 'statistics' as const;
    schema = RandomAllocationRuleGeneratorSchema;

    generate() {
        const roster = ['Ari', 'Bo', 'Cleo', 'Dara', 'Emil', 'Faye', 'Gus'];
        const start = Math.floor(random() * 4);
        const count = random() < 0.5 ? 3 : 4;
        const participants = roster.slice(start, start + count);
        const sectors = 2 * count;
        const larger = Math.floor(random() * count);
        const smaller = (larger + 1) % count;
        const biasedGroups = participants.map((_, i) => i === larger ? 3 : i === smaller ? 1 : 2);
        const draw = 1 + Math.floor(random() * sectors);
        return {data: {participants, sectors, biasedGroups, draw}};
    }
}
