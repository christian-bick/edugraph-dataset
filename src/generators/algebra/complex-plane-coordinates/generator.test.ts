import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {polarPlanePoint} from '../../../types/complex-plane-problems.ts';
import {isComplexPlaneCoordinate} from '../../../types/problem-guards/complex-plane.ts';
import generator from './generator.ts';

it.each(['rectangular', 'polar', 'projections'] as const)('links all ray and radius cases for %s', form => {
    const cases = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({form});
        expect(data.profile).toBe(form);
        expect(isComplexPlaneCoordinate(data)).toBe(true);
        const {radius, givenAngle, argument, point} = data.polar, radians = givenAngle * Math.PI / 180;
        const actual = [point.real, point.imaginary].map(c => c.coefficient * Math.sqrt(c.radicand));
        expect(actual[0]).toBeCloseTo(radius * Math.cos(radians), 12);
        expect(actual[1]).toBeCloseTo(radius * Math.sin(radians), 12);
        if (radius === 0) {cases.add('origin'); expect(argument).toBeNull();}
        else cases.add(!actual[0] ? 'imaginary axis' : !actual[1] ? 'real axis' : 'off axis');
    }
    expect(cases.size).toBe(4);
});
it('distinguishes representatives of an angle, invalid rays and malformed profiles', () => {
    expect(polarPlanePoint(2,-30).point).toEqual(polarPlanePoint(2,330).point);
    expect(polarPlanePoint(0,390).argument).toBeNull();
    expect(() => polarPlanePoint(-1,30)).toThrow();
    expect(() => polarPlanePoint(2,10)).toThrow();
    expect(() => generator.generate({} as never)).toThrow();
    expect(() => generator.generate({form:'bad'} as never)).toThrow();
});
