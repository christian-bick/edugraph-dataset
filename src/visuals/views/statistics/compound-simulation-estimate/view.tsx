import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCompoundChanceProblem} from '../../../../types/problem-guards/compound-chance.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SimulationCard, SimulationEvent, SimulationProtocol, SimulationTrialWork} from '../compound-simulation-view.tsx';
import {CompoundSimulationEstimateViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'compound-simulation-estimate';

export function CompoundSimulationEstimateCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'procedure', 'tape', 'trials', 'frequency']);
    if (!isCompoundChanceProblem(data) || data.profile !== 'estimate') {
        throw new ViewValidationError(VIEW_ID, 'Expected a digit tape and the exact simulation trials it completes.');
    }
    return <SimulationCard title="Estimate probability from a simulation">
        <SimulationEvent procedure={data.procedure} />
        <SimulationProtocol procedure={data.procedure} />
        <section className="space-y-2 rounded-xl border border-slate-300 bg-white p-3">
            <h2 className="font-semibold">Random-digit tape</h2>
            <div className="flex flex-wrap gap-1" data-role="simulation-digit-tape">
                {data.tape.map((digit, index) => <span key={index} className="inline-flex w-6 justify-center rounded bg-slate-100 font-mono">{digit}</span>)}
            </div>
        </section>
        {payload.isSolutionView ? <SimulationTrialWork data={data} />
            : <p>Mark where each completed trial ends. Record its outcome and whether it is a hit. Exclude any unfinished trial and use the completed trials to estimate the event’s probability.</p>}
    </SimulationCard>;
}

export const CompoundSimulationEstimate = withConfig(CompoundSimulationEstimateViewSchema, CompoundSimulationEstimateCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<CompoundSimulationEstimate payload={payload} />);
    };
}
