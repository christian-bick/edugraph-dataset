import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {buildMeasurementWordProblemPresentation} from '../../../helpers/measurement-word-problem.ts';
import {type MeasurementContextSolutionViewConfig, MeasurementContextSolutionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measurement-context-solution';

export function MeasurementContextSolutionCore({payload}: {
    config: MeasurementContextSolutionViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['measurementKind', 'numberKind', 'unitId', 'operation', 'operands', 'answer']);
    const presentation = buildMeasurementWordProblemPresentation(data);
    if (!presentation) throw new ViewValidationError(VIEW_ID, 'Expected a coherent same-unit measurement word problem.');

    return (
        <main className="w-[760px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xl leading-relaxed" data-role="measurement-story">
                {presentation.story}
            </p>
            <p className="mt-3 text-xl font-semibold" data-role="contextual-question">{presentation.question}</p>
            {isSolutionView ? (
                <section className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
                    <p className="text-2xl font-bold tabular-nums" data-role="worked-equation">{presentation.solutionEquation}</p>
                    <p className="mt-2 text-lg" data-role="measure-answer">{presentation.answerStatement}</p>
                </section>
            ) : <p className="mt-2 text-base">Show your calculation and include the unit in your answer.</p>}
        </main>
    );
}

export const MeasurementContextSolution = withConfig(MeasurementContextSolutionViewSchema, MeasurementContextSolutionCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<MeasurementContextSolution payload={payload} />);
    };
}
