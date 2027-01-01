import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isDerivativeExpressionProblem, type DerivativeTerm, type ElementaryFunction} from '../../../types/derivative-expression-problems.ts';
import type {DerivativeExpressionProblem} from '../../../types/problems.ts';
import {DerivativeExpressionsGenerator} from './generator.ts';

const generator = new DerivativeExpressionsGenerator();
const tasks = ['constant', 'power', 'exponential', 'trigonometric', 'linearity', 'product', 'composition'] as const;

function at(rule: ElementaryFunction, x: number): number {
    switch (rule.kind) {
        case 'power': return rule.coefficient * x ** rule.exponent;
        case 'affine': return rule.slope * x + rule.intercept;
        case 'exponential': return rule.coefficient * (rule.base === 'e' ? Math.E : rule.base) ** x;
        case 'trigonometric': return rule.coefficient * Math[rule.function](x);
    }
}
const rate = (term: DerivativeTerm, x: number) => at(term.rule, x) * (term.logFactor === undefined ? 1 : Math.log(term.logFactor));

function calculate(data: DerivativeExpressionProblem, x: number): readonly [number, number] {
    if (data.task === 'linearity') {
        return [data.weights[0] * at(data.terms[0].rule, x) + data.weights[1] * at(data.terms[1].rule, x),
            rate(data.result[0], x) + rate(data.result[1], x)];
    }
    if (data.task === 'product') {
        const [u, v] = data.factors;
        return [at(u.rule, x) * at(v.rule, x), rate(u.derivative, x) * at(v.rule, x) + at(u.rule, x) * rate(v.derivative, x)];
    }
    if (data.task === 'composition') {
        const inner = at(data.inner.rule, x);
        return [at(data.outer.rule, inner), rate(data.outer.derivative, inner) * rate(data.inner.derivative, x)];
    }
    return [at(data.expression.rule, x), rate(data.expression.derivative, x)];
}

it.each(tasks)('produces a valid exact %s witness consistent with independent numerical slopes', task => {
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({task});
        expect(isDerivativeExpressionProblem(data)).toBe(true);
        expect(data.task).toBe(task);
        for (const x of [-1.75, -0.75, 0.75, 1.75]) {
            const h = 0.00001;
            expect((calculate(data, x + h)[0] - calculate(data, x - h)[0]) / (2 * h)).toBeCloseTo(calculate(data, x)[1], 4);
        }
        setSeed(seed);
        expect(generator.generate({task})).toEqual({data});
    }
});

it('rejects a missing task or incorrect derivative/domain evidence', () => {
    expect(() => generator.generate({})).toThrow('task');
    expect(() => generator.generate({task: 'unsupported' as never})).toThrow('differentiation task');
    const {data} = generator.generate({task: 'constant'});
    if (data.task !== 'constant') throw new Error('Expected constant.');
    expect(isDerivativeExpressionProblem({...data, excludedInput: 0})).toBe(false);
    expect(isDerivativeExpressionProblem({...data, expression: {...data.expression, derivative: {rule: data.expression.rule}}})).toBe(false);
});
