import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChanceProcessProblem} from '../../../../types/problem-guards/chance-process.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ChanceObservationTable} from '../chance-observation-table.tsx';
import {type ObservedChanceEstimateViewConfig, ObservedChanceEstimateViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'observed-chance-estimate';

export function ObservedChanceEstimateCore({payload}: {
    config: ObservedChanceEstimateViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'experiment', 'log']);
    if (!isChanceProcessProblem(data) || (data.profile !== 'estimate-observed' && data.profile !== 'estimate-simulated')) {
        throw new ViewValidationError(VIEW_ID, 'Expected a checked number-cube record and an event.');
    }
    const event = data.profile === 'estimate-observed' ? data.event : data.assignment;
    const {end, hits} = data.log.batches.at(-1)!;

    return (
        <main className="w-[720px] space-y-4 rounded-2xl bg-white p-6 font-sans text-slate-900">
            <ChanceObservationTable data={data} />
            <p className="text-center text-base">Event <strong>{event.label}</strong></p>
            {isSolutionView ? (
                <p className="rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-base leading-relaxed text-emerald-950">
                    {`The event occurred ${hits} times in ${end} rolls. Use that frequency to predict about ${hits} occurrences in another ${end} rolls.`}
                </p>
            ) : (
                <p className="text-center text-lg font-semibold">
                    {`About how many times might the event occur in the next ${end} rolls? Use the recorded counts to explain your estimate.`}
                </p>
            )}
        </main>
    );
}

export const ObservedChanceEstimate = withConfig(ObservedChanceEstimateViewSchema, ObservedChanceEstimateCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ObservedChanceEstimate payload={payload} />);
    };
}
