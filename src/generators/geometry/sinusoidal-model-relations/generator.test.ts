import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

it('returns a full cycle of exact reference points for both phase conventions', () => {
    for (let seed = 1; seed <= 40; seed++) {
        setSeed(1729 * seed);
        for (const family of ['sine', 'cosine'] as const) {
            const {data} = generator.generate({family});
            const {phase, midline, period, amplitude, referencePoints} = data;
            expect(amplitude).toBeGreaterThan(0);
            expect(period).toBeGreaterThan(0);
            expect(referencePoints.at(-1)!.x - referencePoints[0]!.x).toBe(period);
            for (const {x, y} of referencePoints) {
                const angle = 2 * Math.PI * (x - phase) / period;
                const normalized = family === 'sine' ? Math.sin(angle) : Math.cos(angle);
                expect(y).toBeCloseTo(midline + amplitude * normalized, 12);
            }
        }
    }
});
