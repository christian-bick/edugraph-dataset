import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isPlaneEquationLoci} from '../../../types/problem-guards/plane-equation-locus.ts';
import {PlaneEquationLociGenerator} from './generator.ts';

const generator = new PlaneEquationLociGenerator();
it('tests genuine members and nonmembers, and proves continuation with an actual out-of-frame solution', () => {
    const types = new Set<string>(), nonmemberPositions = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({});
        setSeed(seed);
        expect(generator.generate({}).data).toEqual(data);
        expect(isPlaneEquationLoci(data)).toBe(true);
        const e = data.equation;
        types.add(e.kind === 'circle' ? 'circle' : e.slope !== 0 ? 'oblique' : e.free === 'x' ? 'horizontal' : 'vertical');
        const outside = data.beyondWindow.point;
        expect(Math.max(Math.abs(outside.x),Math.abs(outside.y))).toBeGreaterThan(data.extent);
        expect(data.beyondWindow.left).toBe(data.beyondWindow.right);
        for (const c of [...data.candidates,data.beyondWindow]) {
            const {x,y} = c.point;
            const residual = e.kind === 'circle' ? (x-e.center.x)**2+(y-e.center.y)**2-e.radiusSquared : e.equation.a*x+e.equation.b*y-e.equation.c;
            expect(c.left-c.right).toBe(residual);
        }
        expect(data.candidates.filter(c => c.left === c.right)).toHaveLength(2);
        nonmemberPositions.add(data.candidates.findIndex(c => c.left !== c.right));
    }
    expect(types).toEqual(new Set(['circle','oblique','horizontal','vertical']));
    expect(nonmemberPositions).toEqual(new Set([0,1,2]));
});
it('rejects a missing configuration', () => expect(() => generator.generate(null as never)).toThrow('plane-equation-loci'));
