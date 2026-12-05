import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {AlgebraExpressionEquivalenceProblem, ExactSymbolicExpressionNode} from '../../../../types/problems.ts';
import {buildEquivalenceViewFixture, equivalenceBinary, equivalenceGroup, equivalenceNumber, equivalenceVariable} from '../algebra-equivalence-fixtures.ts';
import {AlgebraEquivalentFormInterpretationCore} from './view.tsx';

type Value = readonly [numerator: number, denominator: number];

function scoreProblem(multiplier: Value, offset: Value, equivalent: ExactSymbolicExpressionNode): AlgebraExpressionEquivalenceProblem {
    const source = equivalenceBinary('final-score', 'addition',
        equivalenceBinary('adjustment', 'multiplication', equivalenceNumber('multiplier', ...multiplier),
            equivalenceGroup('adjustment-group', equivalenceBinary('adjusted-score', 'addition',
                equivalenceVariable('before-adjustment'), equivalenceNumber('offset', ...offset)))),
        equivalenceVariable('starting-score'));
    return {
        ...buildEquivalenceViewFixture(source, equivalent, {kind: 'coefficient-normalization'}),
        scoreContext: {
            scoreSymbolId: 'x',
            adjustmentMultiplier: {numerator: multiplier[0], denominator: multiplier[1]},
            preliminaryOffset: {numerator: offset[0], denominator: offset[1]}
        }
    };
}

function combined(coefficient: Value, constant: Value) {
    return equivalenceBinary('combined', 'addition',
        equivalenceBinary('score-term', 'multiplication', equivalenceNumber('coefficient', ...coefficient), equivalenceVariable('score')),
        equivalenceNumber('constant', ...constant));
}

function render(data: AlgebraExpressionEquivalenceProblem, isSolutionView: boolean) {
    const payload: ViewRenderPayload<'algebra-equivalent-form-interpretation'> = {
        viewId: 'algebra-equivalent-form-interpretation',
        problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
    };
    return renderToStaticMarkup(<AlgebraEquivalentFormInterpretationCore payload={payload} />);
}

describe('interpret two forms of a score rule', () => {
    it('shows both complete expressions and the score rule while withholding the interpretation', () => {
        const question = render(scoreProblem([1, 2], [4, 1], combined([3, 2], [2, 1])), false);
        expect(question).toContain('add 4 points to the starting score');
        expect(question).toContain('multiply that amount by 1/2');
        expect(question).toContain('Add the adjustment to the starting score');
        expect(question).toContain('data-role="score-form-first"');
        expect(question).toContain('data-role="score-form-second"');
        expect(question).not.toContain('data-role="score-form-coefficient"');
        expect(question).not.toContain('data-role="score-form-constant"');
    });

    it('interprets the coefficient and signed constant using the exact common form', () => {
        const data = scoreProblem([1, 2], [-4, 1], combined([3, 2], [-2, 1]));
        const question = render(data, false);
        const solution = render(data, true);
        expect(question).toContain('subtract 4 points from the starting score');
        expect(solution).toContain('Score multiplier 3/2.');
        expect(solution).toMatch(/raises\s+the final score by 3\/2 points/);
        expect(solution).toContain('fixed deduction of 2 points');
        expect(solution).toContain('a final score of −2');
    });

    it('handles a negative score multiplier independently of a positive fixed amount', () => {
        const solution = render(scoreProblem([-3, 2], [-2, 1], combined([-1, 2], [3, 1])), true);
        expect(solution).toContain('Score multiplier −1/2.');
        expect(solution).toMatch(/lowers\s+the final score by 1\/2 points/);
        expect(solution).toContain('fixed bonus of 3 points');
    });

    it('handles zero coefficient cancellation and an omitted constant', () => {
        const cancellation = render(scoreProblem([-1, 1], [3, 1], equivalenceNumber('result', -3)), true);
        expect(cancellation).toContain('Score multiplier 0.');
        expect(cancellation).toContain('Changing the starting score does not change the final score.');
        const noOffset = render(scoreProblem([0, 1], [3, 1], equivalenceVariable('result')), true);
        expect(noOffset).toContain('Score multiplier 1.');
        expect(noOffset).toContain('the final score by 1 point.');
        expect(noOffset).toContain('Fixed amount 0.');
        expect(noOffset).toContain('There is no fixed bonus or deduction.');
    });

    it('rejects a story that names a different adjustment from the given expressions', () => {
        const data = scoreProblem([1, 2], [4, 1], combined([3, 2], [2, 1]));
        const scoreContext = {...data.scoreContext!, preliminaryOffset: {numerator: 5, denominator: 1}};
        expect(() => render({...data, scoreContext}, false)).toThrow('score-adjustment story that agrees');
    });
});
