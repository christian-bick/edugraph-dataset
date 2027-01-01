import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {CompletePairEventsGenerator} from './generator.ts';

it('draws bounded finite groups with integral unordered pair counts', () => {
    const generator = new CompletePairEventsGenerator();
    const contexts = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {count, context, counting} = generator.generate().data;
        expect(count).toBeGreaterThanOrEqual(5);
        expect(count).toBeLessThanOrEqual(16);
        expect(counting.encountersPerParticipant).toBe(count - 1);
        expect(counting.orderedRecords).toBe(count * (count - 1));
        expect(counting.distinctEncounters).toBe(counting.orderedRecords / 2);
        contexts.add(context);
    }
    expect(contexts).toEqual(new Set(['handshakes', 'team-matches', 'class-projects']));
});
