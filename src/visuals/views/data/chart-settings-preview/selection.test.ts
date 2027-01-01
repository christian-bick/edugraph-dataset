import {expect, it} from 'vitest';
import {bins, boxPoints, chartAllowed, counts, rangeFor, readSelection} from './selection.ts';

const rows = [12, 14, 14, 17, 18, 19, 20, 22].map((value, index) => ({label: String(index + 1), value}));

it('selects only the requested data rows and preserves whether their labels were included', () => {
    expect(rangeFor('observations', 8)).toBe('B2:B9');
    expect(readSelection('a1:b3', rows)).toEqual({first: 1, last: 3, labels: true, rows: rows.slice(0, 2)});
    expect(readSelection('B5:B9', rows)?.rows).toEqual(rows.slice(3));
    expect(readSelection('A4:B3', rows)).toBeUndefined();
    expect(chartAllowed(readSelection('B2:B3', rows)!, 'box')).toBe(false);
    expect(chartAllowed(readSelection('A2:B3', rows)!, 'line')).toBe(true);
});

it('makes discrete counts, disjoint equal-width intervals and median-of-halves quartiles from the same raw range', () => {
    expect(counts(rows).find(({label}) => label === '14')?.value).toBe(2);
    expect(bins(rows, 5)).toEqual([
        {low: 10, high: 15, value: 3}, {low: 15, high: 20, value: 3}, {low: 20, high: 25, value: 2}
    ]);
    expect(bins(rows, 2).reduce((sum, bin) => sum + bin.value, 0)).toBe(rows.length);
    expect(boxPoints(rows)).toEqual([12, 14, 17.5, 19.5, 22]);
});
