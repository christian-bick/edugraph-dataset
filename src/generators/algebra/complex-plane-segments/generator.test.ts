import {expect,it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {complexPlaneSegment} from '../../../types/complex-plane-problems.ts';
import {isComplexPlaneSegment} from '../../../types/problem-guards/complex-plane.ts';
import generator from './generator.ts';

it.each(['distance','midpoint'] as const)('supplies the exact complex difference, length and midpoint for %s', quantity => {
    let fractional = false, radical = false;
    for (let seed = 0; seed < 60; seed++) {
        setSeed(seed);
        const {data:p} = generator.generate({quantity});
        expect(p.quantity).toBe(quantity);
        expect(isComplexPlaneSegment(p)).toBe(true);
        const dx = p.end.real-p.start.real, dy = p.end.imaginary-p.start.imaginary;
        expect(p.difference).toEqual({real:dx,imaginary:dy});
        expect(p.distance.coefficient**2*p.distance.radicand).toBe(dx**2+dy**2);
        for(let i=2;i*i<=p.distance.radicand;i++) expect(p.distance.radicand%(i*i)).not.toBe(0);
        expect([p.midpoint.real-p.start.real,p.midpoint.imaginary-p.start.imaginary]).toEqual([dx/2,dy/2]);
        fractional ||= !Number.isInteger(p.midpoint.real) || !Number.isInteger(p.midpoint.imaginary);
        radical ||= p.distance.radicand > 1;
    }
    expect(fractional && radical).toBe(true);
});
it('accounts for a coincident pair and rejects unsupported configurations', () => {
    const z={real:3,imaginary:1};
    expect(complexPlaneSegment('distance',z,z).distance).toEqual({coefficient:0,radicand:1});
    expect(() => generator.generate({} as never)).toThrow();
    expect(() => generator.generate({quantity:'bad'} as never)).toThrow();
});
