import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isContextualRoundingEstimateProblem, solveContextualEstimate} from '../../../types/problem-guards/contextual-rounding.ts';
import {estimateOperations} from './domain.ts';
import {ContextualRoundingEstimatesGenerator} from './generator.ts';

const generator = new ContextualRoundingEstimatesGenerator();

it.each(estimateOperations)('draws both required precisions and both decision outcomes for %s', operation => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 64; seed++) {
        setSeed(seed);
        const first = generator.generate({operation});
        setSeed(seed);
        expect(generator.generate({operation})).toEqual(first);
        expect(first.data.operation).toBe(operation);
        expect(isContextualRoundingEstimateProblem(first.data)).toBe(true);
        const solution = solveContextualEstimate(first.data);
        seen.add(solution?.place + ' ' + solution?.meetsThreshold);
    }
    expect(seen).toEqual(new Set(['10 true', '100 true', '10 false', '100 false']));
});

it('requires a supported arithmetic operation', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({operation: 'power' as 'addition'})).toThrow(GeneratorValidationError);
});
