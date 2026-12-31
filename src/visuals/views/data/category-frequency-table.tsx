import type {AbstractProblem, RenderPayload} from '../../../types/ml-engine.ts';
import type {StatisticalGraphProblem} from '../../../types/problems.ts';
import {categoryLabel, validateStatisticalGraph} from './helpers.ts';
import {graphCategories, selectCategoryIndex} from './statistical-graph-presentation.ts';

export function CategoryFrequencyTable({payload, mode}: {
    payload: RenderPayload<AbstractProblem<StatisticalGraphProblem>>;
    mode: 'construct' | 'lookup';
}) {
    const {viewId, problem: {data}, seed, isSolutionView} = payload;
    validateStatisticalGraph(data, viewId);
    const categories = graphCategories(data, seed);
    const selected = categories[selectCategoryIndex(seed)];
    const constructing = mode === 'construct';

    return (
        <main className="w-[660px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="mb-4 text-xl font-semibold">
                {constructing
                    ? 'Make a frequency table for these totals. Add a heading for each column.'
                    : `What is the frequency for ${categoryLabel(selected.id).toLowerCase()}?`}
            </p>
            {constructing && (
                <ul className="mb-5 flex flex-wrap gap-3" aria-label="Category totals">
                    {categories.map(({id, count}) => (
                        <li key={id} className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-2 text-lg font-semibold">
                            {categoryLabel(id)} <span className="ml-2 tabular-nums">{count}</span>
                        </li>
                    ))}
                </ul>
            )}
            <table aria-label="Frequency table" className="w-full table-fixed border-collapse border border-slate-300 text-left text-lg">
                <thead className="bg-slate-100"><tr>
                    {['Category', 'Frequency'].map(heading => (
                        <th key={heading} scope="col" data-role="table-heading" className={`h-12 border border-slate-300 px-4 ${constructing && isSolutionView ? 'bg-emerald-100 text-emerald-950' : ''}`}>
                            {constructing && !isSolutionView ? null : heading}
                        </th>
                    ))}
                </tr></thead>
                <tbody>{categories.map(({id, count}) => {
                    const highlighted = isSolutionView && (constructing || selected.id === id);
                    return (
                        <tr key={id} data-role="frequency-row" className={highlighted ? 'bg-emerald-50 font-semibold text-emerald-950' : ''}>
                            <td data-role="category" className="h-12 border border-slate-300 px-4">{constructing && !isSolutionView ? null : categoryLabel(id)}</td>
                            <td data-role="frequency" className="border border-slate-300 px-4 tabular-nums">{constructing && !isSolutionView ? null : count}</td>
                        </tr>
                    );
                })}</tbody>
            </table>
            {!constructing && (
                <p data-role="frequency-answer" className={`mt-4 rounded-lg border px-4 py-3 text-lg ${isSolutionView ? 'border-emerald-200 bg-emerald-50 font-semibold text-emerald-950' : 'border-slate-200'}`}>
                    {isSolutionView ? `${categoryLabel(selected.id)} have a frequency of ${selected.count}.` : 'Frequency: __________'}
                </p>
            )}
        </main>
    );
}
