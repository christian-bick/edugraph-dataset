import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isTwoStepInequalityProblem} from '../../../../types/problem-guards/algebra-two-step-inequality.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {TwoStepInequalityMeaning, TwoStepInequalityStory, TwoStepInequalityWork, twoStepInequalityQuantity} from '../two-step-inequality-work.tsx';
import {AlgebraInequalityModelSolveViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'algebra-inequality-model-solve';

export function AlgebraInequalityModelSolveCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'twoStep', 'statement', 'ambientDomain', 'ambientSolution']);
    if (!isTwoStepInequalityProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected a contextual two-step inequality and its exact solution.');
    const quantity = twoStepInequalityQuantity(data);
    const symbol = data.variable.symbol;

    return <main className="w-[780px] max-w-[96vw] space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Model and solve the inequality</h1>
        <TwoStepInequalityStory data={data} />
        {payload.isSolutionView ? <section className="space-y-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4" data-role="two-step-inequality-model-answer">
            <p>Let <i>{symbol}</i> be {quantity.meaning}, measured in {quantity.unit}.</p>
            <TwoStepInequalityWork data={data} />
            <TwoStepInequalityMeaning data={data} />
        </section> : <p>Define <i>{symbol}</i> and its unit. Write a strict inequality for the situation, show both solving steps and explain which values are allowed.</p>}
    </main>;
}

export const AlgebraInequalityModelSolve = withConfig(AlgebraInequalityModelSolveViewSchema, AlgebraInequalityModelSolveCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AlgebraInequalityModelSolve payload={payload} />);
    };
}
