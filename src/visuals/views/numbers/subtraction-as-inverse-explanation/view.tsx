import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRationalLineRelationProblem} from '../../../../types/problem-guards/rational-line-relations.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {RationalLineDiagram} from '../rational-line-diagram.tsx';
import {formatSignedRational as numeral} from '../signed-meaning-helpers.ts';
import {SubtractionAsInverseExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'subtraction-as-inverse-explanation';

export function SubtractionAsInverseExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'axis', 'start', 'end', 'relation', 'subtrahend', 'inverse']);
    if (!isRationalLineRelationProblem(data) || data.relation !== 'subtract-as-inverse') {
        throw new ViewValidationError(VIEW_ID, 'Expected subtraction and the exact opposite displacement to its endpoint.');
    }

    const start = numeral(data.start.value);
    const subtrahend = numeral(data.subtrahend, true);
    const inverse = numeral(data.inverse, true);
    const subtraction = `${start} − (${subtrahend})`;
    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Rewrite subtraction as addition</h1>
        <p className="mt-4 font-mono text-xl font-semibold" data-role="subtraction-expression">{subtraction}</p>
        <p className="mt-2">Which number adds to {subtrahend} to make 0? Use it to rewrite the difference as a sum. Explain on the number line why both operations end at the same point.</p>
        <RationalLineDiagram axis={data.axis} start={data.start} end={payload.isSolutionView ? data.end : undefined}
            showReturn={payload.isSolutionView} />
        {payload.isSolutionView && <section data-role="subtraction-as-inverse-solution"
            className="mt-4 space-y-2 rounded-lg border border-emerald-500 bg-white p-4">
            <p className="font-semibold">{subtraction} = {start} + ({inverse}) = {numeral(data.end.value)}.</p>
            <p>The solid arrow adds {inverse}. The dashed arrow adds {subtrahend} and returns to the start.</p>
            <p>({inverse}) + ({subtrahend}) = 0. Adding the opposite undoes adding {subtrahend}, so it has the same effect as subtracting {subtrahend}.</p>
        </section>}
    </main>;
}

export const SubtractionAsInverseExplanation = withConfig(SubtractionAsInverseExplanationViewSchema, SubtractionAsInverseExplanationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<SubtractionAsInverseExplanation payload={payload} />);
        }
    };
}
