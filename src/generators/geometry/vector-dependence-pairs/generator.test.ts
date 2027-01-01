import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {VectorDependencePairsGenerator} from './generator.ts';

it.each([2, 3] as const)('constructs each dependence case with %s components', dimension => {
    const generator = new VectorDependencePairsGenerator();
    const witnesses = new Set<string>();
    for (let seed = 0; seed < 60; seed += 1) {
        setSeed(seed);
        const {data: {first, second, factor, witness}} = generator.generate({dimension});
        witnesses.add(witness);
        expect(first.length).toBe(dimension);
        expect(second.length).toBe(dimension);
        if (witness === 'zero') expect(first.every(value => value === 0)).toBe(true);
        else expect(first.every((value, index) => (factor! * value || 0) === second[index])).toBe(witness === 'proportional');
    }
    expect(witnesses).toEqual(new Set(['zero', 'proportional', 'incompatible']));
});

it('rejects an empty configuration', () => {
    expect(() => new VectorDependencePairsGenerator().generate({})).toThrow('Required field "dimension" is missing.');
});
