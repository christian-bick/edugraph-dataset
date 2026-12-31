import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ArithmeticPropertyProblem} from '../../../../types/problems.ts';
import {OperationsSimplifyByPropertyCore} from './view.tsx';

const examples = [
    {data: {propertyLaw: 'commutative', operation: 'addition', num1: 7, num2: 14, num3: 3, answer: 24},
        original: '(7 + 14) + 3', rewrite: '(7 + 3) + 14', result: '10 + 14 = 24', reason: 'a multiple of ten'},
    {data: {propertyLaw: 'associative', operation: 'addition', num1: 3, num2: 9, num3: 9, answer: 21},
        original: '(3 + 9) + 9', rewrite: '3 + (9 + 9)', result: '3 + 18 = 21', reason: '9 + 9 is a double'},
    {data: {propertyLaw: 'associative', operation: 'multiplication', num1: 3, num2: 2, num3: 5, answer: 30},
        original: '(3 × 2) × 5', rewrite: '3 × (2 × 5)', result: '3 × 10 = 30', reason: 'Use place value to multiply by 10'},
    {data: {propertyLaw: 'commutative', operation: 'multiplication', num1: 4, num2: 2, num3: 12, answer: 96},
        original: '(2 × 12) × 4', rewrite: '(2 × 4) × 12', result: '8 × 12 = 96', reason: 'uses 2 digit products'},
    {data: {propertyLaw: 'distributive', operation: 'multiplication', num1: 3, num2: 4, num3: 8,
        answer: 36, combinedFactor: 12, partialProducts: [12, 24]},
        original: '3 × (4 + 8)', rewrite: '(3 × 4) + (3 × 8)', result: '12 + 24 = 36', reason: 'single-digit multiplication facts'},
    {data: {propertyLaw: 'distributive', operation: 'multiplication', num1: 5, num2: 10, num3: 5,
        answer: 75, combinedFactor: 15, partialProducts: [50, 25]},
        original: '5 × (10 + 5)', rewrite: '(5 × 10) + (5 × 5)', result: '50 + 25 = 75', reason: 'Multiply the tens part using place value'}
] satisfies {data: ArithmeticPropertyProblem; original: string; rewrite: string; result: string; reason: string}[];

function render(data: ArithmeticPropertyProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<OperationsSimplifyByPropertyCore config={{}} payload={{
        viewId: 'operations-simplify-by-property',
        problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
    }} />);
}

describe('choose and perform a property shortcut', () => {
    it.each(examples)('keeps $original and reveals the justified rewrite only in the solution', ({data, original, rewrite, result, reason}) => {
        const question = render(data, false);
        const solution = render(data, true);
        expect(question).toContain(`data-role="original-expression">${original}`);
        expect(question).toContain('Equivalent expression blank');
        expect(question).toContain('Result blank');
        expect(question).not.toContain(rewrite);
        expect(question).not.toContain(reason);
        expect(solution).toContain(`data-role="original-expression">${original}`);
        expect(solution).toContain(`data-role="easier-expression">${rewrite}`);
        expect(solution).toContain(`data-role="worked-result">${result}`);
        expect(solution).toContain(reason);
    });

    it('rejects a regrouping whose two candidate calculations are equally easy', () => {
        expect(() => render({
            propertyLaw: 'associative', operation: 'multiplication', num1: 3, num2: 3, num3: 3, answer: 27
        }, false)).toThrow('These operands must support a simpler equivalent calculation.');
    });
});
