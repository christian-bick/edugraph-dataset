import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCompoundChanceProblem} from '../../../../types/problem-guards/compound-chance.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {type CoinRepresentation, CoinSampleSpace} from '../compound-coin-representation.tsx';
import {CompoundSampleSpaceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'compound-sample-space';
const presentations = [
    {kind: 'list', heading: 'Organized list'},
    {kind: 'table', heading: 'Outcome table'},
    {kind: 'tree', heading: 'Tree diagram'}
] as const satisfies readonly {kind: CoinRepresentation; heading: string}[];

export function CompoundSampleSpaceCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'protocol', 'records']);
    if (!isCompoundChanceProblem(data) || data.profile !== 'enumerate') {
        throw new ViewValidationError(VIEW_ID, 'Expected a finite coin-toss protocol and its exact terminal records.');
    }

    const presentation = presentations[payload.seed % presentations.length]!;
    const stopping = data.protocol === 'heads-or-two';
    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Represent the sample space</h1>
        <p className="mt-4">{stopping
            ? 'Toss a coin. Stop as soon as heads appears or after two tosses, whichever happens first.'
            : 'Toss a coin twice. Both tosses belong to the same trial.'} Record the toss results in order, using H for heads and T for tails.</p>
        <p className="mt-2">Complete the {presentation.heading.toLowerCase()} to show each possible complete trial record exactly once.</p>
        <section className="mt-4 rounded-lg border border-slate-300 bg-white p-3">
            <h2 className="mb-2 text-lg font-semibold">{presentation.heading}</h2>
            <CoinSampleSpace records={data.records} representation={presentation.kind} showRecords={payload.isSolutionView} />
        </section>
        {payload.isSolutionView && <p className="mt-4 rounded-lg border border-emerald-500 bg-white p-4" data-role="compound-sample-completeness">
            {stopping ? 'A first H ends the trial. A first T requires a second toss, which can be H or T. These paths cover every possible trial.'
                : 'The first toss can be H or T. After either one, the second toss can be H or T. Each path gives a different record, so all four are included.'}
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
