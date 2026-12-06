import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCompoundChanceProblem} from '../../../../types/problem-guards/compound-chance.ts';
import type {CompoundTrialEnumerationProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {type TrialRepresentation, CompoundTrialSampleSpace} from '../compound-coin-representation.tsx';
import {CompoundSampleSpaceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'compound-sample-space';
const presentations = [
    {kind: 'list', heading: 'Organized list'},
    {kind: 'table', heading: 'Outcome table'},
    {kind: 'tree', heading: 'Tree diagram'}
] as const satisfies readonly {kind: TrialRepresentation; heading: string}[];
const experiments = {
    coin: {action: 'Toss a coin', rounds: 'tosses', names: ['heads', 'tails'], symbols: ['H', 'T']},
    'color-spinner': {action: 'Spin a wheel with red and blue sections', rounds: 'spins', names: ['red', 'blue'], symbols: ['R', 'B']},
    'number-spinner': {action: 'Spin a wheel with sections numbered 1 and 2', rounds: 'spins', names: ['1', '2'], symbols: ['1', '2']}
} as const satisfies Record<CompoundTrialEnumerationProblem['experiment'], {
    action: string; rounds: string; names: readonly [string, string]; symbols: readonly [string, string];
}>;

export function CompoundSampleSpaceCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'experiment', 'protocol', 'records']);
    if (!isCompoundChanceProblem(data, 'enumerate')) {
        throw new ViewValidationError(VIEW_ID, 'Expected a finite two-outcome protocol and its exact terminal records.');
    }

    const presentation = presentations[payload.seed % presentations.length]!;
    const experiment = experiments[data.experiment];
    const protocol = data.protocol;
    const roundLimit = protocol.kind === 'fixed' ? protocol.rounds : protocol.maximumRounds;
    const instruction = protocol.kind === 'fixed'
        ? `${experiment.action} exactly ${roundLimit} times in one trial.`
        : `${experiment.action}. Stop as soon as the result is ${experiment.names[protocol.stopOn]} or after ${roundLimit} ${experiment.rounds}, whichever happens first.`;
    const completeness = protocol.kind === 'fixed'
        ? `At each of the ${roundLimit} steps, either result can follow. Each path gives a different record, so there are ${data.records.length} complete records.`
        : `End a record when ${experiment.symbols[protocol.stopOn]} first occurs or when it reaches ${roundLimit} results. The only paths that continue have yet to show ${experiment.symbols[protocol.stopOn]}.`;
    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Represent the sample space</h1>
        <p className="mt-4">{instruction} Record the results in order. {data.experiment !== 'number-spinner'
            && `Use ${experiment.symbols[0]} for ${experiment.names[0]} and ${experiment.symbols[1]} for ${experiment.names[1]}.`}</p>
        <p className="mt-2">Complete the {presentation.heading.toLowerCase()} to show each possible complete trial record exactly once.</p>
        <section className="mt-4 rounded-lg border border-slate-300 bg-white p-3">
            <h2 className="mb-2 text-lg font-semibold">{presentation.heading}</h2>
            <CompoundTrialSampleSpace records={data.records} representation={presentation.kind} showRecords={payload.isSolutionView}
                roundLimit={roundLimit} symbols={experiment.symbols} />
        </section>
        {payload.isSolutionView && <p className="mt-4 rounded-lg border border-emerald-500 bg-white p-4" data-role="compound-sample-completeness">
            {completeness}
        </p>}
    </main>;
}

export const CompoundSampleSpace = withConfig(CompoundSampleSpaceViewSchema, CompoundSampleSpaceCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<CompoundSampleSpace payload={payload} />);
        }
    };
}
