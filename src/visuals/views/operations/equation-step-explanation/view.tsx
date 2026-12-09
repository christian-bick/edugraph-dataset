import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {EquationChain, validateReasoningEquation} from '../affine-equation-reasoning.tsx';
import {EquationStepExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'equation-step-explanation';
export function EquationStepExplanationCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateReasoningEquation(id, data);
    return <main className="w-[660px] max-w-[96vw] space-y-3 rounded-xl border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Why does each equation follow?</h1>
        <p>Assume <i>x</i> solves the first equation. For each transition, name the operation and explain why it preserves equality.
            State any condition needed for the operation.</p>
        <section className={payload.isSolutionView ? 'rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-emerald-950'
            : 'rounded-lg bg-slate-100 p-4'}><EquationChain data={data} reasons={payload.isSolutionView}/></section>
    </main>;
}
export const EquationStepExplanation = withConfig(EquationStepExplanationViewSchema, EquationStepExplanationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<EquationStepExplanation payload={payload}/>);
};
