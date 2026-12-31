import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {IntegerFlexibleStrategyProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {isValidIntegerAddSubtractStrategyProblem} from '../operations-add-subtract-strategy-helpers.ts';
import {type OperationsAdditiveFactInversionViewConfig, OperationsAdditiveFactInversionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-additive-fact-inversion';

function wholeAndParts(data: IntegerFlexibleStrategyProblem) {
    const {leftOperand, rightOperand, answer, operation} = data;
    const relation = operation === 'addition'
        ? {firstAddend: leftOperand, secondAddend: rightOperand, sum: answer}
        : {firstAddend: rightOperand, secondAddend: answer, sum: leftOperand};
    if (data.strategy === 'subtraction-think-addition' && data.knownAdditionFact !== undefined) {
        const fact = data.knownAdditionFact;
        if (!fact || fact.firstAddend !== relation.firstAddend || fact.secondAddend !== relation.secondAddend || fact.sum !== relation.sum) {
            throw new ViewValidationError(VIEW_ID, 'The supplied addition fact must agree with the whole and parts.');
        }
        return fact;
    }
    return relation;
}

export function OperationsAdditiveFactInversionCore({payload}: {
    config: OperationsAdditiveFactInversionViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['task', 'strategy', 'operation', 'leftOperand', 'rightOperand', 'answer', 'adjustment', 'steps']);
    if (!isValidIntegerAddSubtractStrategyProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact arithmetic relation between a whole and two parts.');
    }

    const {firstAddend, secondAddend, sum} = wholeAndParts(data);
    return (
        <main className="w-[660px] max-w-full rounded-2xl bg-white p-6 font-sans text-slate-900">
            {!isSolutionView && (
                <p className="mb-4 text-center text-lg font-semibold">Use the given addition fact to complete the subtraction. Show how the same whole and parts make both equations true.</p>
            )}
            <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-bold text-slate-700">Given addition fact</p>
                    <p className="mt-2 font-mono text-2xl font-bold" data-role="given-addition-fact">{`${firstAddend} + ${secondAddend} = ${sum}`}</p>
                </div>
                <div className={`rounded-xl border p-4 ${isSolutionView ? 'border-emerald-500 bg-emerald-50 text-emerald-950' : 'border-slate-200 bg-slate-50'}`}>
                    <p className="text-sm font-bold">Related subtraction</p>
                    <p className="mt-2 font-mono text-2xl font-bold" data-role="difference-equation">
                        {`${sum} − ${firstAddend} = ${isSolutionView ? secondAddend : '□'}`}
                    </p>
                </div>
            </div>
            {isSolutionView && (
                <p className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 leading-relaxed text-emerald-950">
                    {`${firstAddend} and ${secondAddend} make the whole ${sum}. Removing ${firstAddend} from that whole leaves the other addend, ${secondAddend}. ` +
                        `Adding ${firstAddend} and ${secondAddend} gives ${sum} again, which checks the subtraction.`}
                </p>
            )}
        </main>
    );
}

export const OperationsAdditiveFactInversion = withConfig(OperationsAdditiveFactInversionViewSchema, OperationsAdditiveFactInversionCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<OperationsAdditiveFactInversion payload={payload} />);
        }
    };
}
