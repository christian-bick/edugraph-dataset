import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {RationalInverseRelationProblem} from '../../../types/rational-inverse-relation.ts';
import {RationalUndoView} from './rational-undo-view.tsx';

const addition: RationalInverseRelationProblem = {
    kind: 'rational-inverse-relation', operation: 'addition', input: {numerator: -1, denominator: 5},
    operand: {numerator: -2, denominator: 5}, result: {numerator: -3, denominator: 5}
};
const multiplication: RationalInverseRelationProblem = {
    kind: 'rational-inverse-relation', operation: 'multiplication', input: {numerator: -1, denominator: 2},
    operand: {numerator: 2, denominator: 3}, result: {numerator: -1, denominator: 3}
};
const render = (mode: 'explain' | 'recover', isSolutionView: boolean, data = addition) => renderToStaticMarkup(
    <RationalUndoView mode={mode} payload={{
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'rational-undo', targetLabels: [], seed: 1, isSolutionView
    }} />
);

it('lets learners choose their own addend before providing a complete calculation and undo', () => {
    expect(render('explain', false)).toContain('Choose a nonzero signed fraction to add.');
    expect(render('explain', false)).not.toContain('forward-calculation');
    expect(render('explain', true)).toContain('-1/5 + (-2/5) = -3/5');
    expect(render('explain', true)).toContain('-3/5 − (-2/5) = -1/5');
});

it('leaves the unknown visible and divides by the same nonzero multiplier in the solution', () => {
    const question = render('recover', false, multiplication);
    expect(question).toContain('x × 2/3 = -1/3');
    expect(question).not.toContain('inverse-calculation');
    const solution = render('recover', true, multiplication);
    expect(solution).toContain('x = -1/3 ÷ 2/3 = -1/2');
    expect(solution).toContain('same nonzero factor');
});
