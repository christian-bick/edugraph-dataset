import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {ConicResidual, CoordinateConicEquation} from '../../../types/coordinate-conic-problems.ts';
import type {IntegerPlanePoint} from '../../../types/equations-and-slope.ts';
import {coordinateCircle, isCoordinateConicRelations} from '../../../types/problem-guards/coordinate-conic.ts';
import {CoordinateConicRelationsGenerator} from './generator.ts';

const generator = new CoordinateConicRelationsGenerator();
const distanceSquared = (x: number, y: number, p: IntegerPlanePoint) => (x-p.x)**2 + (y-p.y)**2;
const evaluate = (e: ConicResidual, x: number, y: number) => e.xx*x*x + e.xy*x*y + e.yy*y*y + e.x*x + e.y*y + e.constant;
/** Recover the original radical equations with the sign retained before squaring. */
function onGeometricLocus(d: CoordinateConicEquation, x: number, y: number) {
    if (d.kind === 'circle') return distanceSquared(x,y,d.center) === d.radiusSquared;
    if (d.kind === 'parabola') return distanceSquared(x,y,d.focus) === ((d.directrix.coordinate === 'x' ? x : y) - d.directrix.value)**2;
    const first = distanceSquared(x,y,d.foci[0]), second = distanceSquared(x,y,d.foci[1]);
    const cross = d.distanceConstant**2 - first - second;
    return cross*cross === 4*first*second && (d.kind === 'ellipse' ? cross >= 0 : cross <= 0);
}
it.each(['circle-distance','completed-circle','parabola','ellipse','hyperbola'] as const)(
    'matches the original distance condition and detects spurious squared solutions for %s', relation => {
        const orientations = new Set<string>(), signs = new Set<number>(), circleFactors = new Set<number>(), radiusKinds = new Set<string>();
        for (let seed = 0; seed < 45; seed++) {
            setSeed(seed);
            const {data} = generator.generate({relation});
            const d = data.derivation, recovery = data.recovery;
            setSeed(seed);
            expect(generator.generate({relation}).data).toEqual(data);
            expect(isCoordinateConicRelations(data)).toBe(true);
            expect(d.kind).toBe(relation === 'circle-distance' || relation === 'completed-circle' ? 'circle' : relation);
            expect(recovery.addX+recovery.addY+recovery.rightBeforeCompleting).toBe(recovery.circle.radiusSquared);
            circleFactors.add(recovery.leadingFactor);
            radiusKinds.add(recovery.circle.radius.kind);
            for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) {
                if ((evaluate(d.residual,x,y) === 0) !== onGeometricLocus(d,x,y)) throw new Error('Locus disagreement at '+x+','+y);
                if (evaluate(recovery.expanded,x,y) !== recovery.leadingFactor*evaluate(recovery.circle.residual,x,y)) throw new Error('Scaled circle changed.');
            }
            if (d.kind !== 'circle') orientations.add(d.axis);
            if (d.kind === 'parabola') {
                signs.add(Math.sign(d.focalOffset));
                expect(evaluate(d.residual,d.vertex.x,d.vertex.y)).toBe(0);
            } else if (d.kind !== 'circle') {
                expect(d.kind === 'ellipse' ? d.a > d.c : d.a < d.c).toBe(true);
                for (const sign of [-1,1]) {
                    const x = d.center.x + (d.axis === 'horizontal' ? sign*d.a : 0), y = d.center.y + (d.axis === 'vertical' ? sign*d.a : 0);
                    expect(onGeometricLocus(d,x,y)).toBe(true);
                    expect(evaluate(d.residual,x,y)).toBe(0);
                }
            }
        }
        expect(circleFactors).toEqual(new Set([-3,-2,1,2,3]));
        expect(radiusKinds).toEqual(new Set(['integer','square-root']));
        if (relation === 'parabola') expect(signs).toEqual(new Set([-1,1]));
        if (relation === 'parabola' || relation === 'ellipse' || relation === 'hyperbola') expect(orientations).toEqual(new Set(['horizontal','vertical']));
    });
it('retains the independent implicit circle needed by the mixed-system standard', () => {
    expect(coordinateCircle({x:0,y:0},3)).toEqual({kind:'circle',center:{x:0,y:0},radiusSquared:3,radius:{kind:'square-root',radicand:3},
        residual:{xx:1,xy:0,yy:1,x:0,y:0,constant:-3}});
});
it.each([{},null,{relation:'line'}])('rejects invalid relations', config => {
    expect(() => generator.generate(config as never)).toThrow('coordinate-conic-relations');
});
