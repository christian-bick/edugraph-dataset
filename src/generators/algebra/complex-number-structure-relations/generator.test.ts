import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isComplexNumberStructureProblem} from '../../../types/problem-guards/complex-numbers.ts';
import generator from './generator.ts';

it('gives real coordinates including zero, the axes and mixed examples for the same imaginary unit', () => {
    const kinds = new Set();
    for (let seed = 0; seed < 300; seed++) {
        setSeed(seed);
        const {data} = generator.generate({});
        expect(isComplexNumberStructureProblem(data)).toBe(true);
        expect(data.unit.square).toBe(-1);
        kinds.add([data.example.real === 0, data.example.imaginary === 0].join('/'));
        setSeed(seed);
        expect(generator.generate({}).data).toEqual(data);
    }
    expect(kinds.size).toBe(4);
    expect(() => generator.generate(null as never)).toThrow();
    expect(isComplexNumberStructureProblem({})).toBe(false);
});
