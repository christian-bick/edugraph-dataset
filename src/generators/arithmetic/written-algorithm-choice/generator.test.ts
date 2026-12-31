import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {WrittenAlgorithmChoiceGenerator} from './generator.ts';
import type {WrittenAlgorithmChoiceGeneratorConfig} from './spec.ts';

const generator = new WrittenAlgorithmChoiceGenerator();

describe('WrittenAlgorithmChoiceGenerator', () => {
    it.each(['addition', 'subtraction', 'multiplication'] as const)('generates two replayable %s cases', operation => {
        setSeed(12);
        const first = generator.generate({operation});
        expect(first.data.kind).toBe('written-algorithm-choice');
        expect(first.data.operation).toBe(operation);
        expect(first.data.cases).toHaveLength(2);
        expect(first.data.cases[0]).not.toEqual(first.data.cases[1]);
        setSeed(12);
        expect(generator.generate({operation})).toEqual(first);
    });

    it('rejects missing and unsupported operations', () => {
        expect(() => generator.generate({})).toThrow();
        const invalid = {operation: 'division'} as unknown as WrittenAlgorithmChoiceGeneratorConfig;
        expect(() => generator.generate(invalid)).toThrow('Expected addition, subtraction, or multiplication');
    });
});
