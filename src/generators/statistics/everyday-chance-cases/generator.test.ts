import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isEverydayChanceCaseProblem} from '../../../types/problem-guards/everyday-chance-case.ts';
import {EverydayChanceCasesGenerator} from './generator.ts';

const generator = new EverydayChanceCasesGenerator();
it.each(['experiment', 'report'] as const)('builds truthful sample-space membership and scope for %s', profile => {
    const signatures = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile});
        expect(isEverydayChanceCaseProblem(data)).toBe(true);
        const members = data.outcomes.filter(outcome => data.event.outcomeIds.includes(outcome.id));
        expect(members).toHaveLength(data.event.outcomeIds.length);
        expect(members.length).toBeLessThan(data.outcomes.length);
        if (profile === 'experiment') expect(data.report.percent).toBe(100 * members.length / data.outcomes.length);
        signatures.add(JSON.stringify(data));
    }
    expect(signatures.size).toBeGreaterThan(28);
});

it('replays its case and rejects absent or unsupported profiles', () => {
    setSeed(54);
    const first = generator.generate({profile: 'report'});
    setSeed(54);
    expect(generator.generate({profile: 'report'})).toEqual(first);
    expect(() => generator.generate({} as never)).toThrow('profile');
    expect(() => generator.generate({profile: 'other'} as never)).toThrow('experiment or a chance report');
});

it('rejects invalid selected outcomes, repeated labels and meaningless report likelihoods', () => {
    const {data} = generator.generate({profile: 'report'});
    expect(isEverydayChanceCaseProblem({...data, event: {...data.event, outcomeIds: ['missing']}})).toBe(false);
    expect(isEverydayChanceCaseProblem({...data, outcomes: [data.outcomes[0], data.outcomes[0]]})).toBe(false);
    expect(isEverydayChanceCaseProblem({...data, report: {...data.report, percent: 101}})).toBe(false);
});
