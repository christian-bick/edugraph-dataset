import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isFiniteEventMember, isFiniteEventWeightsProblem} from '../../../types/problem-guards/finite-event-weights.ts';
import {FiniteEventWeightsGenerator} from './generator.ts';

const generator = new FiniteEventWeightsGenerator();
it.each(['weighted', 'uniform'] as const)('generates exact normalized %s distributions and correct event totals', profile => {
    const rules = new Set<string>();
    for (let seed = 0; seed < 180; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile});
        expect(isFiniteEventWeightsProblem(data)).toBe(true);
        expect(data.outcomes.reduce((sum, outcome) => sum + outcome.weight, 0)).toBe(data.totalWeight);
        const selected = data.outcomes.filter(outcome => isFiniteEventMember(outcome.number, data.event.rule));
        expect(data.event.outcomeNumbers).toEqual(selected.map(outcome => outcome.number));
        expect(data.event.totalWeight).toBe(selected.reduce((sum, outcome) => sum + outcome.weight, 0));
        rules.add(data.event.rule.kind);
    }
    expect(rules).toEqual(new Set(['even', 'odd', 'below', 'above']));
});

it('replays seeded weights and rejects missing and invalid profiles', () => {
    setSeed(60);
    const first = generator.generate({profile: 'weighted'});
    setSeed(60);
    expect(generator.generate({profile: 'weighted'})).toEqual(first);
    expect(() => generator.generate({} as never)).toThrow('profile');
    expect(() => generator.generate({profile: 'other'} as never)).toThrow('finite probability distribution');
});

it('rejects a stale event sum, unknown member and misclassified distribution', () => {
    const {data} = generator.generate({profile: 'weighted'});
    expect(isFiniteEventWeightsProblem({...data, event: {...data.event, totalWeight: 100}})).toBe(false);
    expect(isFiniteEventWeightsProblem({...data, event: {...data.event, outcomeNumbers: [0]}})).toBe(false);
    expect(isFiniteEventWeightsProblem({...data, distribution: 'uniform'})).toBe(false);
});
