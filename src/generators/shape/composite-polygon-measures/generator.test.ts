import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isCompositePolygonMeasuresProblem} from '../../../types/problem-guards/composite-polygon-measures.ts';
import {CompositePolygonMeasuresGenerator} from './generator.ts';

it('replays the exact geometry and measurements while supplying both narrative settings', () => {
    const generator = new CompositePolygonMeasuresGenerator();
    const contexts = new Set<string>();
    const packed = new Set<string>();
    for (let seed = 0; seed < 32; seed++) {
        setSeed(seed);
        const first = generator.generate();
        expect(isCompositePolygonMeasuresProblem(first.data)).toBe(true);
        setSeed(seed);
        expect(generator.generate()).toEqual(first);
        contexts.add(first.data.context.kind);
        packed.add(JSON.stringify(first.data.points));
    }
    expect(contexts).toEqual(new Set(['garden-bed', 'fabric-panel']));
    expect(packed.size).toBeGreaterThan(1);
});
