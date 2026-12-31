import type {AbstractProblem, RenderPayload} from '../../../types/ml-engine.ts';
import {isRationalInverseRelation, undoRationalOperation} from '../../../types/problem-guards/rational-inverse-relation.ts';
import type {RationalInverseRelationProblem} from '../../../types/rational-inverse-relation.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {formatSignedRational} from '../numbers/signed-meaning-helpers.ts';

export function RationalUndoView({payload, mode}: {
    payload: RenderPayload<AbstractProblem<RationalInverseRelationProblem>>;
    mode: 'explain' | 'recover';
}) {
    const {viewId, problem: {data}, isSolutionView} = payload;
    if (!isRationalInverseRelation(data) || mode === 'explain' && data.operation !== 'addition') {
        throw new ViewValidationError(viewId, 'Expected one reversible operation and its exact result.');
    }
    const {input, operand, result, operation} = data;
    const adding = operation === 'addition';
    const operandText = formatSignedRational(operand);
    const operandTerm = operand.numerator < 0 ? `(${operandText})` : operandText;
    const inputText = formatSignedRational(input);
    const resultText = formatSignedRational(result);
    const forward = adding ? '+' : '×';
    const inverse = {subtraction: '−', division: '÷'}[undoRationalOperation[operation]];

    return (
        <main className="w-[680px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            {mode === 'explain' ? <>
                <p className="mb-3 text-xl font-semibold">Start at {inputText}.</p>
                <p className="text-lg">Choose a nonzero signed fraction to add. Write equations for adding it and subtracting it again. Explain why you get back to the starting number.</p>
            </> : <>
                <p className="mb-3 text-lg font-semibold">Write the inverse equation, solve for the input and explain why the inverse recovers it.</p>
                <p className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-2xl font-bold tabular-nums" data-role="given-equation">x {forward} {operandTerm} = {resultText}</p>
            </>}
            {isSolutionView && (
                <section className="mt-4 space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-950" aria-label="Forward and inverse work">
                    {mode === 'explain' && <p className="text-xl font-semibold tabular-nums" data-role="forward-calculation">{inputText} {forward} {operandTerm} = {resultText}</p>}
                    <p className="text-xl font-bold tabular-nums" data-role="inverse-calculation">
                        {mode === 'recover' && 'x = '}{resultText} {inverse} {operandTerm} = {inputText}
                    </p>
                    <p className="text-lg">{adding
                        ? `Subtracting the same amount, ${operandText}, cancels the addition and returns the starting number.`
                        : `Multiplication by ${operandText} is undone by dividing by the same nonzero factor.`}</p>
                </section>
            )}
        </main>
    );
}
