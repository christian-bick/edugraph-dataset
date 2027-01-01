import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isRationalRootBoundaryProblem} from '../../../types/problem-guards/rational-root-boundary.ts';
import {RationalRootBoundariesGenerator} from './generator.ts';

const generator = new RationalRootBoundariesGenerator();

it('draws strictly interior integer areas with consecutive-square witnesses', () => {
    const areas = new Set<number>(), roots = new Set<number>();
    for (let seed = 0; seed < 180; seed++) {
        setSeed(seed);
        const {data} = generator.generate({});
        expect(isRationalRootBoundaryProblem(data)).toBe(true);
        const [low, high] = data.neighboringSquares;
        expect(high.root).toBe(low.root + 1);
        expect(data.radicand).toBeGreaterThan(low.root ** 2);
        expect(data.radicand).toBeLessThan(high.root ** 2);
        expect(Number.isInteger(Math.sqrt(data.radicand))).toBe(false);
        areas.add(data.radicand);
        roots.add(low.root);
    }
    expect(areas.size).toBeGreaterThan(75);
    expect(roots.size).toBe(12);
});

it('replays exact witnesses and rejects absent configuration or contradictory square data', () => {
    setSeed(73);
    const first = generator.generate({});
    setSeed(73);
    expect(generator.generate({})).toEqual(first);
    expect(() => generator.generate(null as never)).toThrow('Configuration');
    const [below, above] = first.data.neighboringSquares;
    expect(isRationalRootBoundaryProblem({...first.data, radicand: below.area})).toBe(false);
    expect(isRationalRootBoundaryProblem({...first.data, neighboringSquares: [below, {...above, area: 0}]})).toBe(false);
    expect(isRationalRootBoundaryProblem({...first.data, neighboringSquares: [below, {root: above.root + 1, area: (above.root + 1) ** 2}]})).toBe(false);
});
