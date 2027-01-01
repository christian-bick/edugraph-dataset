import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {FiniteEventRule, FiniteEventWeightsProblem} from '../../../types/finite-event-weights.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {isFiniteEventMember} from '../../../types/problem-guards/finite-event-weights.ts';
import {drawChanceOption as pick} from '../chance-process-domain.ts';
import {FiniteEventWeightsGeneratorSchema, type FiniteEventWeightsGeneratorConfig as Config} from './spec.ts';

const id = 'finite-event-weights';

function weightedOutcomes(size: number): number[] {
    const first = pick([5, 10, 15]);
    const weights = [first];
    let remaining = 100 - first;
    for (let index = 1; index < size - 1; index++) {
        const requested = 3 + Math.floor(random() * (remaining - 3 * (size - index) + 1));
        weights.push(requested);
        remaining -= requested;
    }
    return [...weights, remaining];
}

export class FiniteEventWeightsGenerator implements ProblemGenerator<FiniteEventWeightsProblem, Config> {
    type: AbstractProblem['type'] = 'statistics';
    schema = FiniteEventWeightsGeneratorSchema;

    generate(config: Config): ProblemStub<FiniteEventWeightsProblem> {
        validateConfigFields(id, config, ['profile']);
        const distribution = config.profile;
        if (distribution !== 'uniform' && distribution !== 'weighted') throw new GeneratorValidationError(id, 'Choose a finite probability distribution.');
        const uniformSize = pick([4, 5, 8, 10] as const);
        const size = distribution === 'uniform' ? uniformSize : pick([4, 5, 6, 7, 8]);
        const totalWeight = distribution === 'uniform' ? uniformSize : 100;
        const weights = distribution === 'uniform' ? Array.from({length: size}, () => 1) : weightedOutcomes(size);
        const rules: readonly FiniteEventRule[] = [
            {kind: 'even'}, {kind: 'odd'},
            {kind: 'below', threshold: pick([3, size])},
            {kind: 'above', threshold: pick([1, size - 2])}
        ];
        const rule = pick(rules);
        const outcomes = weights.map((weight, index) => ({number: index + 1, weight}));
        const chosen = outcomes.filter(outcome => isFiniteEventMember(outcome.number, rule));
        return {data: {kind: 'finite-event-weights', distribution, outcomes, totalWeight, event: {
            rule, outcomeNumbers: chosen.map(outcome => outcome.number), totalWeight: chosen.reduce((sum, outcome) => sum + outcome.weight, 0)
        }}};
    }
}
