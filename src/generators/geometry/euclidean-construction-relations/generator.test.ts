import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {
    ConstructionCircle,
    ConstructionFold,
    ConstructionKind,
    ConstructionMark,
    ConstructionPair,
    ConstructionPoint as P,
    ConstructionStroke,
    EuclideanConstructionProblem
} from '../../../types/euclidean-construction-problems.ts';
import generator from './generator.ts';
import {construct} from './constructions.ts';

const kinds: readonly ConstructionKind[] = [
    'copy-segment',
    'copy-angle',
    'perpendicular',
    'parallel',
    'perpendicular-bisector',
    'segment-midpoint',
    'angle-bisector',
    'inscribed-triangle',
    'inscribed-square',
    'inscribed-hexagon'
];
const sub = (a: P, b: P) => ({x: a.x - b.x, y: a.y - b.y});
const dot = (a: P, b: P) => a.x * b.x + a.y * b.y;
const wedge = (a: P, b: P) => a.x * b.y - a.y * b.x;
const norm = (a: P) => Math.hypot(a.x, a.y);

function checkHistory(data: EuclideanConstructionProblem) {
    const known = new Set(data.givenPoints);
    const objects = new Map<string, ConstructionStroke | ConstructionCircle | ConstructionFold>(
        [...data.givenStrokes, ...(data.givenCircles ?? [])].map(s => [s.id, s])
    );
    const at = (s: string) => data.points[s]!;
    const vec = ([a, b]: ConstructionPair) => sub(at(b), at(a));
    const reflection = (p: P, [a, b]: ConstructionPair): P => {
        const u = vec([a, b]),
            v = sub(p, at(a)),
            t = dot(u, v) / dot(u, u);
        return {x: 2 * (at(a).x + t * u.x) - p.x, y: 2 * (at(a).y + t * u.y) - p.y};
    };
    function lies(p: P, object: ConstructionStroke | ConstructionCircle | ConstructionFold) {
        if (object.kind === 'circle') {
            expect(norm(sub(p, at(object.center)))).toBeCloseTo(norm(vec(object.span)), 8);
            return;
        }
        const axis = object.kind === 'fold' ? object.axis : object.through;
        const v = sub(p, at(axis[0])),
            u = vec(axis);
        expect(wedge(u, v)).toBeCloseTo(0, 8);
        if (object.kind === 'ray' || object.kind === 'segment') expect(dot(v, u)).toBeGreaterThanOrEqual(-1e-8);
        if (object.kind === 'segment') expect(dot(v, u)).toBeLessThanOrEqual(dot(u, u) + 1e-8);
    }
    for (const step of data.steps) {
        if (step.kind === 'intersection') {
            for (const name of step.points) {
                for (const id of step.on) lies(at(name), objects.get(id)!);
                known.add(name);
            }
            if (step.selection === 'opposite-side-of-BP-from-A')
                expect(wedge(vec(['B', 'P']), vec(['B', 'A'])) * wedge(vec(['B', 'P']), vec(['B', 'Q']))).toBeLessThan(0);
            if (step.selection === 'below-target-ray') expect(wedge(vec(['P', 'T']), vec(['P', 'R']))).toBeLessThan(0);
            if (step.selection === 'other-than-O') expect(norm(vec(['O', 'D']))).toBeGreaterThan(0);
            continue;
        }
        if (step.kind === 'circle') {
            expect([step.center, ...step.span].every(p => known.has(p))).toBe(true);
            expect(norm(vec(step.span))).toBeGreaterThan(0);
        } else if (step.kind === 'fold') {
            const correspondences = [...step.images];
            if ('points' in step.align) correspondences.push(step.align.points);
            else if ('throughPoints' in step.align) {
                for (const id of step.align.throughPoints) {
                    expect(known.has(id)).toBe(true);
                    lies(at(id), step);
                }
            } else {
                expect(known.has(step.align.through)).toBe(true);
                lies(at(step.align.through), step);
                const [first, second] = step.align.strokes.map(id => objects.get(id)!);
                const endpoints = first!.kind === 'fold' ? first!.axis : (first as ConstructionStroke).through;
                for (const name of endpoints) lies(reflection(at(name), step.axis), second!);
                if (step.align.strokes[0] === step.align.strokes[1])
                    expect(dot(vec(endpoints), vec(step.axis))).toBeCloseTo(0, 8);
            }
            for (const [a, b] of correspondences) {
                expect(known.has(a)).toBe(true);
                expect(norm(sub(reflection(at(a), step.axis), at(b)))).toBeCloseTo(0, 8);
                known.add(b);
            }
        } else expect(step.through.every(p => known.has(p))).toBe(true);
        objects.set(step.id, step);
    }
    const cos = (angle: readonly [string, string, string]) => {
        const u = vec([angle[1], angle[0]]),
            v = vec([angle[1], angle[2]]);
        return dot(u, v) / (norm(u) * norm(v));
    };
    function checkMark(mark: ConstructionMark) {
        switch (mark.kind) {
            case 'right-angle':
                expect(cos(mark.corner)).toBeCloseTo(0, 8);
                break;
            case 'parallel':
                expect(wedge(vec(mark.lines[0]!), vec(mark.lines[1]!))).toBeCloseTo(0, 8);
                break;
            case 'equal-length':
                for (const edge of mark.segments) expect(norm(vec(edge))).toBeCloseTo(norm(vec(mark.segments[0]!)), 8);
                break;
            case 'equal-angle':
                expect(cos(mark.angles[0]!)).toBeCloseTo(cos(mark.angles[1]!), 8);
                break;
        }
    }
    data.marks.forEach(checkMark);
    if (data.result.startsWith('inscribed-')) {
        const rim = data.givenCircles![0]!;
        for (const v of data.resultPoints) lies(at(v), rim);
        const vertices = data.resultPoints;
        const expected = data.result === 'inscribed-triangle' ? 3 : data.result === 'inscribed-square' ? 4 : 6;
        expect(vertices.length).toBe(expected);
        for (let i = 0; i < expected; i++) {
            const start = vec(['O', vertices[i]!]),
                end = vec(['O', vertices[(i + 1) % expected]!]);
            expect(Math.atan2(wedge(start, end), dot(start, end))).toBeCloseTo((2 * Math.PI) / expected, 8);
        }
    }
    expect(data.resultPoints.every(p => known.has(p))).toBe(true);
}

it.each(kinds)('uses only legal forward dependencies and constructs the claimed %s', result => {
    for (const method of ['fold', 'straightedge-compass'] as const) {
        const positions = new Set<boolean>();
        for (let seed = 0; seed < 25; seed++) {
            setSeed(seed);
            const {data} = generator.generate({result, method});
            checkHistory(data);
            positions.add(data.resultPoints.includes('H'));
            expect(data.steps.some(s => s.kind === 'fold')).toBe(method === 'fold');
            expect(data.steps.some(s => s.kind === 'circle')).toBe(method === 'straightedge-compass');
            setSeed(seed);
            expect(generator.generate({result, method}).data).toEqual(data);
        }
        if (result === 'perpendicular') expect(positions.size).toBe(2);
    }
});
it('transfers AB onto the positive target ray through two reflections and a guide crease', () => {
    const verify = (data: EuclideanConstructionProblem) => {
        expect(data.steps.map(step => step.kind === 'fold' && step.id)).toEqual(['k', 'OY', 'h']);
        // Check the drawn axes against every aligned point, mapped endpoint and ray.
        checkHistory(data);
        const {A, B, O, T, Y, X} = data.points;
        const target = sub(T!, O!), guide = sub(Y!, O!), copy = sub(X!, O!);
        expect(Math.abs(wedge(guide, target))).toBeGreaterThan(1);
        expect(wedge(copy, target)).toBeCloseTo(0, 8);
        expect(dot(copy, target)).toBeGreaterThan(0);
        expect(norm(copy)).toBeCloseTo(norm(guide), 8);
        expect(norm(copy)).toBeCloseTo(norm(sub(B!, A!)), 8);
    };
    setSeed(1347691494);
    verify(generator.generate({result: 'copy-segment', method: 'fold'}).data);
    for (const size of [2.5, 3, 3.5, 4, 4.5, 5]) {
        for (const rotation of [[1, 0], [12/13, 5/13], [12/13, -5/13], [24/25, 7/25], [24/25, -7/25]] as const) {
            verify(construct('copy-segment', 'fold', size, false, rotation, [3/5, 4/5]));
        }
    }
});
it('rejects missing and unsupported results and methods', () => {
    for (const config of [
        {},
        {result: 'parallel'},
        {method: 'fold', result: 'hexagon'},
        {method: 'fold', result: 'incircle'},
        {method: 'fold', result: 'circumcircle'},
        {method: 'fold', result: 'exterior-tangent'},
        {method: 'measure', result: 'parallel'}
    ]) {
        expect(() => generator.generate(config as never)).toThrow();
    }
});

it.each(['incircle', 'circumcircle', 'exterior-tangent'] as const)('constructs exact incidences for %s', result => {
    const positions = new Set<boolean>();
    for (let seed = 0; seed < 48; seed++) {
        setSeed(seed);
        const {data} = generator.generate({result, method: 'straightedge-compass'});
        checkHistory(data);
        const at = (name: string) => data.points[name]!;
        const d = (a: string, b: string) => norm(sub(at(a), at(b)));
        const v = (a: string, b: string) => sub(at(b), at(a));
        if (result === 'circumcircle') {
            for (const vertex of ['A', 'B', 'C']) expect(d('O', vertex)).toBeCloseTo(d('O', 'A'), 8);
            expect(data.resultCircles?.[0]?.center).toBe('O');
            positions.add(wedge(v('A', 'B'), v('A', 'O')) * wedge(v('A', 'B'), v('A', 'C')) < 0);
        } else if (result === 'incircle') {
            for (const [a, b] of [
                ['A', 'B'],
                ['B', 'C'],
                ['C', 'A']
            ] as const) {
                const edge = v(a, b),
                    center = v(a, 'I');
                const t = dot(edge, center) / dot(edge, edge);
                expect(t).toBeGreaterThan(0);
                expect(t).toBeLessThan(1);
                expect(wedge(edge, center) / norm(edge)).toBeCloseTo(d('I', 'H'), 8);
            }
            expect(data.resultCircles?.[0]?.span).toEqual(['I', 'H']);
        } else {
            expect(d('O', 'P')).toBeGreaterThan(d('O', 'A'));
            expect(d('O', 'M')).toBeCloseTo(d('P', 'M'), 8);
            for (const vertex of ['T', 'U']) {
                expect(d('O', vertex)).toBeCloseTo(d('O', 'A'), 8);
                expect(d('M', vertex)).toBeCloseTo(d('M', 'O'), 8);
                expect(dot(v(vertex, 'O'), v(vertex, 'P'))).toBeCloseTo(0, 8);
            }
            expect(data.resultStrokes[0]?.kind).toBe('line');
            expect(d('T', 'U')).toBeGreaterThan(0);
        }
    }
    if (result === 'circumcircle') expect(positions.size).toBe(2);
});
