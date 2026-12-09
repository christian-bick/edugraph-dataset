import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {ExactCircleQuantity} from '../../../types/arc-sector-problems.ts';
import type {AlgebraicScalar} from '../../../types/problems.ts';
import {isArcSectorMeasures} from '../../../types/problem-guards/arc-sector.ts';
import {ArcSectorMeasuresGenerator} from './generator.ts';

const generator = new ArcSectorMeasuresGenerator();
const scalar = (q: AlgebraicScalar): ExactCircleQuantity => ({coefficient:q,piPower:0});
const pi: ExactCircleQuantity = {coefficient:{numerator:1,denominator:1},piPower:1};
const fullTurn = {...pi,coefficient:{numerator:2,denominator:1}};
function assertProduct(expected: ExactCircleQuantity, ...factors: ExactCircleQuantity[]) {
    const n = factors.reduce((product,v) => product * BigInt(v.coefficient.numerator), BigInt(expected.coefficient.denominator));
    const d = factors.reduce((product,v) => product * BigInt(v.coefficient.denominator), BigInt(expected.coefficient.numerator));
    expect(n).toBe(d);
    expect(factors.reduce((sum,v) => sum + v.piPower, 0)).toBe(expected.piPower);
}
it.each(['similar-arcs','radian-ratio','sector-share'] as const)('checks the exact arc, dilation and area witnesses in %s', relation => {
    const powers = new Set<number>(), scales = new Set<number>(), units = new Set<string>();
    let oneRadian = false, majorArc = false;
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relation});
        setSeed(seed);
        expect(generator.generate({relation}).data).toEqual(data);
        expect(isArcSectorMeasures(data)).toBe(true);
        const {radius,imageRadius,dilation,radians,arcLength,imageArcLength,fractionOfTurn,diskArea,sectorArea} = data;
        const theta = radians.coefficient.numerator / radians.coefficient.denominator * Math.PI ** radians.piPower;
        expect(theta).toBeGreaterThan(0);
        expect(theta).toBeLessThan(2 * Math.PI);
        if (theta === 1) oneRadian = true;
        if (theta > Math.PI) majorArc = true;
        assertProduct(scalar(imageRadius),scalar(radius),scalar(dilation));
        assertProduct(arcLength,scalar(radius),radians);
        assertProduct(imageArcLength,scalar(imageRadius),radians);
        assertProduct(imageArcLength,arcLength,scalar(dilation));
        assertProduct(radians,fractionOfTurn,fullTurn);
        assertProduct(diskArea,pi,scalar(radius),scalar(radius));
        assertProduct(sectorArea,fractionOfTurn,diskArea);
        powers.add(radians.piPower);
        scales.add(Math.sign(dilation.numerator-dilation.denominator));
        units.add(data.unit);
    }
    expect(powers).toEqual(new Set([0,1]));
    expect(scales).toEqual(new Set([-1,1]));
    expect(units).toEqual(new Set(['cm','m']));
    expect(oneRadian && majorArc).toBe(true);
});
it.each([{},null,{relation:'circle-area'}])('rejects invalid relations', config => {
    expect(() => generator.generate(config as never)).toThrow('arc-sector-measures');
});
