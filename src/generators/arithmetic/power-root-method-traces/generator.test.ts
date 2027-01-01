import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isPowerRootMethodTraceProblem} from '../../../types/power-root-method-trace.ts';
import {PowerRootMethodTracesGenerator} from './generator.ts';

const generator = new PowerRootMethodTracesGenerator();

it('retains the exact number of factors and varies the proposed update and stopping rule', () => {
    const observed = new Set<string>();
    for (let seed = 0; seed < 90; seed++) {
        setSeed(seed);
        const {data} = generator.generate({operation: 'power'});
        if (data.operation !== 'power') throw new Error('Expected power work.');
        expect(isPowerRootMethodTraceProblem(data)).toBe(true);
        expect(data.products).toHaveLength(data.exponent + 1);
        expect(data.products.at(-1)).toBe(data.base ** data.exponent);
        observed.add(data.proposedMultiplier !== data.base ? 'wrong-factor'
            : data.proposedProducts.length < data.products.length ? 'early-stop' : 'valid');
        setSeed(seed);
        expect(generator.generate({operation: 'power'})).toEqual({data});
    }
    expect(observed).toEqual(new Set(['wrong-factor', 'early-stop', 'valid']));
});

it('maintains exact root bounds and identifies the first reversed interval choice', () => {
    const observed = new Set<boolean>();
    for (let seed = 0; seed < 90; seed++) {
        setSeed(seed);
        const {data} = generator.generate({operation: 'root'});
        if (data.operation !== 'root') throw new Error('Expected root work.');
        expect(isPowerRootMethodTraceProblem(data)).toBe(true);
        const [lower, upper] = data.trace.result;
        const [sheetLower, sheetUpper] = data.sheet.trace.result;
        expect(lower ** 2).toBeLessThan(data.radicand);
        expect(upper ** 2).toBeGreaterThan(data.radicand);
        expect(sheetLower ** 2).toBeLessThan(data.radicand);
        expect(sheetUpper ** 2).toBeGreaterThan(data.radicand);
        expect(upper - lower).toBe(data.trace.seed[1] / 2 ** data.updates);
        const firstBad = data.proposedTrace.steps.findIndex(step => step.next[0] ** 2 >= data.radicand || step.next[1] ** 2 <= data.radicand);
        expect(firstBad).toBe(data.reverseUpdateAt ?? -1);
        observed.add(firstBad < 0);
        setSeed(seed);
        expect(generator.generate({operation: 'root'})).toEqual({data});
    }
    expect(observed).toEqual(new Set([true, false]));
});

it('rejects missing and unsupported operation selectors', () => {
    expect(() => generator.generate({})).toThrow('operation');
    expect(() => generator.generate({operation: 'division' as never})).toThrow('Expected one power');
});
