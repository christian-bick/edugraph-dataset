import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {RealNumberOperationResultsGenerator} from './generator.ts';

const generator = new RealNumberOperationResultsGenerator();

describe('general real-number operations', () => {
    it.each(['sum', 'product'] as const)('uses independent arbitrary integer symbols for a rational %s', operation => {
        const frames = new Set<string>();
        for (let seed = 0; seed < 30; seed++) {
            setSeed(seed);
            const {data} = generator.generate({operands: 'rational-closure', operation});
            expect(data).toMatchObject({kind: 'rational-closure', operation});
            if (data.kind !== 'rational-closure') throw new Error('Expected integer quotient operands.');
            const symbols = [...data.numerators, ...data.denominators];
            expect(symbols).toHaveLength(4);
            expect(new Set(symbols).size).toBe(4);
            expect(symbols.every(symbol => /^[a-z]$/.test(symbol))).toBe(true);
            frames.add(symbols.join(''));
        }
        expect(frames.size).toBeGreaterThan(1);
    });

    it.each(['sum', 'product'] as const)('distinguishes all roles in a mixed %s and replays its symbols', operation => {
        const frames = new Set<string>();
        for (let seed = 0; seed < 30; seed++) {
            const config = {operands: 'mixed-rationality', operation} as const;
            setSeed(seed);
            const {data} = generator.generate(config);
            expect(data).toMatchObject({kind: 'mixed-rationality', operation,
                rationalDomain: operation === 'sum' ? 'rational' : 'nonzero-rational'});
            if (data.kind !== 'mixed-rationality') throw new Error('Expected mixed operands.');
            const symbols = [data.rational, data.irrational, data.result];
            expect(new Set(symbols).size).toBe(3);
            expect(symbols.every(symbol => /^[a-z]$/.test(symbol))).toBe(true);
            frames.add(symbols.join(''));
            setSeed(seed);
            expect(generator.generate(config).data).toEqual(data);
        }
        expect(frames.size).toBeGreaterThan(1);
    });

    it('rejects missing choices, unsupported operations and unsupported hypotheses', () => {
        expect(() => generator.generate({})).toThrow('operands');
        expect(() => generator.generate({operands: 'rational-closure'})).toThrow('operation');
        expect(() => generator.generate({operands: 'rational-closure', operation: 'division'} as never)).toThrow('Unknown operation');
        expect(() => generator.generate({operands: 'two-irrationals', operation: 'sum'} as never)).toThrow('Unknown operand classes');
    });
});
