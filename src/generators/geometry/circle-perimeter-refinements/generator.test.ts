import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {CirclePerimeterRefinementsGenerator} from './generator.ts';

it('doubles side counts and approaches both circumferences with invariant diameter ratios', () => {
    const generator = new CirclePerimeterRefinementsGenerator();
    for (let seed = 0; seed <= 30; seed++) {
        setSeed(2503 * seed);
        const {data} = generator.generate();
        const [r, R] = data.radii;
        expect(R).toBeGreaterThan(r);
        let previous = 0;
        for (const {sides, perimeters: [p, P]} of data.perimeterRows) {
            expect(sides).toBeGreaterThanOrEqual(4);
            expect(p / (2 * r)).toBeCloseTo(P / (2 * R), 12);
            expect(p).toBeGreaterThan(previous);
            expect(P).toBeLessThan(2 * Math.PI * R);
            previous = p;
        }
    }
});
