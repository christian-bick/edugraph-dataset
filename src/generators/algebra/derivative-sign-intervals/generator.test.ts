import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {derivativeBehavior, isDerivativeBehaviorProblem} from '../../../types/derivative-behavior-problems.ts';
import {DerivativeSignIntervalsGenerator} from './generator.ts';

const source = new DerivativeSignIntervalsGenerator();
function evaluate(values: readonly number[], input: number) {
    return values.reduceRight((sum, value) => sum * input + value, 0);
}

it.each(['monotonicity', 'local-extrema', 'closed-extrema'] as const)('certifies polynomial and sign boundaries for %s', task => {
    const signs = new Set<number>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = source.generate({task});
        expect(isDerivativeBehaviorProblem(data)).toBe(true);
        expect(data.coefficients.slice(1).map((coefficient, degree) => coefficient * (degree + 1)))
            .toEqual(data.derivative.coefficients);
        data.intervals.forEach(({start, end, sign}) => {
            const x = start === null ? end! - 1 : end === null ? start + 1 : (start + end) / 2;
            expect(Math.sign(evaluate(data.derivative.coefficients, x))).toBe(sign);
        });
        expect(data.critical.every(({input}) => evaluate(data.derivative.coefficients, input) === 0)).toBe(true);
        signs.add(Math.sign(data.derivative.scale));
        if (task === 'closed-extrema') {
            const closed = data.closed!;
            expect(closed.candidates.map(({input}) => input)).toEqual([closed.domain[0], ...data.critical.map(({input}) => input), closed.domain[1]]);
            for (const {input, output} of closed.candidates) expect(evaluate(data.coefficients, input)).toBe(output);
            expect(closed.minimumInputs).toEqual(closed.candidates.filter(({output}) => output === closed.minimum).map(({input}) => input));
            expect(closed.maximumInputs).toEqual(closed.candidates.filter(({output}) => output === closed.maximum).map(({input}) => input));
        } else {
            expect(data.critical.filter(({type}) => type === 'neither')).toHaveLength(1);
            expect(data.intervals).toHaveLength(3);
            expect(data.monotonicRuns).toHaveLength(2);
        }
    }
    expect(signs).toEqual(new Set([-1, 1]));
});

it('reports every attaining input when endpoint and interior comparisons include ties', () => {
    const factors = [-2, 0, 2].map(root => ({kind: 'linear', root, multiplicity: 1} as const));
    const data = derivativeBehavior('closed-extrema', 12, factors, 0, [-3, 3]);
    expect(data.closed).toMatchObject({minimum: -48, maximum: 27, minimumInputs: [-2, 2], maximumInputs: [-3, 3]});
    expect(isDerivativeBehaviorProblem({...data, closed: {...data.closed, maximumInputs: [-3]}})).toBe(false);
    expect(() => source.generate({})).toThrow('task');
    expect(() => source.generate({task: 'unsupported' as never})).toThrow('derivative investigation');
});
