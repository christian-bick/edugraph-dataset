import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {RealNumberOperationProofProblem} from '../../../../types/problems.ts';
import type {NumberOperationResultProofViewConfig} from './spec.ts';
import {NumberOperationResultProofCore} from './view.tsx';

type Operation = RealNumberOperationProofProblem['operation'];
const rational = (operation: Operation): RealNumberOperationProofProblem =>
    ({kind: 'rational-closure', operation, numerators: ['a', 'c'], denominators: ['b', 'd']});
const mixed = (operation: Operation): RealNumberOperationProofProblem =>
    ({kind: 'mixed-rationality', rational: 'r', irrational: 'x', result: 's', ...(operation === 'sum'
        ? {operation, rationalDomain: 'rational'} as const : {operation, rationalDomain: 'nonzero-rational'} as const)});

function render(data: RealNumberOperationProofProblem, method: NumberOperationResultProofViewConfig['method'], isSolutionView: boolean) {
    return renderToStaticMarkup(<NumberOperationResultProofCore config={{method}} payload={{
        viewId: 'number-operation-result-proof', isSolutionView, seed: 1, targetLabels: [],
        problem: {type: 'arithmetic', data, labels: []}
    }}/>);
}

describe('written proofs for arbitrary operands', () => {
    it.each(['sum', 'product'] as const)('shows arbitrary quotients before supplying a general direct %s proof', operation => {
        const data = rational(operation);
        const question = render(data, 'direct', false);
        const solution = render(data, 'direct', true);
        for (const image of [question, solution]) {
            expect(image).toContain('arbitrary integers');
            expect(image).toContain('b ≠ 0');
            expect(image).toContain('d ≠ 0');
        }
        expect(question).toContain('direct proof in words');
        expect(question.match(/data-role="quotient-fraction"/g)).toHaveLength(2);
        expect(question).not.toContain('b·d');
        expect(solution.match(/data-role="quotient-fraction"/g)).toHaveLength(3);
        expect(solution).toContain(operation === 'sum' ? '>a·d + b·c</span>' : '>a·c</span>');
        expect(solution).toContain('>b·d</span>');
        expect(solution).toContain('two nonzero integers');
        expect(solution).toContain('ratio of integers with a nonzero denominator');
        if (operation === 'product') expect(solution).toContain('If either numerator is zero, this product is the integer 0');
    });

    it.each(['sum', 'product'] as const)('keeps the inverse step for the solution to a mixed %s', operation => {
        const data = mixed(operation);
        const question = render(data, 'contradiction', false);
        const solution = render(data, 'contradiction', true);
        const inverse = operation === 'sum' ? 'x = s − r' : 'x = s/r';
        expect(question).toContain('Write a proof by assuming s is rational');
        expect(question).toContain('contradiction');
        expect(question).toContain('irrational number');
        expect(question).not.toContain(inverse);
        expect(question).not.toContain('contradicts the hypothesis');
        expect(solution).toContain(inverse);
        expect(solution).toContain('contradicts the hypothesis that x is irrational');
        expect(solution).toContain('Therefore s is irrational');
        if (operation === 'sum') {
            expect(solution).toContain('difference of two rational numbers is rational');
            expect(question).not.toContain('nonzero rational');
            expect(solution).not.toContain('r ≠ 0');
        } else {
            expect(question).toContain('nonzero rational');
            expect(question).toContain('why r ≠ 0 is necessary');
            expect(solution).toContain('Since r ≠ 0, we can divide');
            expect(solution).toContain('If r = 0, the product is 0, which is rational');
        }
    });

    it('rejects incoherent method, operand, operation and symbol bindings', () => {
        expect(() => render(rational('sum'), 'contradiction', false)).toThrow('proof method');
        expect(() => render(mixed('product'), 'direct', true)).toThrow('proof method');
        expect(() => render({...rational('sum'), operation: 'quotient'} as never, 'direct', false)).toThrow('Unknown operation');
        expect(() => render({...rational('sum'), denominators: ['d']} as never, 'direct', true)).toThrow('two integer quotients');
        expect(() => render({...mixed('sum'), irrational: 'r'} as never, 'contradiction', true)).toThrow('distinct symbol');
        expect(() => render({...mixed('product'), rationalDomain: 'rational'} as never, 'contradiction', true)).toThrow('rational operand domain');
    });
});
