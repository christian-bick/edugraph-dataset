import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {intervalRate, intervalRuleValue, pairedIntervalRateEvidence} from '../../../types/paired-interval-rates.ts';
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
            const sample = generator.generate({comparison});
            setSeed(seed);
            expect(generator.generate({comparison})).toEqual(sample);
            const {data} = sample;
            expect(isPairedIntervalRatesProblem(data)).toBe(true);
            const [a, b, c] = data.inputs;
            const step = b - a;
            steps.add(step);
            expect(c - b).toBe(step);
            const [first, second] = data.evidence.intervals;
            expect(first!.linear.rate).toEqual({numerator: data.linear.slope, denominator: 1});
            expect(second!.linear.rate).toEqual(first!.linear.rate);
            expect(first!.linear.change).toEqual({numerator: data.linear.slope * step, denominator: 1});
            expect(second!.linear.change).toEqual(first!.linear.change);
            const values = data.evidence.outputs.map(({nonlinear}) => nonlinear);
            expect(values).toEqual(data.inputs.map(x => intervalRuleValue(data.nonlinear, x)));
            expect(values.every(value => value.denominator === 1)).toBe(true);
            const firstChange = first!.nonlinear.change;
            const laterChange = second!.nonlinear.change;
            expect(firstChange.numerator).toBe(values[1]!.numerator - values[0]!.numerator);
            expect(laterChange.numerator).toBe(values[2]!.numerator - values[1]!.numerator);
            expect(laterChange.numerator).toBeGreaterThan(firstChange.numerator);
            expect(Math.sign(firstChange.numerator)).toBe(comparison === 'quadratic' ? 1 : -1);
            const ratio = ({numerator, denominator}: typeof firstChange) => numerator / denominator;
            expect(ratio(first!.nonlinear.rate)).toBe(firstChange.numerator / step);
            expect(ratio(second!.nonlinear.rate)).toBe(laterChange.numerator / step);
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
    const premise = {kind: 'paired-interval-rates', inputs: [1, 2, 3], linear: {family: 'affine', slope: -3, intercept: 30},
        nonlinear: {family: 'inverse', factor: 12}} as const;
    const valid = {...premise, evidence: pairedIntervalRateEvidence(premise)};
    expect(isPairedIntervalRatesProblem(valid)).toBe(true);
    for (const invalid of [null, premise, {...valid, inputs: [1, 2, 4]}, {...valid, nonlinear: {family: 'inverse', factor: 11}},
        {...valid, linear: {family: 'affine', slope: -20, intercept: 30}}, {...valid, inputs: [0, 1, 2]},
        {...valid, nonlinear: {family: 'quadratic', factor: 3}}]) expect(isPairedIntervalRatesProblem(invalid)).toBe(false);
    const {outputs, intervals} = valid.evidence;
    expect(isPairedIntervalRatesProblem({...valid, evidence: {outputs: [...outputs].reverse(), intervals}})).toBe(false);
    expect(isPairedIntervalRatesProblem({...valid, evidence: {outputs, intervals: [...intervals].reverse()}})).toBe(false);
});
