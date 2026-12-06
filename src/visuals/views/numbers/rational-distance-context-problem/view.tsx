import {createRoot} from 'react-dom/client';
import {isRationalLineRelationProblem} from '../../../../types/problem-guards/rational-line-relations.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {distanceDifferenceText, RationalDistanceDiagram} from '../rational-distance-diagram.tsx';
import {formatSignedRational as numeral} from '../signed-meaning-helpers.ts';
import {RationalDistanceContextProblemViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-distance-context-problem';

export function RationalDistanceContextProblemCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'axis', 'start', 'end', 'relation', 'forwardDifference', 'reverseDifference', 'distance', 'context']);
    if (!isRationalLineRelationProblem(data) || data.relation !== 'distance') {
        throw new ViewValidationError(VIEW_ID, 'Expected two distinct signed readings on the same measurement scale.');
    }

    const {start, end, distance, context, forwardDifference} = data;
    const temperature = context.kind === 'temperature';
    const unit = temperature ? '°C' : 'm';
    const quantity = temperature ? 'temperature' : 'elevation';
    const readingA = numeral(start.value);
    const readingB = numeral(end.value);
    const length = numeral(distance);
    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">{temperature ? 'Compare two temperatures' : 'Compare two elevations'}</h1>
        <p className="mt-4">{temperature
            ? `At the same time, weather station A measures ${readingA} °C and weather station B measures ${readingB} °C.`
            : `Trail marker A is at an elevation of ${readingA} m and trail marker B is at an elevation of ${readingB} m, measured from sea level.`}</p>
        <p className="mt-3">Mark readings A and B on the number line. Subtract the two readings, then find how far the signed difference is from 0.
            Give the {quantity} difference with units.</p>
        <RationalDistanceDiagram data={data} showPoints={payload.isSolutionView} unit={unit} />
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4"
            data-role="rational-distance-context-solution">
            <p>Subtract reading A from reading B. {distanceDifferenceText(end.value, start.value)} = {numeral(forwardDifference, true)}.</p>
            <p>Take the distance of the signed difference from 0. |{numeral(forwardDifference)}| = {length}.</p>
            <p className="font-semibold">The {quantity} difference is {length} {unit}.</p>
        </section>}
    </main>;
}

export const RationalDistanceContextProblem = withConfig(RationalDistanceContextProblemViewSchema, RationalDistanceContextProblemCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<RationalDistanceContextProblem payload={payload} />);
        }
    };
}
