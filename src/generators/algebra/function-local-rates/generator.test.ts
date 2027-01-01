import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isFunctionLocalRateProblem} from '../../../types/function-local-rate-problems.ts';
import {FunctionLocalRatesGenerator} from './generator.ts';

const generator = new FunctionLocalRatesGenerator();
const tasks = ['tangent', 'instantaneous', 'instantaneous-meaning', 'rate-rule', 'rate-behavior', 'linearization'] as const;

it.each(tasks)('generates exact signed local-rate evidence for %s', task => {
    const signs = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({task});
        expect(isFunctionLocalRateProblem(data)).toBe(true);
        expect(data.task).toBe(task);
        const {coefficients: [c, b, a], at, valueAt, derivative} = data;
        const evaluate = (x: number) => c + b * x + a * x * x;
        expect(valueAt).toBe(evaluate(at));
        expect(derivative.atInput).toBe(b + 2 * a * at || 0);
        expect(b + 2 * a * derivative.zero).toBe(0);
        expect(Math.sign(derivative.endpoints[0])).toBe(-Math.sign(derivative.endpoints[1]));
        if (data.tangentPoints) {
            const [first, second] = data.tangentPoints;
            expect((second.y - first.y) / (second.x - first.x)).toBe(derivative.atInput);
            expect((first.y + second.y) / 2).toBe(valueAt);
            expect(isFunctionLocalRateProblem({...data, tangentPoints: [first, {...second, y: second.y + 1}]})).toBe(false);
        }
        if (data.approximations) {
            const [near, far] = data.approximations;
            for (const {h, linearValue, actualValue} of data.approximations) {
                expect(actualValue).toBe(evaluate(at + h));
                expect(actualValue - linearValue).toBe(a * h * h);
                expect(at + h).toBeLessThanOrEqual(data.interval[1]);
            }
            expect(Math.abs(near.actualValue - near.linearValue)).toBeLessThan(Math.abs(far.actualValue - far.linearValue));
            expect(isFunctionLocalRateProblem({...data, approximations: [near, {...far, linearValue: 200}]})).toBe(false);
        }
        signs.add(Math.sign(derivative.atInput));
        setSeed(seed);
        expect(generator.generate({task})).toEqual({data});
    }
    expect(signs).toEqual(new Set([-1, 0, 1]));
});

it('rejects missing and unsupported tasks', () => {
    expect(() => generator.generate({})).toThrow('task');
    expect(() => generator.generate({task: 'other' as never})).toThrow('local-rate investigation');
});
