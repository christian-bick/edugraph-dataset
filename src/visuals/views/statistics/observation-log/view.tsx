import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDenseArray} from '../../../../types/problem-guards/values.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {type ObservationLogViewConfig, ObservationLogViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'observation-log';
const rowNames = ['A', 'B', 'C', 'D', 'E', 'F'];
const isText = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;

export function ObservationLogCore({payload}: {
    config: ObservationLogViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'context', 'variable', 'observations']);
    if (data.kind !== 'observation-record' || !isText(data.context) || !isText(data.variable)
        || !isDenseArray(data.observations) || data.observations.length !== rowNames.length
        || !data.observations.every(isText) || new Set(data.observations).size === data.observations.length) {
        throw new ViewValidationError(VIEW_ID, 'Expected a full ordered sequence with repeated observations.');
    }

    return (
        <main className="w-[760px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="text-xl">{data.context}</p>
            <p className="mt-3 text-lg font-semibold">Copy each observation into its row. Keep the order and record repeated values each time.</p>
            <ol aria-label="Observations in order" className="mt-4 grid grid-cols-6 gap-2" data-role="sequence">
                {data.observations.map((observation, index) => (
                    <li key={rowNames[index]} className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-2 text-center">
                        <span className="block text-sm font-bold text-sky-800">{rowNames[index]}</span>
                        <span className="text-base font-semibold">{observation}</span>
                    </li>
                ))}
            </ol>
            <table className="mt-5 w-full table-fixed overflow-hidden rounded-lg border-separate border-spacing-0 text-left" aria-label="Observation log">
                <thead className="bg-slate-100"><tr>
                    <th scope="col" className="w-1/3 border border-slate-300 px-4 py-2">Observation</th>
                    <th scope="col" className="border-y border-r border-slate-300 px-4 py-2">{data.variable}</th>
                </tr></thead>
                <tbody>{rowNames.map((name, index) => (
                    <tr key={name} data-role="log-row">
                        <th scope="row" className="border-x border-b border-slate-300 px-4 py-1">{name}</th>
                        <td data-role="recorded-observation" className={`h-9 border-b border-r border-slate-300 px-4 ${isSolutionView ? 'bg-emerald-50 font-semibold text-emerald-950' : ''}`}>
                            {isSolutionView ? data.observations[index] : null}
                        </td>
                    </tr>
                ))}</tbody>
            </table>
        </main>
    );
}

const ObservationLog = withConfig(ObservationLogViewSchema, ObservationLogCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<ObservationLog payload={payload} />);
    };
}
