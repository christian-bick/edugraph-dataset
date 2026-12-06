import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {IrrationalRationalBoundsGenerator} from './generator.ts';

it('produces the exact mathematical witnesses across selectable profiles', () => {
    const generator = new IrrationalRationalBoundsGenerator();
    for (let seed = 0; seed < 30; seed++) {
        setSeed(seed);
        for (const profile of ['less', 'greater', 'location', 'expression'] as const) {
            const {data} = generator.generate({profile});
            const roots = data.kind === 'irrational-comparison' ? [data.left, data.right] : [data.root];
            for (const {radicand, bounds} of roots) {
                for (const {lower, upper} of bounds) {
                    expect(lower ** 2).toBeLessThan(radicand);
                    expect(upper ** 2).toBeGreaterThan(radicand);
                }
            }
            if (data.kind === 'irrational-comparison') {
                const [less, greater] = data.order === '<' ? [data.left, data.right] : [data.right, data.left];
                expect(less.bounds[2]!.upper).toBeLessThan(greater.bounds[2]!.lower);
            }
        }
    }
});
