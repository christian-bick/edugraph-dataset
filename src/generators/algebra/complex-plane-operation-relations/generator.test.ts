import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {complexPlanePower, complexPlaneProduct, polarPlanePoint, type ComplexPlanePoint} from '../../../types/complex-plane-problems.ts';
import {isComplexPlaneOperation} from '../../../types/problem-guards/complex-plane.ts';
import generator from './generator.ts';

const components = (p: ComplexPlanePoint) => [p.real,p.imaginary].map(c => c.coefficient * Math.sqrt(c.radicand)) as [number, number];
const times = ([a,b]: number[], [c,d]: number[]) => [a*c-b*d,a*d+b*c];
it.each(['add','subtract','conjugate','multiply','power'] as const)('generates the correct exact geometric image for %s', operation => {
    for (let seed = 0; seed < 55; seed++) {
        setSeed(seed);
        const {data} = generator.generate({operation});
        expect(data.operation).toBe(operation);
        expect(isComplexPlaneOperation(data)).toBe(true);
        if (data.operation === 'multiply' || data.operation === 'power') {
            const left = components(data.left.point), actual = components(data.result.point);
            const expected = data.operation === 'multiply' ? times(left, components(data.right.point))
                : Array.from({length:data.exponent-1}).reduce<number[]>((acc) => times(acc,left), left);
            expect(actual[0]).toBeCloseTo(expected[0],11);
            expect(actual[1]).toBeCloseTo(expected[1],11);
            expect(data.result.radius).toBe(data.left.radius*data.image.scale);
            expect(data.result.givenAngle).toBe(data.left.givenAngle+data.image.rotation);
        } else if (data.operation === 'conjugate') {
            expect(data.result).toEqual({real:data.left.real,imaginary:-data.left.imaginary});
        } else {
            const k = data.operation === 'add' ? 1 : -1;
            expect(data.result).toEqual({real:data.left.real+k*data.right.real,imaginary:data.left.imaginary+k*data.right.imaginary});
        }
    }
});
it('gives the standard nonreal cube exactly and rejects undefined arguments', () => {
    const base=polarPlanePoint(2,120), cube=complexPlanePower(base,3), zero=polarPlanePoint(0,30);
    expect(base.point).toEqual({real:{coefficient:-1,radicand:1},imaginary:{coefficient:1,radicand:3}});
    expect(cube.result.point).toEqual({real:{coefficient:8,radicand:1},imaginary:{coefficient:0,radicand:1}});
    expect(() => complexPlanePower(zero,2)).toThrow();
    expect(() => complexPlanePower(base,1)).toThrow();
    expect(() => complexPlaneProduct(base,zero)).toThrow();
    expect(() => generator.generate({} as never)).toThrow();
    expect(() => generator.generate({operation:'bad'} as never)).toThrow();
});
