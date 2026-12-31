import type {ChanceFrequencyEstimateProblem} from '../../../types/problems.ts';

export function ChanceObservationTable({data}: {data: ChanceFrequencyEstimateProblem}) {
    const recorded = data.profile === 'estimate-observed' ? 'Recorded rolls' : 'Simulated rolls';
    const final = data.log.batches.at(-1)!;
    return (
        <table className="w-full table-fixed border-separate border-spacing-1 text-center">
            <caption className="pb-2 text-base font-semibold">{recorded} ({final.end} total)</caption>
            <thead className="bg-slate-100">
                <tr>
                    <th scope="col" className="w-28 rounded px-2 py-2 text-left text-sm">Face</th>
                    {data.experiment.outcomes.map(face => <th scope="col" className="rounded py-2" key={face}>{face}</th>)}
                </tr>
            </thead>
            <tbody>
                <tr>
                    <th scope="row" className="px-2 py-2 text-left text-sm">Roll count</th>
                    {data.log.counts.map((count, index) => (
                        <td className="rounded border border-indigo-200 bg-indigo-50 font-mono font-semibold" key={data.experiment.outcomes[index]}>{count}</td>
                    ))}
                </tr>
            </tbody>
        </table>
    );
}
