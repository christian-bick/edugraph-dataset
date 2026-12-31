import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChanceProcessProblem} from '../../../../types/problem-guards/chance-process.ts';
import type {ChanceFrequencyEstimateProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ChanceObservationTable} from '../chance-observation-table.tsx';
import {type ObservedChanceComparisonViewConfig, ObservedChanceComparisonViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'observed-chance-comparison';

function RankedCounts({data}: {data: ChanceFrequencyEstimateProblem}) {
    const total = data.log.batches.at(-1)!.end;
    // The total is shared, so the recorded counts themselves give the display order.
    const records = data.experiment.outcomes.map((face, index) => ({face, count: data.log.counts[index]!}));
    records.sort((left, right) => left.count - right.count);
    const ranks: {count: number; faces: number[]}[] = [];
    for (const {face, count} of records) {
        const previous = ranks.at(-1);
        if (previous?.count === count) previous.faces.push(face);
        else ranks.push({count, faces: [face]});
    }

    return (
        <section className="space-y-2 rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-emerald-950">
            <p className="font-semibold">Least likely to most likely</p>
            <ol className="flex flex-wrap gap-2">
                {ranks.map(({count, faces}) => (
                    <li key={count} className="rounded border border-emerald-300 bg-white px-3 py-2 text-sm">
                        <div className="font-semibold">{faces.length > 1 ? 'Faces' : 'Face'} {faces.join(', ')}</div>
                        <div>{count} out of {total}{faces.length > 1 ? ' (tied)' : ''}</div>
                    </li>
                ))}
            </ol>
            <p className="text-sm">Every estimate uses the same {total} rolls. A larger count suggests a greater chance, and equal counts give equal estimates.</p>
        </section>
    );
}

export function ObservedChanceComparisonCore({payload}: {
    config: ObservedChanceComparisonViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'experiment', 'log']);
    if (!isChanceProcessProblem(data) || (data.profile !== 'estimate-observed' && data.profile !== 'estimate-simulated')) {
        throw new ViewValidationError(VIEW_ID, 'Expected one checked number-cube record.');
    }

    return (
        <main className="w-[720px] space-y-4 rounded-2xl bg-white p-6 font-sans text-slate-900">
            <ChanceObservationTable data={data} />
            {isSolutionView ? <RankedCounts data={data} /> : (
                <p className="text-center text-lg font-semibold">
                    Use how often the faces appeared to estimate their chances on the next roll. Order the faces from least likely to most likely and group any ties.
                </p>
            )}
        </main>
    );
}

export const ObservedChanceComparison = withConfig(ObservedChanceComparisonViewSchema, ObservedChanceComparisonCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ObservedChanceComparison payload={payload} />);
    };
}
