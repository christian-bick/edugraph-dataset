import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {PlanePoint} from '../../../types/equations-and-slope.ts';
import type {PlaneInequality} from '../../../types/planar-inequality-problems.ts';
import {halfPlaneContains as contains, isPlanarInequalityProblem} from '../../../types/problem-guards/planar-inequality.ts';
import {vertices, windowEdges} from './geometry.ts';
import {PlanarLinearInequalitiesGenerator} from './generator.ts';

const generator = new PlanarLinearInequalitiesGenerator();
const at = (line: PlaneInequality, p: PlanePoint) => line.a * p.x.numerator / p.x.denominator
    + line.b * p.y.numerator / p.y.denominator - line.c;

describe('planar linear inequality graphs', () => {
    it.each(['single', 'system'] as const)('certifies exact boundaries and feasible regions across %s draws', profile => {
        const kinds = new Set<string>(), relations = new Set<string>();
        let vertical = false, horizontal = false, oblique = false, fractional = false, mixedCorners = false;
        for (let seed = 0; seed < 180; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            expect(isPlanarInequalityProblem(data)).toBe(true);
            const {region, constraints, extent} = data;
            expect(constraints.length === 1).toBe(profile === 'single');
            kinds.add(region.kind);
            for (const line of constraints) {
                relations.add(line.relation);
                vertical ||= line.b === 0;
                horizontal ||= line.a === 0;
                oblique ||= line.a !== 0 && line.b !== 0;
                const lhs = line.a * line.testPoint.x + line.b * line.testPoint.y;
                expect(line.testValue).toBe(lhs);
                expect(line.relation === '>' || line.relation === '≥' ? lhs > line.c : lhs < line.c).toBe(true);
                expect(line.endpoints[0]).not.toEqual(line.endpoints[1]);
                for (const p of line.endpoints) {
                    expect(at(line, p)).toBe(0);
                    expect(Math.max(Math.abs(p.x.numerator / p.x.denominator), Math.abs(p.y.numerator / p.y.denominator))).toBe(extent);
                }
            }
            for (const p of data.polygon) expect(constraints.every(line => contains(line, p, true))).toBe(true);
            for (const {point, included} of data.corners) {
                expect(constraints.filter(line => at(line, point) === 0).length).toBeGreaterThanOrEqual(2);
                expect(included).toBe(constraints.every(line => contains(line, point, false)));
            }
            fractional ||= data.polygon.some(p => p.x.denominator > 1 || p.y.denominator > 1);
            mixedCorners ||= data.corners.some(c => c.included) && data.corners.some(c => !c.included);
            if (region.kind === 'empty') {
                const [lower, upper] = constraints;
                expect(lower.a).toBe(upper!.a);
                expect(lower.b).toBe(upper!.b);
                expect(lower.c).toBeGreaterThan(upper!.c);
                expect(data.polygon).toEqual([]);
            } else {
                expect(data.polygon.length).toBeGreaterThanOrEqual(3);
                if (region.kind === 'bounded') expect(data.corners.length).toBe(3);
                else {
                    const distant = {x: region.witness.x + 1000 * region.direction.x, y: region.witness.y + 1000 * region.direction.y};
                    expect(Math.max(Math.abs(distant.x), Math.abs(distant.y))).toBeGreaterThan(extent);
                    expect(constraints.every(line => {
                        const lhs = line.a * distant.x + line.b * distant.y;
                        return line.relation === '>' || line.relation === '≥' ? lhs > line.c : lhs < line.c;
                    })).toBe(true);
                }
            }
        }
        expect(kinds).toEqual(new Set(profile === 'single' ? ['unbounded'] : ['empty', 'bounded', 'unbounded']));
        expect(relations).toEqual(new Set(['<', '≤', '>', '≥']));
        expect([vertical, horizontal, oblique, fractional]).toEqual([true, true, true, true]);
        if (profile === 'system') expect(mixedCorners).toBe(true);
    });

    it('uses exact thirds and keeps strict intersections separate from the window clipping polygon', () => {
        const lines: PlaneInequality[] = [{a: 1, b: 2, c: 1, relation: '<'}, {a: 0, b: 3, c: 1, relation: '≥'}];
        const [p] = vertices(lines);
        expect(p).toEqual({x: {numerator: 1, denominator: 3}, y: {numerator: 1, denominator: 3}});
        expect(contains(lines[0]!, p!, true)).toBe(true);
        expect(contains(lines[0]!, p!, false)).toBe(false);
        expect(vertices([...lines, ...windowEdges(7)]).length).toBeGreaterThan(2);
        // A nonempty half-plane can lie entirely outside a particular window.
        expect(vertices([{a: 1, b: 0, c: 8, relation: '≥'}, ...windowEdges(7)])).toEqual([]);
    });

    it('rejects unknown profiles', () => {
        expect(() => generator.generate({profile: 'unknown'} as never)).toThrow('inequality profile');
    });
});
