import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isCanonicalArithmeticErrorRepair} from '../../../types/problem-guards/arithmetic-error-trace.ts';
import {ArithmeticErrorTracesGenerator} from './generator.ts';
import type {ArithmeticErrorTracesGeneratorConfig} from './spec.ts';

const generator = new ArithmeticErrorTracesGenerator();

describe('ArithmeticErrorTracesGenerator', () => {
    it.each(['addition', 'subtraction', 'multiplication', 'division'] as const)('draws a replayable %s repair', operation => {
        setSeed(54);
        const first = generator.generate({operation});
        expect(first.data.operation).toBe(operation);
        expect(isCanonicalArithmeticErrorRepair(first.data)).toBe(true);
        setSeed(54);
        expect(generator.generate({operation})).toEqual(first);
    });

    it('does not expose mutable state from the candidate pool', () => {
        setSeed(2);
        const first = generator.generate({operation: 'addition'});
        first.data.original.result = 1;
        setSeed(2);
        expect(generator.generate({operation: 'addition'}).data.original.result).not.toBe(1);
    });

    it('rejects missing and unsupported operations', () => {
        expect(() => generator.generate({})).toThrow();
        const invalid = {operation: 'exponentiation'} as unknown as ArithmeticErrorTracesGeneratorConfig;
        expect(() => generator.generate(invalid)).toThrow('Expected a supported error-trace operation');
    });
});
