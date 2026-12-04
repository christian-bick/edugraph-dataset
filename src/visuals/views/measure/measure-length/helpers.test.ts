import {describe, expect, it} from 'vitest';
import {formatMeasureAnswer, getRulerTicks} from '../ruler-scale.ts';

describe('measure-length helpers', () => {
    it.each([1, 5, 10, 5.4, 19.9, 100])(
        'preserves the generated length %s in the displayed answer',
        (problemLength) => {
            const result = formatMeasureAnswer(problemLength);

            expect(Number(result.answer)).toBe(problemLength);
            expect(result.unit).toBe('cm');
        }
    );

    it('does not scale integer answers into millimeters', () => {
        expect(formatMeasureAnswer(8)).toEqual({answer: '8', unit: 'cm'});
    });

    it('generates ticks correctly for small band lengths', () => {
        const ticks = getRulerTicks(2, 20, 30); // band length 2, labelInterval = 1, minorTickCount = 9
        // Major ticks at 0, 1, 2. Minor ticks in between (9 per interval = 18 total).
        // Total ticks = 3 + 18 = 21.
        expect(ticks.length).toBe(21);
        expect(ticks[0].value).toBe(0);
        expect(ticks[10].value).toBe(1); 
        expect(ticks[20].value).toBe(2);
    });

    it('generates ticks correctly for medium band lengths (e.g. 15)', () => {
        const ticks = getRulerTicks(15, 20, 20); // band length 15, labelInterval = 1, minorTickCount = 1
        // Major ticks at 0..15 (16 total). Minor ticks at every half-unit (15 total).
        // Total = 31 ticks.
        expect(ticks.length).toBe(31);
        expect(ticks[0].value).toBe(0);
        expect(ticks[1].y2).toBe(12); // minor tick
        expect(ticks[2].value).toBe(1); // major tick
    });

    it('generates ticks correctly for large band lengths (e.g. 100)', () => {
        const ticks = getRulerTicks(100, 20, 7); // band length 100, labelInterval = 10, minorTickCount = 1
        // 101 major ticks + 100 minor half-unit ticks = 201 total ticks.
        expect(ticks.length).toBe(201);
        expect(ticks[0].value).toBe(0);
        expect(ticks[1].value).toBeUndefined(); // tick at 5 has no label
        expect(ticks[20].value).toBe(10); // tick 20 is labeled major tick 10
    });
});
