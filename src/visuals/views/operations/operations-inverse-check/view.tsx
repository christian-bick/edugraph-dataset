import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isArithmeticInverseCheckProblem} from '../../../../types/problem-guards/arithmetic-inverse-check.ts';
import type {ArithmeticOperation} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {formatNumericalExpression} from '../operations-numerical-expression-helpers.ts';
import {type OperationsInverseCheckViewConfig, OperationsInverseCheckViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-inverse-check';

function formatEquation(operation: ArithmeticOperation, [left, right]: readonly [number, number], result: number): string {
    const expression = formatNumericalExpression({
        kind: 'operation', operation, left: {kind: 'number', value: left}, right: {kind: 'number', value: right}
    }, 0);
    return `${expression} = ${result}`;
}

export function OperationsInverseCheckCore({payload}: {
    config: OperationsInverseCheckViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'operation', 'operands', 'candidate', 'inverse']);
    if (!isArithmeticInverseCheckProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a proposed answer and its exact inverse calculation.');
    }

    const {operation, operands, candidate, inverse} = data;
    const [startingNumber] = operands;
    const correct = inverse.result === startingNumber;

    return (
        <main className="w-[600px] max-w-full space-y-4 rounded-2xl bg-white p-6 font-sans text-slate-900">
            <section className="rounded-xl bg-slate-100 p-4 text-center">
                <h2 className="text-sm font-semibold text-slate-700">Proposed answer</h2>
                <p className="mt-1 font-mono text-3xl font-bold" data-role="proposed-answer">
                    {formatEquation(operation, operands, candidate)}
                </p>
            </section>
            {isSolutionView ? (
                <section className="space-y-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950">
                    <h2 className="font-bold">Inverse check</h2>
                    <p className="font-mono text-2xl font-bold" data-role="inverse-calculation">
                        {formatEquation(inverse.operation, inverse.operands, inverse.result)}
                    </p>
                    <p data-role="correctness-decision">
                        {correct
                            ? `The inverse gives back the starting number, ${startingNumber}. The proposed answer is correct.`
                            : `${inverse.result} differs from the starting number, ${startingNumber}. The proposed answer is incorrect.`}
                    </p>
                </section>
            ) : (
                <p className="text-lg font-semibold leading-relaxed">
                    Use the inverse operation to check this answer. Write the inverse calculation and decide whether the proposed answer is correct.
                </p>
            )}
        </main>
    );
}

export const OperationsInverseCheck = withConfig(OperationsInverseCheckViewSchema, OperationsInverseCheckCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<OperationsInverseCheck payload={payload} />);
    };
}
