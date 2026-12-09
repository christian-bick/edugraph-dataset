import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {directedSegmentRatio, isDirectedSegmentRatio} from '../../../types/problem-guards/coordinate-measures.ts';
import {DirectedSegmentRatiosGenerator} from './generator.ts';

const generator = new DirectedSegmentRatiosGenerator();
it('divides horizontal, vertical and oblique segments internally in either direction, including the midpoint', () => {
    const directions = new Set<string>(), shares = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({});
        setSeed(seed);
        expect(generator.generate({}).data).toEqual(data);
        expect(isDirectedSegmentRatio(data)).toBe(true);
        const {start, end, firstShare: m, secondShare: n, divisionPoint: p} = data;
        const reversed = directedSegmentRatio(end, start, n, m);
        expect(reversed.divisionPoint).toEqual(p);
        const reversedSameShares = directedSegmentRatio(end, start, m, n);
        if (m !== n) expect(reversedSameShares.divisionPoint).not.toEqual(p);
        directions.add(start.x === end.x ? 'vertical' : start.y === end.y ? 'horizontal' : start.x < end.x ? 'right' : 'left');
        shares.add(m === n ? 'midpoint' : m < n ? 'before' : 'after');
        for (const axis of ['x', 'y'] as const) {
            const {numerator, denominator} = p[axis];
            expect((numerator - start[axis] * denominator) * n).toBe((end[axis] * denominator - numerator) * m);
            expect(numerator / denominator).toBeGreaterThanOrEqual(Math.min(start[axis], end[axis]));
            expect(numerator / denominator).toBeLessThanOrEqual(Math.max(start[axis], end[axis]));
        }
    }
    expect(directions).toEqual(new Set(['vertical', 'horizontal', 'right', 'left']));
    expect(shares).toEqual(new Set(['midpoint', 'before', 'after']));
});

it('rejects degenerate endpoints, zero shares, false points and unsafe displacements', () => {
    const a = {x: 0, y: 1}, b = {x: 6, y: -3}, data = directedSegmentRatio(a, b, 1, 2);
    for (const bad of [null, {}, {...data, end: a}, {...data, firstShare: 0}, {...data, secondShare: -1},
        {...data, divisionPoint: {x: {numerator: 4, denominator: 1}, y: data.divisionPoint.y}},
        {...data, start: {x: -Number.MAX_SAFE_INTEGER, y: 0}, end: {x: Number.MAX_SAFE_INTEGER, y: 1}}]) {
        expect(isDirectedSegmentRatio(bad)).toBe(false);
    }
    expect(() => generator.generate(null as never)).toThrow();
});
