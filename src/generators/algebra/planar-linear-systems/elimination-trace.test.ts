import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {PlanarLinearSystemsGenerator} from './generator.ts';
import {PlanarLinearSystemsGeneratorSchema} from './spec.ts';

it('reuses the exact elimination trace across unique, impossible and unconstrained remainders', () => {
    const resolve = PlanarLinearSystemsGeneratorSchema.profile[1];
    expect(resolve([Area.SystemElimination])).toBe('elimination');
    expect(resolve([Area.SystemElimination, Area.SystemSolving])).toBe('elimination');
    const outcomes = new Set<string>();
    for (let seed = 0; seed < 80; seed += 1) {
        setSeed(seed);
        const {data} = new PlanarLinearSystemsGenerator().generate({profile: 'elimination'});
        const [first, second] = data.lines;
        const {leftMultiplier, rightMultiplier, remainder} = data.elimination;
        const conclusion = remainder.a ? 'one' : remainder.c ? 'none' : 'all-on-line';
        outcomes.add(conclusion);
        expect(leftMultiplier).not.toBe(0);
        expect(rightMultiplier).not.toBe(0);
        expect(remainder.b).toBe(0);
        expect(remainder.a).toBe(leftMultiplier * first.a + rightMultiplier * second.a);
        expect(remainder.c).toBe(leftMultiplier * first.c + rightMultiplier * second.c);
        expect(data.solution.kind).toBe(conclusion);
    }
    expect(outcomes).toEqual(new Set(['one', 'none', 'all-on-line']));
});
