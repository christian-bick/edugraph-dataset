import {useMemo} from 'react';
import {coverageByGrade} from './model.ts';
import {useExplorerStore} from './store.ts';

export function Overview() {
    const data = useExplorerStore(state => state.coverageData);
    const tree = useExplorerStore(state => state.gradesTree);
    const activeGrade = useExplorerStore(state => state.activeGrade);
    const grades = useMemo(() => coverageByGrade(data, Object.keys(tree)), [tree, data]);
    if (!data) return null;
    const {covered_count: covered, total_leaves_scanned: total} = data.metadata;
    const percent = total ? 100 * covered / total : 0;
    return (
        <div className="p-5 xl:p-6">
            <h2 className="text-base font-semibold">Dataset coverage</h2>
            <div className="flex items-center gap-5 py-6">
                <div className="relative grid size-24 shrink-0 place-items-center">
                    <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100" fill="none" strokeWidth="9" aria-hidden="true">
                        <circle cx="50" cy="50" r="44" className="stroke-slate-200"/>
                        <circle cx="50" cy="50" r="44" pathLength="100" strokeDasharray={`${percent} 100`} className="stroke-brand"/>
                    </svg>
                    <span className="text-xl font-bold tracking-tight">{Math.round(percent)}%</span>
                </div>
                <div>
                    <div className="text-lg font-semibold tabular-nums">{covered} <span className="font-normal text-muted">of {total}</span></div>
                    <p className="mt-1 text-[13px] leading-5 text-muted">Standards fully covered across all grades</p>
                </div>
            </div>
            <div className="border-y border-line py-5">
                <h3 className="eyebrow mb-4">Coverage by grade</h3>
                <div className="space-y-3">
                    {grades.map(({grade, count, covered}) => (
                        <div key={grade} className={`grid grid-cols-[6rem_1fr_3.5rem] items-center gap-2 text-xs ${activeGrade === grade ? 'font-semibold text-brand' : 'text-muted'}`}>
                            {grade}
                            <span className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                                <span className="block h-full rounded-full bg-brand" style={{width: `${count ? 100 * covered/count : 0}%`}}/>
                            </span>
                            <span className="text-right tabular-nums">{covered}/{count}</span>
                        </div>
                    ))}
                </div>
            </div>
            <p className="mt-5 text-xs leading-5 text-muted">
                Coverage counts the most specific standards in each group. Select a row to see its mapping and sample images.
            </p>
        </div>
    );
}
