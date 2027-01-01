import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {CompletePairEventsGenerator} from './generator.ts';

it('draws bounded finite groups with integral unordered pair counts', () => {
    const generator = new CompletePairEventsGenerator();
    const contexts = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {count, context} = generator.generate().data;
        expect(count).toBeGreaterThanOrEqual(5);
        expect(count).toBeLessThanOrEqual(16);
        expect(count * (count - 1) % 2).toBe(0);
        contexts.add(context);
    }
    expect(contexts).toEqual(new Set(['handshakes', 'team-matches', 'class-projects']));
});
