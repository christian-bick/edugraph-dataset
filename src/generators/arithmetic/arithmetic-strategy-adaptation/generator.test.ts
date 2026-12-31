import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isArithmeticAdaptiveStrategyProblem} from '../../../types/problem-guards/arithmetic-adaptive-strategy.ts';
import {ArithmeticStrategyAdaptationGenerator} from './generator.ts';

const generator = new ArithmeticStrategyAdaptationGenerator();

it.each(['addition', 'subtraction', 'multiplication', 'division'] as const)('generates and replays worked %s adaptations', operation => {
    const strategies = new Set<string>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const first = generator.generate({operation});
        setSeed(seed);
        expect(generator.generate({operation})).toEqual(first);
        expect(isArithmeticAdaptiveStrategyProblem(first.data)).toBe(true);
        expect(first.data.operation).toBe(operation);
        strategies.add(first.data.strategy);
    }
    expect(strategies.size).toBe(2);
});

it('requires a valid operation', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({operation: 'power' as 'addition'})).toThrow(GeneratorValidationError);
});
