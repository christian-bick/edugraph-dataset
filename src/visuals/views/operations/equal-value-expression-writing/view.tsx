import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {EqualValueExercise, equalValueExpressionText, validateEqualValueExpressions} from '../equal-value-expression-view.tsx';
import {type EqualValueExpressionWritingViewConfig, EqualValueExpressionWritingViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'equal-value-expression-writing';

export function EqualValueExpressionWritingCore({payload}: {
    config: EqualValueExpressionWritingViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    const {terms: [left, right]} = validateEqualValueExpressions(VIEW_ID, data);

    return (
        <EqualValueExercise>
            <h1 className="text-center text-xl font-bold">
                {isSolutionView
                    ? `Two expressions with value ${left.value}`
                    : `Write an equation with two different expressions that both equal ${left.value}.`}
            </h1>
            {isSolutionView ? (
                <p className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-center font-mono text-3xl font-bold text-emerald-950"
                    data-role="written-equation">{`${equalValueExpressionText(left)} = ${equalValueExpressionText(right)}`}</p>
            ) : (
                <>
                    <p className="text-center">Use at least one operation on each side.</p>
                    <div className="flex items-center justify-center gap-3 rounded-xl bg-slate-100 p-4 font-mono text-3xl font-bold" data-role="equation-template">
                        <span className="h-12 w-36 rounded-lg border border-slate-400 bg-white" aria-label="Left expression blank" />
                        <span>=</span>
                        <span className="h-12 w-36 rounded-lg border border-slate-400 bg-white" aria-label="Right expression blank" />
                    </div>
                </>
            )}
        </EqualValueExercise>
    );
}

export const EqualValueExpressionWriting = withConfig(EqualValueExpressionWritingViewSchema, EqualValueExpressionWritingCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<EqualValueExpressionWriting payload={payload} />);
    };
}
