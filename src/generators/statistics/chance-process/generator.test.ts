import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isChanceProcessProblem} from '../../../types/problem-guards/chance-process.ts';
import {ChanceProcessGenerator} from './generator.ts';

it('requires a valid finite chance profile and replays its exact evidence', () => {
    const generator = new ChanceProcessGenerator();
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({profile: 'spinner' as never})).toThrow(GeneratorValidationError);
    const config = {profile: 'model-and-frequencies'} as const;
    const seen = new Set<string>();
    for (let seed = 0; seed < 32; seed++) {
        setSeed(seed);
        const first = generator.generate(config);
        expect(isChanceProcessProblem(first?.data)).toBe(true);
        expect(first?.data.profile).toBe(config.profile);
        setSeed(seed);
        expect(generator.generate(config)).toEqual(first);
        seen.add(JSON.stringify(first));
    }
    expect(seen.size).toBeGreaterThan(16);
});

it.each([[0, 'shifted-weights'], [1, 'same-spinner']] as const)(
    'uses the same 40-spin agreement run at seed %i with %s', (seed, condition) => {
        setSeed(seed);
        const problem = new ChanceProcessGenerator().generate({profile: 'model-and-frequencies'})?.data;
        if (problem?.profile !== 'model-and-frequencies') throw new Error('Expected spinner comparison evidence.');
        expect(isChanceProcessProblem(problem)).toBe(true);
        expect(problem.validationCondition).toBe(condition);
        expect(problem.validation.outcomeIndices).toHaveLength(40);
        expect(problem.validation.batches.at(-1)?.end).toBe(40);
        expect(problem.discrepancy.validation.outcomeIndices).toHaveLength(45);
    }
);
