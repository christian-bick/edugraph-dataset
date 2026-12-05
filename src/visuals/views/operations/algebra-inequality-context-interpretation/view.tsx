import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isTwoStepInequalityProblem} from '../../../../types/problem-guards/algebra-two-step-inequality.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {StatementRelation} from '../algebra-statement-format.tsx';
import {InequalityWorkLine, TwoStepInequalityMeaning, TwoStepInequalityStory, twoStepInequalityQuantity} from '../two-step-inequality-work.tsx';
import {AlgebraInequalityContextInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'algebra-inequality-context-interpretation';

export function AlgebraInequalityContextInterpretationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'twoStep', 'statement', 'ambientDomain', 'ambientSolution', 'bound']);
    if (!isTwoStepInequalityProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected a contextual inequality with a proven solved bound and complete domain.');
    const quantity = twoStepInequalityQuantity(data);

    return <main className="w-[780px] max-w-[96vw] space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Interpret the inequality’s solution</h1>
        <TwoStepInequalityStory data={data} />
        <p>Here <i>{data.variable.symbol}</i> is {quantity.meaning}, measured in {quantity.unit}.</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-white px-4 py-3" data-role="interpret-original-inequality">
                <h2 className="font-semibold">Original inequality</h2>
                <InequalityWorkLine><StatementRelation statement={data.twoStep.original} variable={data.variable} /></InequalityWorkLine>
            </section>
            <section className="rounded-xl border border-slate-200 bg-white px-4 py-3" data-role="interpret-solved-inequality">
                <h2 className="font-semibold">Solved inequality</h2>
                <InequalityWorkLine><StatementRelation statement={data.statement} variable={data.variable} /></InequalityWorkLine>
            </section>
        </div>
        {payload.isSolutionView ? <section className="rounded-xl border border-emerald-300 bg-emerald-50 p-4">
            <TwoStepInequalityMeaning data={data} />
        </section> : <p>Which admissible values meet the original condition? Explain your answer in {quantity.unit} and say whether the boundary itself qualifies.</p>}
    </main>;
}

export const AlgebraInequalityContextInterpretation = withConfig(AlgebraInequalityContextInterpretationViewSchema, AlgebraInequalityContextInterpretationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AlgebraInequalityContextInterpretation payload={payload} />);
    };
}
