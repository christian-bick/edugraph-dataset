import type {StatisticalCategory, StatisticalCategoryId} from '../../../types/problems.ts';
import {categoryLabel, categoryStyles} from './helpers.ts';

export function FrequencyBars({categories, step, readCounts}: {
    categories: readonly StatisticalCategory[];
    step: number;
    readCounts?: ReadonlySet<StatisticalCategoryId>;
}) {
    const ticks = Array.from({length: 9}, (_, index) => (8 - index) * step);
    return (
        <figure aria-label="Bar chart of category frequencies" className="space-y-2">
            <figcaption className="text-base font-semibold">Number of items</figcaption>
            <div className="grid grid-cols-[2rem_1fr] gap-x-2 gap-y-1">
                <div className="relative h-64" aria-label="Frequency scale">
                    {ticks.map((tick, index) => (
                        <span key={tick} className="absolute right-0 -translate-y-1/2 text-sm tabular-nums" style={{top: `${index * 12.5}%`}}>{tick}</span>
                    ))}
                </div>
                <div className="relative flex h-64 items-end justify-around border-b-2 border-l-2 border-slate-600">
                    <div className="absolute inset-0 grid grid-rows-8" aria-hidden="true">
                        {ticks.slice(0, -1).map(tick => <div key={tick} className="border-t border-slate-200" />)}
                    </div>
                    {categories.map(({id, count}) => (
                        <div key={id} className="relative z-10 flex h-full w-1/4 items-end justify-center" data-role="bar" aria-label={categoryLabel(id)}>
                            <div className={`w-2/3 rounded-t border-2 ${readCounts?.has(id) ? 'border-emerald-700' : 'border-slate-600'} ${categoryStyles[id].bar}`}
                                style={{height: `${count / step * 12.5}%`}}>
                                {readCounts?.has(id) && <span className="m-1 block rounded bg-emerald-50 text-center font-bold tabular-nums text-emerald-950" data-role="read-count">{count}</span>}
                            </div>
                        </div>
                    ))}
                </div>
                <div />
                <div className="flex justify-around text-center text-base font-semibold">
                    {categories.map(({id}) => <span className="w-1/4" key={id}>{categoryLabel(id)}</span>)}
                </div>
            </div>
        </figure>
    );
}
