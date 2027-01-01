import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {ContextualFunctionWorkspaceGenerator} from './generator.ts';

const generator = new ContextualFunctionWorkspaceGenerator();
it.each(['linear', 'quadratic', 'exponential'] as const)('generates a bounded %s setting and an admissible input', family => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({family});
        expect(data.family).toBe(family);
        expect(data.requestedInput).toBeGreaterThan(0);
        expect(data.requestedInput).toBeLessThan(data.maxInput);
        seen.add(JSON.stringify(data));
    }
    expect(seen.size).toBeGreaterThan(30);
});

it('rejects invalid mathematical families', () => {
    expect(() => generator.generate({family: 'sine'} as never)).toThrow('rule family');
});

it('rejects an empty configuration', () => {
    expect(() => new ContextualFunctionWorkspaceGenerator().generate({})).toThrow('Required field "family" is missing.');
});
