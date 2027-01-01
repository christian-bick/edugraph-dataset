import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {intervalRate, intervalRuleValue} from '../../../types/paired-interval-rates.ts';
import {isPairedIntervalRatesProblem} from '../../../types/problem-guards/paired-interval-rates.ts';
import {PairedIntervalRatesGenerator} from './generator.ts';

const generator = new PairedIntervalRatesGenerator();

it.each([[Area.QuadraticExpressionDependence, 'quadratic'], [Area.InverseProportionalDependence, 'inverse']] as const)(
    'selects %s and derives exact changes over equal steps', (area, comparison) => {
        const sample = generateWithLabels(generator, [Area.NumericFunction, Area.AffineExpressionDependence, Area.AverageRateOfChange, area]);
        expect(sample?.data.nonlinear.family).toBe(comparison);
        expect(sample?.labels).toEqual([area]);
        const steps = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const first = generator.generate({comparison});
            setSeed(seed);
            expect(generator.generate({comparison})).toEqual(first);
            const {data} = first;
            expect(isPairedIntervalRatesProblem(data)).toBe(true);
            const [a, b, c] = data.inputs;
            const step = b - a;
            steps.add(step);
            expect(c - b).toBe(step);
            const firstAffine = intervalRate(data.linear, a, b);
            const secondAffine = intervalRate(data.linear, b, c);
            expect(firstAffine.rate.result).toEqual({numerator: data.linear.slope, denominator: 1});
            expect(secondAffine.rate.result).toEqual(firstAffine.rate.result);
            const values = data.inputs.map(x => intervalRuleValue(data.nonlinear, x));
            expect(values.every(value => value.denominator === 1)).toBe(true);
            const firstChange = intervalRate(data.nonlinear, a, b).difference.result;
            const laterChange = intervalRate(data.nonlinear, b, c).difference.result;
            expect(firstChange.numerator).toBe(values[1]!.numerator - values[0]!.numerator);
            expect(laterChange.numerator).toBe(values[2]!.numerator - values[1]!.numerator);
            expect(laterChange.numerator).toBeGreaterThan(firstChange.numerator);
            expect(Math.sign(firstChange.numerator)).toBe(comparison === 'quadratic' ? 1 : -1);
        }
        expect(steps).toEqual(new Set([1, 2]));
    });

it('keeps additional integer-spaced inverse table rows exact as fractions', () => {
    expect(intervalRuleValue({family: 'inverse', factor: 30}, 4)).toEqual({numerator: 15, denominator: 2});
    const result = intervalRate({family: 'inverse', factor: 30}, 3, 5);
    expect(result.difference.result).toEqual({numerator: -4, denominator: 1});
    expect(result.rate.result).toEqual({numerator: -2, denominator: 1});
});

it('rejects invalid profiles, unequal steps, negative outputs and noninteger authored inverse endpoints', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({comparison: 'other' as 'inverse'})).toThrow(GeneratorValidationError);
    const valid = {kind: 'paired-interval-rates', inputs: [1, 2, 3], linear: {family: 'affine', slope: -3, intercept: 30},
        nonlinear: {family: 'inverse', factor: 12}} as const;
    expect(isPairedIntervalRatesProblem(valid)).toBe(true);
    for (const invalid of [null, {...valid, inputs: [1, 2, 4]}, {...valid, nonlinear: {family: 'inverse', factor: 11}},
        {...valid, linear: {family: 'affine', slope: -20, intercept: 30}}, {...valid, inputs: [0, 1, 2]},
        {...valid, nonlinear: {family: 'quadratic', factor: 3}}]) expect(isPairedIntervalRatesProblem(invalid)).toBe(false);
});
