import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {getEqualValueSubstitution} from '../../../../types/problem-guards/equal-value-expression.ts';
import {withConfig} from '../../withConfig.tsx';
import {EqualValueExercise, equalValueExpressionText, validateEqualValueExpressions} from '../equal-value-expression-view.tsx';
import {type EqualValueTermReplacementViewConfig, EqualValueTermReplacementViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'equal-value-term-replacement';

export function EqualValueTermReplacementCore({payload}: {
    config: EqualValueTermReplacementViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    const problem = validateEqualValueExpressions(VIEW_ID, data);
    const {original, replacement, regrouped} = getEqualValueSubstitution(problem);
    const [markedTerm, replacementTerm] = problem.terms;
    const marked = equalValueExpressionText(original.left);
    const outside = equalValueExpressionText(original.right);

    return (
        <EqualValueExercise>
            <h1 className="text-center text-xl font-bold">Replace a term without changing the value</h1>
            <p className="flex flex-wrap items-center justify-center gap-2 rounded-xl bg-slate-100 p-4 font-mono text-2xl font-bold" data-role="original-calculation">
                <span className="rounded-md border border-sky-500 bg-sky-50 px-2 py-1 text-sky-950" data-role="marked-term">{marked}</span>
                <span>{`+ ${outside}`}</span>
                {!isSolutionView && (
                    <>
                        <span>=</span>
                        <span className="h-10 w-24 rounded-md border border-slate-400 bg-white" aria-label="Equal replacement expression blank" />
                        <span>{`+ ${outside}`}</span>
                    </>
                )}
            </p>
            {isSolutionView ? (
                <section className="space-y-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950">
                    <p className="font-mono text-lg font-bold" data-role="term-equality">
                        {`${equalValueExpressionText(markedTerm)} = ${equalValueExpressionText(replacementTerm)} = ${markedTerm.value}`}
                    </p>
                    <p>Both terms have the same value. The new term lets you group the smaller addends to make a multiple of ten.</p>
                    <ol className="space-y-1 font-mono text-lg font-bold" data-role="substitution-work">
                        <li>{`${equalValueExpressionText(original)} = ${equalValueExpressionText(replacement)}`}</li>
                        <li>{`= ${equalValueExpressionText(regrouped)}`}</li>
                        <li>{`= ${equalValueExpressionText(regrouped.left)} + ${regrouped.right.value}`}</li>
                        <li data-role="replacement-result">{`= ${problem.result}`}</li>
                    </ol>
                </section>
            ) : (
                <p className="text-lg font-semibold">Replace the marked term with an easier expression. Show why the two terms are equal, then finish the calculation.</p>
            )}
        </EqualValueExercise>
    );
}

export const EqualValueTermReplacement = withConfig(EqualValueTermReplacementViewSchema, EqualValueTermReplacementCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<EqualValueTermReplacement payload={payload} />);
    };
}
