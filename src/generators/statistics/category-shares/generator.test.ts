import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {categoryTotal} from '../../../types/category-shares.ts';
import {isCategoryShares} from '../../../types/problem-guards/category-shares.ts';
import {CategorySharesGenerator} from './generator.ts';

it('draws exact positive sectors whose angles add to one full turn', () => {
    const generator = new CategorySharesGenerator();
    const differentCharts = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        const total = categoryTotal(data.categories);
        expect(isCategoryShares(data)).toBe(true);
        const angles = data.categories.map(({count}) => 360 * count / total);
        expect(angles.every(angle => Number.isInteger(angle) && angle > 0)).toBe(true);
        expect(angles.reduce((sum, angle) => sum + angle)).toBe(360);
        differentCharts.add(JSON.stringify(data.categories));
    }
    expect(differentCharts.size).toBeGreaterThan(30);
});
