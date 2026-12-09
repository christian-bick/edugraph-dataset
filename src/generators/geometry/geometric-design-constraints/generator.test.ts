import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

describe('geometric designs', () => {
    it('constructs exact grid dimensions and attains the perimeter area bound', () => {
        for (let seed = 1; seed <= 36; seed++) {
            setSeed(seed * 7129);
            const page = generator.generate({profile: 'page-grid'}).data;
            if (page.kind !== 'page-grid') throw new Error('Expected a page design.');
            expect(page.widths[0] * page.ratio[1]).toBe(page.widths[1] * page.ratio[0]);
            expect(page.widths[0] + page.widths[1] + page.gutter).toBe(page.total);
            const yard = generator.generate({profile: 'rectangular-yard'}).data;
            if (yard.kind !== 'rectangular-yard') throw new Error('Expected a rectangular enclosure.');
            expect(yard.side * 4).toBe(yard.perimeter);
            expect(yard.area).toBe(yard.perimeter ** 2 / 16);
            expect(2 * (yard.alternateSides[0] + yard.alternateSides[1])).toBe(yard.perimeter);
            expect(yard.alternateArea).toBe(yard.alternateSides[0] * yard.alternateSides[1]);
            expect(yard.alternateArea).toBeLessThan(yard.area);
        }
    });

    it('enumerates all bounded box designs up to order and computes their surface areas', () => {
        for (let seed = 1; seed <= 36; seed++) {
            setSeed(seed * 7129);
            const box = generator.generate({profile: 'box'}).data;
            if (box.kind !== 'box') throw new Error('Expected a box design.');
            const expected = new Set<string>();
            for (let h = 1; h <= box.maximumDimension; h++) {
                for (let w = h; w <= box.maximumDimension; w++) {
                    for (let l = w; l <= box.maximumDimension; l++) {
                        if (l * w * h === box.exactVolume) expected.add([l, w, h].join(','));
                    }
                }
            }
            expect(expected.size).toBeGreaterThan(1);
            expect(new Set(box.cases.map(item => item.dimensions.join(',')))).toEqual(expected);
            for (const {dimensions: [l, w, h], surface} of box.cases) expect(surface).toBe(2 * (l * w + l * h + w * h));
            expect(box.cases[0]!.surface).toBe(Math.min(...box.cases.map(item => item.surface)));
            expect(box.cases.at(-1)!.surface).toBeGreaterThan(box.cases[0]!.surface);
        }
    });
});
