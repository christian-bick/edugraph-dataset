import {courseName} from './model.ts';
import {useActiveStage, useExplorerView} from './ExplorerView.tsx';
import {useExplorerStore} from './store.ts';

export function Overview() {
    const {stages, covered, total, analysis, inScopeCovered} = useExplorerView();
    const active = useActiveStage();
    const kmk = useExplorerStore(state => state.standard === 'kmk');
    const course = useExplorerStore(state => state.course);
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
                    <p className="mt-1 text-[13px] leading-5 text-muted">
                        {kmk ? 'Requirements fully covered across all stages' : 'Standards fully covered across all grades'}
                    </p>
                </div>
            </div>
            <div className="mb-5 space-y-1 text-[13px] leading-5 text-muted">
                <p><strong className="text-ink">{total - analysis}</strong> entries have authored work, including exclusions.</p>
                <p><strong className="text-ink">{inScopeCovered}</strong> have all in-scope competencies covered.</p>
                {inScopeCovered > covered && <p>The full count above excludes {inScopeCovered - covered} of these entries
                    because part of each lies outside the dataset scope.</p>}
            </div>
            <div className="border-y border-line py-5">
                <h3 className="eyebrow mb-4">Coverage by {kmk ? 'stage' : 'grade'}</h3>
                <div className="space-y-3">
                    {stages.map(({key, name, count, covered}) => (
                        <div key={key} className={`grid grid-cols-[6rem_1fr_3.5rem] items-center gap-2 text-xs ${active.key === key ? 'font-semibold text-brand' : 'text-muted'}`}>
                            {name}
                            <span className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                                <span className="block h-full rounded-full bg-brand" style={{width: `${count ? 100 * covered/count : 0}%`}}/>
                            </span>
                            <span className="text-right tabular-nums">{covered}/{count}</span>
                        </div>
                    ))}
                </div>
                {kmk && <p className="mt-4 text-xs leading-5 text-muted">AHR · {courseName(course)}</p>}
            </div>
            {analysis > 0 && <p className="mt-5 rounded-lg bg-sky-50 px-3 py-2 text-xs font-medium leading-5 text-sky-800">
                {analysis} {kmk ? 'requirement' : 'standard'}{analysis === 1 ? '' : 's'} awaiting competency analysis
            </p>}
            <p className="mt-5 text-xs leading-5 text-muted">
                {kmk ? 'Each requirement counts once for its stage. The AHR course selection also applies to search results and backlog tasks.'
                    : 'Coverage counts the most specific standards in each group. Select a row to see its mapping and sample images.'}
            </p>
            {kmk && <p className="mt-3 text-xs leading-5 text-muted">
                Identifiers and structure from <a className="text-brand underline" href="https://iqb-vocabs.github.io/vokabulare/bildungsstandards.html" target="_blank" rel="noreferrer">IQB</a>
                {' '}(<a className="text-brand underline" href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noreferrer">CC0</a>).
                English summaries by EduGraph.
            </p>}
        </div>
    );
}
