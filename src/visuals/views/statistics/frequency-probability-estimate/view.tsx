import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChanceProcessProblem} from '../../../../types/problem-guards/chance-process.ts';
import type {ChanceFrequencyLog, ChanceProcessProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {probabilityText} from '../event-likelihood-view.tsx';
import {type FrequencyProbabilityEstimateViewConfig, FrequencyProbabilityEstimateViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'frequency-probability-estimate';
type Observed = Extract<ChanceProcessProblem, {profile: 'estimate-observed'}>;
type Simulated = Extract<ChanceProcessProblem, {profile: 'estimate-simulated'}>;

const center = [[12, 12]];
const corners = [[6, 6], [18, 18]];
const fourCorners = [...corners, [6, 18], [18, 6]];
const facePips = [center, corners, [...corners, ...center], fourCorners, [...fourCorners, ...center], [...fourCorners, [6, 12], [18, 12]]];

function DiceFace({face, hit}: {face: number; hit: boolean}) {
    const fill = hit ? '#ecfdf5' : '#ffffff';
    const stroke = hit ? '#047857' : '#94a3b8';
    return <svg viewBox="0 0 24 24" className="size-7 shrink-0" role="img" aria-label={hit ? `Face ${face}, hit` : `Face ${face}`}
        data-face={face} data-hit={hit || undefined}>
        <rect x="1" y="1" width="22" height="22" rx="4" fill={fill} stroke={stroke} />
        {facePips[face - 1].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="#334155" />)}
    </svg>;
}

function ObservedRolls({data, solved}: {data: Observed; solved: boolean}) {
    return <section className="space-y-2" aria-label="Observed rolls" data-role="observed-rolls">
        {data.log.batches.map(({end}, batchIndex) => {
            const start = batchIndex === 0 ? 0 : data.log.batches[batchIndex - 1].end;
            return <div key={end} className="flex flex-wrap items-center gap-1">
                <span className="w-28 shrink-0 text-base font-semibold">Rolls {start + 1}–{end}</span>
                {data.log.outcomeIndices.slice(start, end).map((outcome, offset) =>
                    <DiceFace key={start + offset} face={data.experiment.outcomes[outcome]} hit={solved && data.event.outcomeIndices.includes(outcome)} />)}
            </div>;
        })}
    </section>;
}

function SimulationRules({data}: {data: Simulated}) {
    const {outcomeIndexByDigit} = data.simulation;
    const skipped = outcomeIndexByDigit.flatMap((outcome, digit) => outcome === null ? [digit] : []);
    return <div className="space-y-2" data-role="digit-rule">
        <p>Use each random digit to simulate a roll of a fair number cube. Read the digits in order.</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-slate-200 px-3 py-2 text-base">
            <span className="font-semibold">Digit → face</span>
            {outcomeIndexByDigit.flatMap((outcome, digit) => outcome === null ? [] : [
                <span key={digit} className="whitespace-nowrap">{digit} → {data.experiment.outcomes[outcome]}</span>
            ])}
            <span className="whitespace-nowrap">{skipped.join(', ')} → skip</span>
        </div>
    </div>;
}

function DigitTape({data, solved}: {data: Simulated; solved: boolean}) {
    const {digits, outcomeIndexByDigit} = data.simulation;
    return <section className="space-y-1" aria-label="Random digits in order" data-role="digit-tape">
        <h2 className="text-base font-semibold">Random digits</h2>
        <div className="flex flex-wrap gap-1">
            {digits.map((digit, index) => {
                const outcome = outcomeIndexByDigit[digit];
                const hit = outcome !== null && data.assignment.outcomeIndices.includes(outcome);
                return <div key={index} data-digit={digit} data-hit={solved && hit || undefined}
                    className={`w-[30px] rounded border text-center ${solved && hit ? 'border-emerald-500 bg-emerald-50' : 'border-slate-300 bg-white'}`}>
                    <div className="leading-6 font-mono">{digit}</div>
                    {solved && <div className="border-t border-slate-200 text-xs leading-5" data-role="decoded-digit"
                        aria-label={outcome === null ? 'Skipped digit' : `Face ${data.experiment.outcomes[outcome]}${hit ? ', hit' : ''}`}>
                        {outcome === null ? 'skip' : data.experiment.outcomes[outcome]}
                    </div>}
                </div>;
            })}
        </div>
    </section>;
}

function CumulativeFrequencies({log}: {log: ChanceFrequencyLog}) {
    const final = log.batches[log.batches.length - 1];
    return <section className="space-y-2" data-role="frequency-estimates">
        <table className="w-full border-collapse text-base">
            <thead className="bg-slate-200 text-left">
                <tr><th scope="col" className="px-3 py-1">Rolls so far</th><th scope="col" className="px-3 py-1">Event hits so far</th>
                    <th scope="col" className="px-3 py-1">Hits ÷ rolls</th></tr>
            </thead>
            <tbody>{log.batches.map(({end, hits, estimate}) => <tr key={end} className="border-b border-slate-200 bg-white">
                <td className="px-3 py-1">{end}</td><td className="px-3 py-1">{hits}</td>
                <td className="px-3 py-1 font-mono">{hits} ÷ {end} = {probabilityText(estimate)}</td>
            </tr>)}</tbody>
        </table>
        <p className="font-semibold text-emerald-900" data-role="final-frequency-estimate">
            Estimated probability from all the rolls is {probabilityText(final.estimate)}.
        </p>
    </section>;
}

export function FrequencyProbabilityEstimateCore({config, payload}: {
    config: FrequencyProbabilityEstimateViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'experiment', 'log']);
    if (!isChanceProcessProblem(data) || (data.profile !== 'estimate-observed' && data.profile !== 'estimate-simulated')) {
        throw new ViewValidationError(VIEW_ID, 'Expected observed or simulated trials with checked cumulative frequencies.');
    }
    const simulated = data.profile === 'estimate-simulated';
    if (config.evidence !== (simulated ? 'simulated' : 'observed')) {
        throw new ViewValidationError(VIEW_ID, 'The estimate evidence must match the configured trial source.');
    }
    const solved = payload.isSolutionView;
    const event = data.profile === 'estimate-observed' ? data.event : data.assignment;
    return <main className="w-[760px] max-w-[96vw] space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Estimate an event’s probability</h1>
        {data.profile === 'estimate-simulated' ? <SimulationRules data={data} />
            : <p>A student rolled a number cube repeatedly and recorded the faces in order.</p>}
        <p><strong>Event</strong> <span data-role="estimated-event">{event.label}</span></p>
        {data.profile === 'estimate-simulated' ? <DigitTape data={data} solved={solved} /> : <ObservedRolls data={data} solved={solved} />}
        {solved ? <>
            <p className="text-base">{simulated ? 'The bottom row gives each face or marks a skipped digit. Count one roll for each face. ' : ''}
                Green marks rolls where the event occurs.</p>
            <CumulativeFrequencies log={data.log} />
        </> : <>
            <p>{simulated ? 'Generate the rolls from the digits. ' : 'Read the faces in order. '}
                Find the event’s relative frequency after {data.log.batches.map(batch => batch.end).join(', then ')} rolls.</p>
            <p>What is your probability estimate from all the rolls?</p>
        </>}
    </main>;
}

export const FrequencyProbabilityEstimate = withConfig(FrequencyProbabilityEstimateViewSchema, FrequencyProbabilityEstimateCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<FrequencyProbabilityEstimate payload={payload} />);
    };
}
