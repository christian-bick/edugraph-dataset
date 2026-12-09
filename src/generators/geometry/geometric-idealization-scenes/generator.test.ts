import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

it('supplies plausible measurements with a representative section or pair of edges', () => {
    for (let seed = 1; seed <= 40; seed++) {
        setSeed(seed * 7129);
        const trunk = generator.generate({scene: 'trunk'}).data;
        if (trunk.kind !== 'trunk') throw new Error('Expected trunk observations.');
        expect(trunk.circumferences[0]).toBeGreaterThan(trunk.circumferences[1]);
        expect(trunk.circumferences[1]).toBeGreaterThan(trunk.circumferences[2]);
        expect(trunk.circumferences[2]).toBeGreaterThan(0);
        const plot = generator.generate({scene: 'plot'}).data;
        if (plot.kind !== 'plot') throw new Error('Expected plot observations.');
        expect(Math.min(...plot.longSides)).toBeGreaterThan(Math.max(...plot.shortSides));
    }
});
