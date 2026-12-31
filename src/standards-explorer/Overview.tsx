import {useMemo, useState} from 'react';
import {SubjectLabel} from './Badges.tsx';
import {CoverageRing} from './CoverageRing.tsx';
import {courseName, stageCoverage} from './model.ts';
import {useActiveStage, useExplorerView} from './ExplorerView.tsx';
import {useExplorerStore} from './store.ts';

export function Overview() {
    const active = useActiveStage();
    const search = useExplorerStore(state => state.searchActive);
    return <CoveragePanel key={active.key + '/' + search} initiallyAll={search}/>;
}

function CoveragePanel({initiallyAll}: {initiallyAll: boolean}) {
    const view = useExplorerView();
    const active = useActiveStage();
    const [all, setAll] = useState(initiallyAll && view.stages.length > 1);
    const coverage = useExplorerStore(state => state.coverageData?.coverage);
    const stage = useMemo(() => stageCoverage(active, coverage ?? {}), [active, coverage]);
    const {targets, covered, total, analysis, inScopeCovered} = all ? view : stage;
    const kmk = useExplorerStore(state => state.standard === 'kmk');
    const entries = kmk ? 'requirements' : 'standards';
    const course = useExplorerStore(state => state.course);
    const selected = useExplorerStore(state => state.activeTab === 'explorer' && !state.searchActive ? state.activeDomain : null);
    const overall = kmk ? 'All stages' : 'All grades';
    const showCourse = kmk && (all || active.name === 'AHR');
    return (
        <div className="p-5 xl:p-6">
            <h2 className="text-base font-semibold">Dataset coverage</h2>
            {view.stages.length > 1 && (
                <div role="group" aria-label="Coverage scope" className="mt-4 grid grid-cols-2 rounded-lg border border-line bg-canvas p-0.5">
                    <button className="source-button" aria-pressed={!all} onClick={() => setAll(false)}>{active.name}</button>
                    <button className="source-button" aria-pressed={all} onClick={() => setAll(true)}>{overall}</button>
                </div>
            )}
            <div className="flex items-center gap-4 pt-6 pb-4">
                <CoverageRing targets={targets}/>
                <div className="space-y-2 text-[13px] leading-5 text-muted tabular-nums">
                    <p><strong className="whitespace-nowrap text-ink">{targets.matched} of {targets.total}</strong> targets matched</p>
                    <p><strong className="whitespace-nowrap text-ink">{covered} of {total}</strong> {entries} fully covered</p>
                </div>
            </div>
            <ul className="mb-4 space-y-1 text-xs leading-5 text-muted tabular-nums">
                <li className="flex items-baseline gap-2">
                    <span className="size-2.5 shrink-0 rounded-full bg-brand"/>
                    <span>{targets.matchedInFullyCovered} matches in fully covered {entries}</span>
                </li>
                <li className="flex items-baseline gap-2">
                    <span className="size-2.5 shrink-0 rounded-full bg-coverage-partial"/>
                    <span>{targets.matched - targets.matchedInFullyCovered} matches in partially covered {entries}</span>
                </li>
            </ul>
            <div className="mb-5 space-y-1 text-[13px] leading-5 text-muted">
                <p><strong className="text-ink">{total - analysis}</strong> entries have authored work, including exclusions.</p>
                {inScopeCovered > covered && <p><strong className="text-ink">{inScopeCovered}</strong> have all in-scope
                    competencies covered, including {inScopeCovered - covered} with exclusions.</p>}
            </div>
            <div className="border-y border-line py-5">
                <h3 className="eyebrow mb-4">Targets matched by {all ? (kmk ? 'stage' : 'grade') : (kmk ? 'strand' : 'domain')}</h3>
                <div className={all ? 'space-y-3' : 'subject-list gap-y-3'}>
                    {all ? view.stages.map(({key, name, targets}) => (
                        <div key={key} className={`grid grid-cols-[6rem_1fr_4.5rem] items-center gap-2 text-xs ${active.key === key ? 'font-semibold text-brand' : 'text-muted'}`}>
                            {name}
                            <CoverageBar count={targets.total} covered={targets.matched}/>
                            <span className="text-right tabular-nums">{targets.matched}/{targets.total}</span>
                        </div>
                    )) : stage.breakdown.map(({id, notation, title, targets}) => (
                        <div key={id} aria-current={id === selected || undefined}
                            className="subject-row gap-y-1.5 text-xs leading-5 text-muted aria-current:text-brand">
                            <SubjectLabel notation={notation} title={title}>
                                <span className="shrink-0 font-medium tabular-nums">{targets.matched}/{targets.total}</span>
                            </SubjectLabel>
                            <CoverageBar count={targets.total} covered={targets.matched} className="col-span-full"/>
                        </div>
                    ))}
                </div>
                {showCourse && <p className="mt-4 text-xs leading-5 text-muted">AHR · {courseName(course)}</p>}
            </div>
            {analysis > 0 && <p className="mt-5 rounded-lg bg-sky-50 px-3 py-2 text-xs font-medium leading-5 text-sky-800">
                {analysis} {kmk ? 'requirement' : 'standard'}{analysis === 1 ? '' : 's'} awaiting competency analysis
            </p>}
            <p className="mt-5 text-xs leading-5 text-muted">
                Each label permutation counts as one target, including those awaiting implementation.
                {showCourse && ' The AHR course selection also applies to search results and backlog tasks.'}
            </p>
            <p className="mt-3 text-xs leading-5 text-muted">
                {kmk ? <>
                    KMK Content milestones cover the end of grades 4 (Primary), 9 (ESA), 10 (MSA) and upper secondary (AHR).
                    English summaries by EduGraph. Identifiers and structure from{' '}
                    <a className="text-brand underline" href="https://iqb-vocabs.github.io/vokabulare/bildungsstandards.html" target="_blank" rel="noreferrer">IQB</a>
                    {' '}(<a className="text-brand underline" href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noreferrer">CC0 1.0</a>).
                </> : <>
                    Common Core State Standards © 2010 National Governors Association Center for Best Practices and
                    Council of Chief State School Officers. All rights reserved. Metadata from{' '}
                    <a className="text-brand underline" href="https://huggingface.co/datasets/allenai/achieve-the-core" target="_blank" rel="noreferrer">Achieve the Core</a>
                    {' '}(<a className="text-brand underline" href="https://opendatacommons.org/licenses/by/" target="_blank" rel="noreferrer">ODC-By 1.0</a>).
                </>}
            </p>
        </div>
    );
}

function CoverageBar({count, covered, className = ''}: {count: number; covered: number; className?: string}) {
    return (
        <span className={`block h-1.5 overflow-hidden rounded-full bg-slate-200 ${className}`}>
            <span className="block h-full rounded-full bg-brand" style={{width: `${count ? 100 * covered / count : 0}%`}}/>
        </span>
    );
}
