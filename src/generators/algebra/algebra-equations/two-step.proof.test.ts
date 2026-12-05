import {expect, it} from 'vitest';
import {isAlgebraicEquationProblem} from '../../../types/problem-guards/algebra-statement.ts';
import {isTwoStepEquationProblem} from '../../../types/problem-guards/algebra-two-step-equation.ts';
import {buildTwoStepEquationProblem, storyFrames, symbolicFrames} from './two-step.ts';

it('proves both inverse orders, source substitution and arithmetic for every selected exact frame', () => {
    const forms = new Set<string>();
    const stories = new Set<string>();
    for (const frame of [...symbolicFrames, ...storyFrames]) {
        const data = buildTwoStepEquationProblem(frame);
        expect(isAlgebraicEquationProblem(data)).toBe(true);
        if (!isTwoStepEquationProblem(data)) throw new Error('Unwitnessed two-step equation.');
        const {twoStep, solutionWitness} = data;
        const groupFirst = frame.form === 'added-then-scaled';
        expect(twoStep.form).toBe(frame.form);
        expect(twoStep.original.left).toMatchObject(groupFirst ? {operation: 'multiplication', right: {kind: 'group'}}
            : {operation: 'addition', left: {operation: 'multiplication'}});
        expect(twoStep.firstTransformation.kind).toBe(groupFirst ? 'divide-by-nonzero-coefficient' : 'subtract-same-addend');
        expect(solutionWitness.transformations.map(step => step.kind)).toEqual([groupFirst ? 'subtract-same-addend' : 'divide-by-nonzero-coefficient']);
        expect(twoStep.arithmetic.reductions.flatMap(step => step.evidence.kind === 'binary' ? [step.evidence.operation] : []))
            .toEqual(groupFirst ? ['division', 'subtraction'] : ['subtraction', 'division']);
        expect(twoStep.arithmetic.finalValue).toEqual(frame.solution);
        expect(twoStep.originalCheck.binding.value).toEqual(frame.solution);
        expect(twoStep.originalCheck.comparison).toMatchObject({truth: true, operator: 'equal'});
        expect(twoStep.originalCheck.left.calculation.finalValue).toEqual(twoStep.originalCheck.right.calculation.finalValue);
        expect(solutionWitness.algebraicValue).toEqual(frame.solution);
        expect(frame.coefficient.numerator).not.toBe(0);
        expect(frame.addend.numerator).not.toBe(0);
        if (twoStep.story) {
            stories.add(twoStep.story.kind);
            expect(frame.solution.numerator).toBeGreaterThan(0);
            expect(100 % twoStep.originalCheck.right.calculation.finalValue.denominator).toBe(0);
            expect(twoStep.story.kind).toBe(groupFirst ? 'ticket-bundle' : 'taxi-fare');
        } else {
            expect(frame.coefficient.denominator).toBeGreaterThan(1);
        }
        forms.add(frame.form);
    }
    expect(forms).toEqual(new Set(['scaled-then-added', 'added-then-scaled']));
    expect(stories).toEqual(new Set(['taxi-fare', 'ticket-bundle']));
    expect(symbolicFrames.some(({coefficient, addend}) => coefficient.numerator < 0 && addend.numerator < 0)).toBe(true);
    expect(symbolicFrames.some(({coefficient, addend}) => coefficient.numerator > 0 && addend.numerator > 0)).toBe(true);
});

it('rejects reordered or unbacked transformations, reused residual check, unrelated arithmetic and swapped story', () => {
    const data = buildTwoStepEquationProblem(storyFrames[0]!);
    if (!isTwoStepEquationProblem(data)) throw new Error('Expected generated original evidence.');
    const {twoStep} = data;
    expect(isTwoStepEquationProblem({...data, twoStep: undefined})).toBe(false);
    expect(isTwoStepEquationProblem({...data, twoStep: {...twoStep, firstTransformation: data.solutionWitness.transformations[0]}})).toBe(false);
    expect(isTwoStepEquationProblem({...data, twoStep: {...twoStep, originalCheck: data.solutionWitness.verification}})).toBe(false);
    expect(isTwoStepEquationProblem({...data, twoStep: {...twoStep, story: {kind: 'ticket-bundle'}}})).toBe(false);
    const sameAnswer = storyFrames.find(frame => frame.form === twoStep.form && frame.addend !== storyFrames[0]!.addend
        && frame.solution.numerator === data.solutionWitness.algebraicValue.numerator
        && frame.solution.denominator === data.solutionWitness.algebraicValue.denominator);
    expect(sameAnswer).toBeDefined();
    const alternative = buildTwoStepEquationProblem(sameAnswer!);
    expect(alternative.twoStep!.arithmetic.finalValue).toEqual(twoStep.arithmetic.finalValue);
    expect(isTwoStepEquationProblem({...data, twoStep: {...twoStep, arithmetic: alternative.twoStep!.arithmetic}})).toBe(false);
});
