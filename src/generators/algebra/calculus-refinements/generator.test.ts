import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {calculusFraction} from '../../../types/calculus-affine.ts';
import {isCalculusRefinementsProblem, rightRectanglePartition} from '../../../types/calculus-refinement-problems.ts';
import {addAffineScalars, divideAffineScalars} from '../../../types/problem-guards/algebra-affine.ts';
import {CalculusRefinementsGenerator} from './generator.ts';

const generator = new CalculusRefinementsGenerator();

it('gives the exact canceled difference quotient for both signs of the increment', () => {
    const derivatives = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({task: 'derivative'});
        if (data.task !== 'derivative') throw new Error('Expected the derivative profile.');
        expect(isCalculusRefinementsProblem(data)).toBe(true);
        const {coefficients: [c, b, a], at, valueAt, derivative} = data;
        const evaluate = (x: number) => (a * x + b) * x + c;
        expect(valueAt).toBe(evaluate(at));
        for (const step of [-0.5, -0.25, 0.25, 0.5]) {
            expect((evaluate(at + step) - valueAt) / step).toBe(derivative + a * step);
        }
        expect(isCalculusRefinementsProblem({...data, derivative: derivative + 1})).toBe(false);
        derivatives.add(Math.sign(derivative));
        setSeed(seed);
        expect(generator.generate({task: 'derivative'})).toEqual({data});
    }
    expect(derivatives).toEqual(new Set([-1, 0, 1]));
});

it('keeps the right-endpoint sum identity exact for every shown partition and other n', () => {
    const signs = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({task: 'integral'});
        if (data.task !== 'integral') throw new Error('Expected a signed integral.');
        expect(isCalculusRefinementsProblem(data)).toBe(true);
        expect(data.partitions.map(partition => partition.count)).toEqual([4, 8, 16]);
        for (const {count, sum} of [...data.partitions, rightRectanglePartition(data.rule, data.interval, 31)]) {
            expect(sum).toEqual(addAffineScalars(data.limit, divideAffineScalars(data.correction, calculusFraction(count))));
        }
        signs.add(Math.sign(data.limit.numerator));
    }
    expect(signs).toEqual(new Set([-1, 0, 1]));
    expect(() => generator.generate({})).toThrow('task');
    expect(() => generator.generate({task: 'other' as never})).toThrow('difference quotients');
});
