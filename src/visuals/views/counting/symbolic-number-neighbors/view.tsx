import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDenseArray, isRecord, isSafeInteger} from '../../../../types/problem-guards/values.ts';
import type {CountingNeighborRelation, CountingOneOffsetProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {type SymbolicNumberNeighborsViewConfig, SymbolicNumberNeighborsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'symbolic-number-neighbors';
const MAXIMUM = 1_000_000;
const numberFormatter = new Intl.NumberFormat('en-US');

function exactPair(pair: unknown, start: number, neighbor: number): pair is CountingNeighborRelation {
    return isRecord(pair) && Object.is(pair.start, start) && Object.is(pair.neighbor, neighbor);
}

function validateNeighbors(data: CountingOneOffsetProblem): readonly [CountingNeighborRelation, CountingNeighborRelation] {
    const {numObjects, incDecAnswer, incDecType, stepSize, endpointNeighbors} = data;
    const successor = incDecType === 'inc';
    const [lowerStart, lowerNeighbor] = successor ? [0, 1] : [1, 0];
    const [upperStart, upperNeighbor] = successor ? [MAXIMUM - 1, MAXIMUM] : [MAXIMUM, MAXIMUM - 1];
    if ((incDecType !== 'inc' && incDecType !== 'dec') || stepSize !== 1
        || !isSafeInteger(numObjects) || numObjects <= lowerStart || numObjects >= upperStart
        || !isSafeInteger(incDecAnswer) || incDecAnswer !== numObjects + (successor ? 1 : -1)
        || !isDenseArray(endpointNeighbors) || endpointNeighbors.length !== 2
        || !exactPair(endpointNeighbors[0], lowerStart, lowerNeighbor) || !exactPair(endpointNeighbors[1], upperStart, upperNeighbor)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one-step whole-number neighbors with valid lower and upper endpoint pairs.');
    }
    return endpointNeighbors;
}

export function SymbolicNumberNeighborsCore({payload}: {
    config: SymbolicNumberNeighborsViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['numObjects', 'incDecAnswer', 'incDecType', 'stepSize', 'endpointNeighbors']);
    const endpoints = validateNeighbors(data);
    const successor = data.incDecType === 'inc';
    const direction = successor ? 'after' : 'before';
    const pairs = [{start: data.numObjects, neighbor: data.incDecAnswer}, ...endpoints];
    const answerStyle = isSolutionView ? 'border-emerald-500 bg-emerald-50 text-emerald-950' : 'border-dashed border-slate-400 bg-white';

    return (
        <div className="w-[550px] rounded-2xl bg-white p-6 font-sans text-slate-900">
            <p className="pb-2 text-center text-sm font-semibold text-slate-600">Whole numbers from 0 to 1,000,000</p>
            {!isSolutionView && (
                <p className="mb-4 text-center text-lg font-semibold">{`Write the number immediately ${direction} each starting number.`}</p>
            )}
            <table className="w-full table-fixed border-separate border-spacing-x-3 border-spacing-y-2 text-center">
                <thead>
                    <tr>
                        <th scope="col" className="text-sm font-semibold">{successor ? 'Starting number' : 'Immediately before'}</th>
                        <th scope="col" className="text-sm font-semibold">{successor ? 'Immediately after' : 'Starting number'}</th>
                    </tr>
                </thead>
                <tbody>
                    {pairs.map(({start, neighbor}) => {
                        const given = <td data-neighbor-role="start" className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-2xl font-bold">
                            {numberFormatter.format(start)}
                        </td>;
                        const answer = <td data-neighbor-role="answer" aria-label={isSolutionView ? undefined : 'Missing neighbor'}
                            className={`rounded-lg border-2 p-3 font-mono text-2xl font-bold ${answerStyle}`}>
                            {isSolutionView ? numberFormatter.format(neighbor) : ''}
                        </td>;
                        return <tr key={start}>{successor ? <>{given}{answer}</> : <>{answer}{given}</>}</tr>;
                    })}
                </tbody>
            </table>
        </div>
    );
}

export const SymbolicNumberNeighbors = withConfig(SymbolicNumberNeighborsViewSchema, SymbolicNumberNeighborsCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<SymbolicNumberNeighbors payload={payload} />);
        }
    };
}
