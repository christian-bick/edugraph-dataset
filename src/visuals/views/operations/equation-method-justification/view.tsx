import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {CompleteSolutionArgument, EquationChain, validateReasoningEquation} from '../affine-equation-reasoning.tsx';
import {affineEquationLine, affineStepOperation} from '../single-variable-affine-rendering.tsx';
import {EquationMethodJustificationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'equation-method-justification';
export function EquationMethodJustificationCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateReasoningEquation(id, data);
    return <main className="w-[690px] max-w-[96vw] space-y-3 rounded-xl border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Justify the solution method</h1>
        {payload.isSolutionView ? <section className="space-y-3 rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-emerald-950">
            <p>Assume <i>x</i> satisfies the original equation. Its two sides therefore have the same value at <i>x</i>.</p>
            <EquationChain data={data} reasons/>
            <CompleteSolutionArgument data={data}/>
        </section> : <>
            <p className="rounded-lg bg-slate-100 p-3 font-mono text-xl">{affineEquationLine(data.equation)}</p>
            <p className="font-semibold">Proposed method</p>
            <ol className="list-decimal space-y-1 pl-7">{data.reductions.map((step, i) => <li key={i}>{affineStepOperation(step)}.</li>)}</ol>
            <p>Assume <i>x</i> solves the original equation. Write a direct argument in words showing why each proposed operation is valid
                and what any solution must satisfy. Show that your conclusion gives exactly the solutions of the original equation.</p>
        </>}
    </main>;
}
export const EquationMethodJustification = withConfig(EquationMethodJustificationViewSchema, EquationMethodJustificationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<EquationMethodJustification payload={payload}/>);
};
