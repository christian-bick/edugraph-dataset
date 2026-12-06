import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isConstrainedTriangleClassificationProblem} from '../../../types/problem-guards/constrained-triangle-classification.ts';
import {TriangleDeterminationGeometryGenerator} from './generator.ts';
import {ssaCase} from './triangle-classification.ts';

const generator = new TriangleDeterminationGeometryGenerator();

it('draws the exact certified cases for all six criteria with deterministic replay', () => {
    const counts = new Map<string, Set<number | 'many'>>();
    for (const criterion of ['sss', 'aaa', 'sas', 'asa', 'aas', 'ssa'] as const) {
        const outcomes = new Set<number | 'many'>();
        for (let seed = 0; seed <= 40; seed++) {
            setSeed(seed);
            const {data} = generator.generate({criterion});
            expect(isConstrainedTriangleClassificationProblem(data)).toBe(true);
            setSeed(seed);
            expect(generator.generate({criterion}).data).toEqual(data);
            for (const row of data.cases) outcomes.add(row.solutionCount);
            if (criterion === 'sss') expect(data.cases).toHaveLength(2);
        }
        counts.set(criterion, outcomes);
    }
    expect(counts).toEqual(new Map([
        ['sss', new Set([0, 1])], ['aaa', new Set([0, 'many'])], ['sas', new Set([1])],
        ['asa', new Set([1])], ['aas', new Set([1])], ['ssa', new Set([0, 1, 2])]
    ]));
});

it.each(['sas', 'asa', 'aas'] as const)('draws multiple shapes from the %s givens', criterion => {
    const shapes = new Set<string>();
    let hasScaleneNonRightExample = false;
    for (let seed = 0; seed <= 40; seed++) {
        setSeed(seed);
        const [row] = generator.generate({criterion}).data.cases;
        if (row.kind === 'sas') {
            shapes.add(`${row.angleA},${row.ab / row.ac}`);
            // Unequal sides adjoining an obtuse angle make a scalene triangle.
            hasScaleneNonRightExample ||= row.angleA > 90 && row.ab !== row.ac;
        } else if (row.kind === 'asa' || row.kind === 'aas') {
            shapes.add(`${row.angleB},${row.angleC}`);
            const angles = new Set([row.angleB, row.angleC, 180 - row.angleB - row.angleC]);
            hasScaleneNonRightExample ||= angles.size === 3 && !angles.has(90);
        }
    }
    expect(shapes.size).toBeGreaterThan(3);
    expect(hasScaleneNonRightExample).toBe(true);
});

it.each([
    [4, [], null], [5, ['tangent'], null], [7, ['near', 'far'], null], [10, ['far'], 'origin'], [11, ['far'], 'behind-ray']
] as const)('certifies correctly located SSA intersections with radius %s', (radius, intersections, excludedPoint) => {
    const row = ssaCase(10, radius);
    expect(row.altitude).toBe(5);
    expect(row.footDistanceSquared + row.altitude ** 2).toBe(100);
    expect(row.intersectionOffsetSquared + row.altitude ** 2).toBe(radius ** 2);
    expect(row.intersections).toEqual(intersections);
    expect(row.excludedPoint).toBe(excludedPoint);
    expect(row.solutionCount).toBe(intersections.length);
});

it('rejects missing and unsupported criterion choices', () => {
    expect(() => generator.generate({} as never)).toThrow('criterion');
    expect(() => generator.generate({criterion: 'drawing'} as never)).toThrow('supported triangle measurement');
});
