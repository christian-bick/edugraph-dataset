import {createRoot} from 'react-dom/client';
import {isRationalLineRelationProblem} from '../../../../types/problem-guards/rational-line-relations.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {distanceDifferenceText, RationalDistanceDiagram} from '../rational-distance-diagram.tsx';
import {formatSignedRational as numeral} from '../signed-meaning-helpers.ts';
import {RationalDistanceRuleExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-distance-rule-explanation';

export function RationalDistanceRuleExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'axis', 'start', 'end', 'relation', 'forwardDifference', 'reverseDifference', 'distance']);
    if (!isRationalLineRelationProblem(data) || data.relation !== 'distance') {
        throw new ViewValidationError(VIEW_ID, 'Expected two distinct number-line positions and both exact signed differences.');
    }

    const {start, end, forwardDifference, reverseDifference, distance} = data;
    const forward = distanceDifferenceText(end.value, start.value);
    const reverse = distanceDifferenceText(start.value, end.value);
    const length = numeral(distance);
    const lengthWithUnit = `${length} ${length === '1' ? 'unit' : 'units'}`;
    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Why does absolute difference give distance?</h1>
        <RationalDistanceDiagram data={data} showPoints />
        <p className="mt-4">Find both signed differences between A and B, {reverse} and {forward}.</p>
        <p className="mt-2">Explain why both differences are equally far from 0 and how that distance gives the length of the segment from A to B.</p>
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4"
            data-role="rational-distance-rule-solution">
            <div className="flex flex-wrap gap-x-6 gap-y-1">
                <p>{reverse} = {numeral(reverseDifference, true)}</p>
                <p>{forward} = {numeral(forwardDifference, true)}</p>
            </div>
            <p>These differences measure the same move in opposite directions. Reversing the move changes its sign but leaves its length the same.</p>
            <p>|{numeral(reverseDifference)}| = |{numeral(forwardDifference)}| = {length}. Both differences are {lengthWithUnit} from 0.</p>
            <p className="font-semibold">The segment has length {lengthWithUnit}, the absolute value of either signed difference.</p>
        </section>}
    </main>;
}

export const RationalDistanceRuleExplanation = withConfig(RationalDistanceRuleExplanationViewSchema, RationalDistanceRuleExplanationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<RationalDistanceRuleExplanation payload={payload} />);
        }
    };
}
