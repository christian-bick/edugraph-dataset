import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {SinusoidalModelRelationsGeneratorSchema} from './spec.ts';

it('preserves the selected sine and cosine form for the graph and contextual model', () => {
    const resolve = SinusoidalModelRelationsGeneratorSchema.family[1];
    for (const [label, expected] of [[Area.Sine, 'sine'], [Area.Cosine, 'cosine']] as const) {
        expect(resolve([label])).toBe(expected);
        expect(resolve([label, Area.AlgebraicModeling])).toBe(expected);
    }
});
