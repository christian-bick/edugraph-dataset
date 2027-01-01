import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isArithmeticAdaptiveStrategyProblem} from '../../../types/problem-guards/arithmetic-adaptive-strategy.ts';
import {arithmeticAdaptations} from './domain.ts';
import {ArithmeticStrategyAdaptationGenerator} from './generator.ts';

const generator = new ArithmeticStrategyAdaptationGenerator();

it.each(Object.values(arithmeticAdaptations).flat().map(([strategy]) => strategy))('generates and replays worked %s adaptations', strategy => {
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const first = generator.generate({strategy});
        setSeed(seed);
        expect(generator.generate({strategy})).toEqual(first);
        expect(isArithmeticAdaptiveStrategyProblem(first.data)).toBe(true);
        expect(first.data.strategy).toBe(strategy);
    }
});

it('requires a valid strategy', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({strategy: 'power' as never})).toThrow(GeneratorValidationError);
});
