import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isTwoStepEquationProblem} from '../../../../types/problem-guards/algebra-two-step-equation.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {StatementDomain, StatementRelation} from '../algebra-statement-format.tsx';
import {EquationWorkLine, TwoStepEquationWork, TwoStepOriginalCheck} from '../two-step-equation-work.tsx';
import {AlgebraTwoStepEquationSolveViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'algebra-two-step-equation-solve';

export function AlgebraTwoStepEquationSolveCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'twoStep', 'statement', 'solutionWitness', 'variable', 'ambientDomain']);
    if (!isTwoStepEquationProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected a checked two-step equation and exact inverse work.');

    return <main className="w-[760px] max-w-[96vw] space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Solve the equation</h1>
        <section className="rounded-xl border border-slate-200 bg-white px-4 py-3" data-role="original-two-step-equation">
            <p>Admissible values: <StatementDomain domain={data.ambientDomain} />.</p>
            <EquationWorkLine><StatementRelation statement={data.twoStep.original} variable={data.variable} /></EquationWorkLine>
        </section>
        {payload.isSolutionView ? <section className="space-y-4 rounded-xl border border-emerald-300 bg-emerald-50 p-4">
            <TwoStepEquationWork data={data} />
            <TwoStepOriginalCheck data={data} />
        </section> : <p>Find <i>{data.variable.symbol}</i>. Show both steps and check your answer in the original equation.</p>}
    </main>;
}

export const AlgebraTwoStepEquationSolve = withConfig(AlgebraTwoStepEquationSolveViewSchema, AlgebraTwoStepEquationSolveCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AlgebraTwoStepEquationSolve payload={payload} />);
    };
}
