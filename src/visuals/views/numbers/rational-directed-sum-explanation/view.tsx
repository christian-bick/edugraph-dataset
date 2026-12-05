import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRationalLineRelationProblem} from '../../../../types/problem-guards/rational-line-relations.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {RationalLineDiagram} from '../rational-line-diagram.tsx';
import {formatSignedRational as numeral} from '../signed-meaning-helpers.ts';
import {RationalDirectedSumExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-directed-sum-explanation';

export function RationalDirectedSumExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'axis', 'start', 'end', 'relation', 'displacement', 'magnitude']);
    if (!isRationalLineRelationProblem(data) || data.relation !== 'directed-sum') {
        throw new ViewValidationError(VIEW_ID, 'Expected a scaled rational line with a signed displacement and its exact endpoint.');
    }

    const signedAddend = numeral(data.displacement, true);
    const expression = `${numeral(data.start.value)} + (${signedAddend})`;
    const magnitude = numeral(data.magnitude);
    const moveLeft = data.displacement.numerator < 0;
    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Explain a sum on the number line</h1>
        <p className="mt-4 font-mono text-xl font-semibold" data-role="directed-sum-expression">{expression}</p>
        <p className="mt-2">How far is the addend from 0? Use that distance and the addend’s sign to explain which way to move from the marked number, how far to go, and where you land.</p>
        <RationalLineDiagram axis={data.axis} start={data.start} end={payload.isSolutionView ? data.end : undefined} />
        {payload.isSolutionView && <section data-role="directed-sum-solution"
            className="mt-4 space-y-2 rounded-lg border border-emerald-500 bg-white p-4">
            <p>The addend {signedAddend} is {moveLeft ? 'negative, so move left' : 'positive, so move right'}.</p>
            <p>Its distance from 0, or absolute value, is {magnitude}, so move {magnitude} {magnitude === '1' ? 'unit' : 'units'}.</p>
            <p className="font-semibold">{expression} = {numeral(data.end.value)}.</p>
        </section>}
    </main>;
}

export const RationalDirectedSumExplanation = withConfig(RationalDirectedSumExplanationViewSchema, RationalDirectedSumExplanationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<RationalDirectedSumExplanation payload={payload} />);
        }
    };
}
