import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {RandomAllocationRuleGenerator} from './generator.ts';

it('contrasts equally allocated outcomes with a nonuniform allocation of the same outcomes', () => {
    const generator = new RandomAllocationRuleGenerator();
    for (let seed = 1; seed <= 30; seed++) {
        setSeed(seed * 13921);
        const {data} = generator.generate();
        expect(data.sectors).toBe(2 * data.participants.length);
        expect(new Set(data.biasedGroups)).toContain(1);
        expect(new Set(data.biasedGroups)).toContain(3);
        expect(data.biasedGroups.reduce((sum, count) => sum + count, 0)).toBe(data.sectors);
        expect(data.participants[Math.floor((data.draw - 1) / 2)]).toBeDefined();
    }
});
