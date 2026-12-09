import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {FiniteRandomVariableGenerator} from './generator.ts';

it('groups equal values and uses observed or theoretical weights with their own denominators', () => {
    const generator = new FiniteRandomVariableGenerator();
    let unattainable = false;
    for (let seed = 1; seed <= 30; seed++) {
        for (const evidence of ['given', 'theoretical', 'empirical'] as const) {
            setSeed(seed * 17497);
            const {data} = generator.generate({evidence});
            expect(data.distribution.reduce((sum, row) => sum + row.count, 0)).toBe(data.total);
            expect(data.distribution.reduce((sum, row) => sum + row.value * row.count, 0)).toBe(data.weightedTotal);
            if (evidence !== 'empirical') {
                for (const {value, count} of data.distribution) expect(count).toBe(data.sectors.filter(v => v === value).length);
                expect(data.total).toBe(data.sectors.length);
            }
            unattainable ||= !data.distribution.some(row => row.value === data.weightedTotal / data.total);
        }
    }
    expect(unattainable).toBe(true);
});
