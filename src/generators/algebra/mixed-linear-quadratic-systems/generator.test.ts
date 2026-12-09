import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {QuadraticRealCoordinate} from '../../../types/plane-equation-locus-problems.ts';
import {isMixedSystem} from '../../../types/problem-guards/mixed-linear-quadratic-system.ts';
import {MixedLinearQuadraticSystemsGenerator} from './generator.ts';

const generator = new MixedLinearQuadraticSystemsGenerator();
function number(q: QuadraticRealCoordinate, d: number) {
    return q.rational.numerator/q.rational.denominator + q.radical.numerator/q.radical.denominator * Math.sqrt(d);
}
it('preserves both residual degrees, all intersection cases, true verticals, the standard example and the graph window', () => {
    const cases = new Set<string>();
    for (let seed = 0; seed < 260; seed++) {
        setSeed(seed);
        const {data} = generator.generate({});
        setSeed(seed);
        expect(generator.generate({}).data).toEqual(data);
        expect(isMixedSystem(data)).toBe(true);
        const {line,conic,solutions,reduction:r} = data, e = conic.residual;
        cases.add(conic.kind+'-'+data.intersectionKind);
        expect(line.equation.a !== 0 || line.equation.b !== 0).toBe(true);
        expect(e.xx !== 0 || e.xy !== 0 || e.yy !== 0).toBe(true);
        if (line.free === 'y' && line.slope === 0) cases.add('vertical-line');
        if (conic.kind === 'circle' && conic.radiusSquared === 3 && line.slope === -3) cases.add('standard');
        expect(solutions).toHaveLength(r.a === 0 ? 1 : r.discriminant! < 0 ? 0 : r.discriminant === 0 ? 1 : 2);
        for (const p of solutions) {
            const x = number(p.x,p.radicand), y = number(p.y,p.radicand), t = line.free === 'x' ? x : y;
            expect(Math.max(Math.abs(x),Math.abs(y))).toBeLessThan(data.extent);
            expect(r.a*t*t+r.b*t+r.c).toBeCloseTo(0,8);
            expect(line.equation.a*x+line.equation.b*y).toBeCloseTo(line.equation.c,8);
            if (conic.kind === 'circle') expect((x-conic.center.x)**2+(y-conic.center.y)**2).toBeCloseTo(conic.radiusSquared,8);
            else expect((x-conic.focus.x)**2+(y-conic.focus.y)**2).toBeCloseTo(((conic.directrix.coordinate === 'x' ? x : y)-conic.directrix.value)**2,8);
            expect([p.lineResidual,p.conicResidual].every(v => v.rational.numerator === 0 && v.radical.numerator === 0)).toBe(true);
        }
    }
    for (const family of ['circle','parabola']) for (const status of ['secant','tangent','disjoint']) expect(cases.has(family+'-'+status)).toBe(true);
    for (const scenario of ['vertical-line','standard','parabola-single-crossing']) expect(cases.has(scenario)).toBe(true);
});
it('rejects a missing configuration', () => expect(() => generator.generate(null as never)).toThrow('mixed-linear-quadratic-systems'));
