import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {buildFlexibleStrategy} from '../../../../generators/arithmetic/integer-add-subtract-strategies/domain.ts';
import type {IntegerFlexibleStrategyProblem, SubtractionThinkAdditionProblem} from '../../../../types/problems.ts';
import {OperationsAdditiveFactInversionCore} from './view.tsx';

const fact: SubtractionThinkAdditionProblem = {
    task: 'integer-add-subtract-strategy', strategy: 'subtraction-think-addition', operation: 'subtraction',
    leftOperand: 12, rightOperand: 7, answer: 5, adjustment: 3,
    steps: [
        {kind: 'operation', operation: 'addition', leftOperand: 7, rightOperand: 3, result: 10},
        {kind: 'operation', operation: 'addition', leftOperand: 10, rightOperand: 2, result: 12},
        {kind: 'operation', operation: 'addition', leftOperand: 3, rightOperand: 2, result: 5}
    ],
    knownAdditionFact: {firstAddend: 7, secondAddend: 5, sum: 12}
};

function render(data: IntegerFlexibleStrategyProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<OperationsAdditiveFactInversionCore config={{}} payload={{
        viewId: 'operations-additive-fact-inversion',
        problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
    }} />);
}

describe('subtract using a given addition fact', () => {
    it('presents the known equality and leaves only the difference blank', () => {
        const question = render(fact, false);
        expect(question).toContain('data-role="given-addition-fact">7 + 5 = 12');
        expect(question).toContain('data-role="difference-equation">12 − 7 = □');
        expect(question).not.toContain('Removing 7');
        expect(question).not.toContain('7 + 3 = 10');
    });

    it('relates both equalities explicitly and checks the recovered difference with the given fact', () => {
        const solution = render(fact, true);
        expect(solution).toContain('data-role="given-addition-fact">7 + 5 = 12');
        expect(solution).toContain('data-role="difference-equation">12 − 7 = 5');
        expect(solution).toContain('Adding 7 and 5 gives 12 again, which checks the subtraction.');
        expect(solution).not.toContain('7 + 3 = 10');
    });

    it.each([
        ['addition-make-ten', 8, 3], ['addition-near-doubles', 6, 1], ['addition-compensation-single', 7, 1],
        ['subtraction-compensation-single', 7, 1], ['subtraction-make-ten', 5, 4], ['subtraction-think-addition', 7, 2]
    ] as const)('also projects the same whole and parts from a valid %s strategy', (strategy, anchor, tail) => {
        const data = buildFlexibleStrategy(strategy, anchor, tail);
        const [part, other, total] = data.operation === 'addition'
            ? [data.leftOperand, data.rightOperand, data.answer] : [data.rightOperand, data.answer, data.leftOperand];
        const solution = render(data, true);
        expect(solution).toContain(`data-role="given-addition-fact">${part} + ${other} = ${total}`);
        expect(solution).toContain(`data-role="difference-equation">${total} − ${part} = ${other}`);
    });

    it('rejects a supplied fact that contradicts the underlying relationship', () => {
        expect(() => render({...fact, knownAdditionFact: {firstAddend: 8, secondAddend: 4, sum: 12}}, false))
            .toThrow('The supplied addition fact must agree with the whole and parts.');
    });
});
