import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {evaluatePolynomialAt, isRationalExpressionOperation} from '../../../types/problem-guards/rational-expression-operation.ts';
import {RationalExpressionOperationsGenerator} from './generator.ts';

const generator = new RationalExpressionOperationsGenerator();
const relations = ['sum', 'difference', 'product', 'quotient', 'closure'] as const;
const unique = (values: readonly number[]) => [...new Set(values)].sort((a, b) => a - b);

it.each(relations)('checks the four exact quotient identities and original domains for %s draws', relation => {
    const cases = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relation});
        expect(isRationalExpressionOperation(data)).toBe(true);
        const {left, right, results, example, common} = data;
        const poles = unique([...left.denominator.roots, ...right.denominator.roots]);
        const divisorZeros = right.numerator.roots;
        expect(divisorZeros.some(value => !poles.includes(value))).toBe(true);
        for (const op of ['sum', 'difference', 'product', 'quotient'] as const) {
            const r = results[op];
            expect(r.excludedInputs).toEqual(op === 'quotient' ? unique([...poles, ...divisorZeros]) : poles);
            for (const x of [-7, -5, example.input, 10]) {
                const a = evaluatePolynomialAt(left.numerator.coefficients, x), b = evaluatePolynomialAt(left.denominator.coefficients, x);
                const c = evaluatePolynomialAt(right.numerator.coefficients, x), d = evaluatePolynomialAt(right.denominator.coefficients, x);
                const numerator = op === 'sum' ? a * d + c * b : op === 'difference' ? a * d - c * b : op === 'product' ? a * c : a * d;
                const denominator = op === 'quotient' ? b * c : b * d;
                expect(BigInt(evaluatePolynomialAt(r.numerator, x)) * BigInt(denominator))
                    .toBe(BigInt(numerator) * BigInt(evaluatePolynomialAt(r.denominator, x)));
            }
        }
        cases.add(data.operation);
        cases.add(results[data.operation].cancelled.length > 1 ? 'cancels' : 'no-cancellation');
        if (right.denominator.roots.length > 1) cases.add('shared-factor');
        if (common.denominator.length === 2) cases.add('same-denominator');
        setSeed(seed);
        expect(generator.generate({relation}).data).toEqual(data);
    }
    if (relation === 'closure') for (const op of ['sum', 'difference', 'product', 'quotient']) expect(cases.has(op)).toBe(true);
    else expect(cases.has(relation)).toBe(true);
    expect(cases.has('cancels')).toBe(true);
    if (relation === 'sum' || relation === 'difference') {
        expect(cases.has('shared-factor')).toBe(true);
        expect(cases.has('same-denominator')).toBe(true);
    }
});

it.each([null, {}, {relation: ''}, {relation: 'unsupported'}])('rejects invalid operation profiles', config => {
    expect(() => generator.generate(config as never)).toThrow('rational-expression-operations');
});
