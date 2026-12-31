import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCanonicalArithmeticErrorRepair} from '../../../../types/problem-guards/arithmetic-error-trace.ts';
import type {ArithmeticErrorRepairProblem, ArithmeticTraceLine} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {formatNumericalExpression} from '../operations-numerical-expression-helpers.ts';
import {type OperationsErrorRepairViewConfig, OperationsErrorRepairViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-error-repair';

function errorCause({validRewrite, flawedRewrite, correctedRewrite, defect}: ArithmeticErrorRepairProblem): string {
    const [left, right] = validRewrite.operands;
    const [changedLeft, changedRight] = flawedRewrite.operands;
    const [, fixedRight] = correctedRewrite.operands;
    switch (defect) {
        case 'uncompensated-addend-increase':
            return `Increasing ${left} to ${changedLeft} while keeping ${right} increases the sum. Lowering the other addend to ${fixedRight} offsets that increase.`;
        case 'unmatched-minuend-increase':
            return `Increasing ${left} to ${changedLeft} while still subtracting ${right} increases the difference. Increasing the number subtracted to ${fixedRight} preserves it.`;
        case 'incorrect-halving-of-factor':
            return `Doubling ${left} to ${changedLeft} requires halving the other factor to keep the product. Half of ${right} is ${fixedRight}. Using ${changedRight} changes the product.`;
        case 'incorrect-halving-of-divisor':
            return `Halving the dividend from ${left} to ${changedLeft} requires halving the divisor to keep the quotient. Half of ${right} is ${fixedRight}. Using ${changedRight} changes the quotient.`;
    }
}

const checkReasons: Record<ArithmeticErrorRepairProblem['operation'], string> = {
    addition: 'Transfer the same amount from one original addend to the other to preserve the sum.',
    subtraction: 'Increase both original operands by the same amount to preserve their difference.',
    multiplication: 'Swap the original factors to check the product in the other order.',
    division: 'Scale both original operands by the same factor to preserve the quotient.'
};

export function OperationsErrorRepairCore({payload}: {
    config: OperationsErrorRepairViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'operation', 'original', 'validRewrite', 'flawedRewrite', 'correctedRewrite', 'verification', 'defect']);
    if (!isCanonicalArithmeticErrorRepair(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one first loss of equivalence with an exact corrected calculation and a separate valid check.');
    }

    const expression = ({operands: [left, right]}: ArithmeticTraceLine) => formatNumericalExpression({
        kind: 'operation', operation: data.operation, left: {kind: 'number', value: left}, right: {kind: 'number', value: right}
    }, 0);
    const steps = [expression(data.validRewrite), expression(data.flawedRewrite), String(data.flawedRewrite.result)];

    return (
        <div className="w-[750px] max-w-full rounded-2xl bg-white p-6 font-sans text-slate-900">
            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4" aria-label="Original calculation and shown work">
                <h2 className="text-sm font-semibold text-slate-700">Original calculation</h2>
                <p className="mt-1 font-mono text-2xl font-bold" data-role="original-calculation">{expression(data.original)}</p>
                <h2 className="mt-3 text-sm font-semibold text-slate-700">Shown work</h2>
                <ol className="mt-1 space-y-1">
                    {steps.map((step, index) => {
                        const firstError = isSolutionView && index === 1;
                        return (
                            <li className={`grid grid-cols-[4.5rem_1fr_auto] items-center gap-2 rounded-md px-2 py-1 ${
                                firstError ? 'bg-rose-100 text-rose-950' : 'text-slate-900'
                            }`} key={index}>
                                <span className="text-sm font-semibold">{`Step ${index + 1}`}</span>
                                <span className="font-mono text-xl font-bold" data-role="trace-step">{`= ${step}`}</span>
                                {firstError && <span className="text-sm font-semibold" data-role="first-error">First error</span>}
                            </li>
                        );
                    })}
                </ol>
            </section>

            {isSolutionView ? (
                <section className="mt-3 space-y-3 rounded-xl border-2 border-emerald-500 bg-emerald-50 p-4 text-emerald-950" data-role="error-repair">
                    <p>{errorCause(data)}</p>
                    <div className="grid grid-cols-[4.5rem_auto] items-center gap-x-2 gap-y-1">
                        <span className="text-sm font-semibold">Step 2</span>
                        <span className="font-mono text-xl font-bold" data-role="corrected-step">{`= ${expression(data.correctedRewrite)}`}</span>
                        <span className="text-sm font-semibold">Step 3</span>
                        <span className="font-mono text-xl font-bold" data-role="corrected-step">{`= ${data.correctedRewrite.result}`}</span>
                    </div>
                    <div className="border-t border-emerald-300 pt-2">
                        <h2 className="text-sm font-semibold">Check the result</h2>
                        <p className="mt-1">{checkReasons[data.operation]}</p>
                        <p className="mt-1 font-mono text-xl font-bold" data-role="check-calculation">
                            {`${expression(data.original)} = ${expression(data.verification)} = ${data.verification.result}`}
                        </p>
                    </div>
                </section>
            ) : (
                <p className="mt-4 text-lg font-semibold leading-relaxed">
                    Which step first changes the value? Explain the error in words, correct the affected steps and check your answer with a different equivalent calculation.
                </p>
            )}
        </div>
    );
}

export const OperationsErrorRepair = withConfig(OperationsErrorRepairViewSchema, OperationsErrorRepairCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<OperationsErrorRepair payload={payload} />);
        }
    };
}
