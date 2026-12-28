import {memo, useEffect, useLayoutEffect, useRef} from 'react';
import {CoverageBadges, StatusBadge, taskBadges} from './Badges.tsx';
import {Icon} from './Icon.tsx';
import {courseName, type ResultRow} from './model.ts';
import {useActiveStage, useExplorerView} from './ExplorerView.tsx';
import {useExplorerStore} from './store.ts';
import {splitTaskDescription} from './task-description.ts';
import type {BacklogTask} from './types.ts';

const StandardCard = memo(function StandardCard({standard, search, kmk}: {
    standard: ResultRow; search?: boolean; kmk: boolean;
}) {
    const coverage = useExplorerStore(state => state.coverageData?.coverage[standard.id]);
    const selected = useExplorerStore(state => state.activeStandardId === standard.id);
    const select = useExplorerStore(state => state.setActiveStandard);
    const nested = standard.kind === 'substandard';
    const source = standard.applicability;
    return (
        <button id={`card-${standard.id.replaceAll('.', '_')}`} aria-pressed={selected}
            onClick={() => select(standard.id)} className={`result-row group ${nested ? 'sub-row' : ''}`}>
            <span className="flex flex-1 flex-col gap-1.5">
                <span className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-mono text-[13px] font-semibold text-brand">
                        {kmk && source ? source.stage + ' ' + standard.notation : standard.id}
                    </span>
                    {coverage && <CoverageBadges coverage={coverage} search={search} />}
                </span>
                {kmk && source && <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-muted">
                    <span className="font-mono">{standard.id}</span>
                    {!coverage && <span className="capitalize">{standard.kind}</span>}
                    {coverage && source.level && search && <span>{source.level === 'both' ? 'Both levels' : 'Advanced only'}</span>}
                    {source.alternative && <span className="rounded bg-brand-soft px-1.5 py-0.5 text-brand">{source.alternative}</span>}
                </span>}
                <span className="text-sm leading-[1.6] text-slate-700">{standard.description}</span>
            </span>
            <Icon name="chevron-right" className="text-slate-400 group-hover:text-brand group-aria-pressed:text-brand" size={16}/>
        </button>
    );
});

const TaskCard = memo(function TaskCard({task}: {task: BacklogTask}) {
    const selected = useExplorerStore(state => state.activeTaskId === task.id);
    const select = useExplorerStore(state => state.setActiveTask);
    return (
        <button type="button" className="result-row" aria-pressed={selected} onClick={() => select(task.id)}>
            <span className="flex-1 space-y-2">
                <span className="flex flex-wrap items-center justify-between gap-2">
                    <strong>{task.title}</strong>
                    <StatusBadge badge={taskBadges[task.type]} />
                </span>
                <span className="block text-sm leading-relaxed text-muted">{splitTaskDescription(task.description).summary}</span>
                <span className="block font-mono text-xs text-brand">{task.standards.join(' · ')}</span>
            </span>
            <Icon name="chevron-right" className="text-muted"/>
        </button>
    );
});

function Search() {
    const input = useRef<HTMLInputElement>(null);
    const query = useExplorerStore(state => state.searchQuery);
    const setQuery = useExplorerStore(state => state.setSearchQuery);
    const standard = useExplorerStore(state => state.standard);
    const label = `Search all ${standard.toUpperCase()} standards`;
    useEffect(() => {
        const focusSearch = (event: KeyboardEvent) => {
            if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey
                || document.querySelector('dialog[open]') || document.activeElement === input.current) return;
            event.preventDefault();
            input.current?.focus();
        };
        document.addEventListener('keydown', focusSearch);
        return () => document.removeEventListener('keydown', focusSearch);
    }, []);

    return (
        <div role="search" className="sticky top-0 z-10 bg-canvas py-4">
            <div className="flex h-10 items-center gap-2.5 rounded-lg border border-line bg-surface px-3 text-muted shadow-xs focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
                <Icon name="search" size={17}/>
                <input ref={input} type="text" role="searchbox" aria-keyshortcuts="/"
                    aria-label={label + (standard === 'kmk' ? ' across all stages' : ' across all grades')}
                    value={query} onChange={event => setQuery(event.target.value)}
                    onKeyDown={event => {
                        if (event.key === 'Escape') setQuery('');
                    }}
                    className="min-w-0 flex-1 text-[13px] text-ink outline-none placeholder:text-muted"
                    placeholder={label} />
                {query ? (
                    <button aria-label="Clear search" onClick={() => {setQuery(''); input.current?.focus();}}>
                        <Icon name="xmark" size={18}/>
                    </button>
                ) : <kbd className="hidden rounded border border-line bg-surface px-1.5 font-mono text-xs sm:block">/</kbd>}
            </div>
        </div>
    );
}

export function Results() {
    const activeTab = useExplorerStore(state => state.activeTab);
    const stage = useActiveStage();
    const view = useExplorerView();
    const standard = useExplorerStore(state => state.standard);
    const dimension = useExplorerStore(state => state.dimension);
    const course = useExplorerStore(state => state.course);
    const displayName = useExplorerStore(state => state.catalog?.bundles.find(
        entry => entry.standard === standard && entry.dimension === dimension)?.displayName);
    const domain = useExplorerStore(state => state.activeDomain);
    const type = useExplorerStore(state => state.activeTaskType);
    const query = useExplorerStore(state => state.searchQuery);
    const search = useExplorerStore(state => state.searchActive);
    const list = useRef<HTMLElement>(null);

    useLayoutEffect(() => {
        list.current?.scrollTo(0, 0);
    }, [activeTab, stage, domain, type, query]);

    const backlog = activeTab === 'backlog';
    const kmk = standard === 'kmk';
    const filtered = backlog ? stage.tasks.filter(task => !type || type === task.type) : [];
    const matches = search ? view.search(query) : [];
    const groups = search || backlog ? [] : stage.subjects.filter(item => !domain || domain === item.id).flatMap(item => item.sections);
    const count = backlog ? filtered.length : search ? matches.length : groups.reduce((sum, group) => sum + group.rows.length, 0);
    const heading = backlog ? 'Task backlog' : search ? 'Search results' : stage.name;
    const label = backlog ? 'task' : search ? 'match' : kmk ? 'requirement' : 'row';
    const subject = stage.subjects.find(item => item.id === domain)?.title;
    const scope = search ? (kmk ? 'All stages' : 'All grades') : subject || (kmk ? 'All strands' : 'All domains');
    return (
        <main ref={list} className="min-w-0 scroll-pt-18 overflow-y-auto overscroll-contain px-4 pb-5 sm:px-7 sm:pb-7">
            <div className="mx-auto max-w-[860px]">
                <div className="pt-5 sm:pt-7">
                    <div className="mb-1.5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted [overflow-wrap:anywhere]">
                        {displayName ?? (kmk ? 'KMK Mathematics' : 'Common Core Math')} <Icon name="chevron-right" size={13}/>
                        {backlog ? stage.name : scope}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2 className="text-2xl font-bold tracking-tight">{heading}</h2>
                        <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-medium text-muted" role="status">
                            {count} {label}{count !== 1 && (search ? 'es' : 's')}
                        </span>
                    </div>
                    {kmk && !search && !backlog && <p className="mt-1 text-sm leading-5 text-muted">{stage.description}</p>}
                    {kmk && (stage.name === 'AHR' || search) &&
                        <p className="mt-2 text-xs font-medium text-brand">AHR · {courseName(course)}</p>}
                </div>
                {!backlog && <Search/>}
                <div className={backlog ? 'mt-5 space-y-5' : 'space-y-5'}>
                    {count === 0 ? (
                        <div className="result-group px-6 py-12 text-center text-sm text-muted">
                            {backlog ? 'No tasks for this selection.' : 'No matching standards. Try a different ID or keyword.'}
                        </div>
                    ) : backlog ? (
                        <section className="result-group">{filtered.map(task => <TaskCard key={task.id} task={task}/>)}</section>
                    ) : search ? (
                        <section className="result-group">{matches.map(item => <StandardCard key={item.id} standard={item} kmk={kmk} search/>)}</section>
                    ) : groups.map(cluster => (
                        <section className="result-group" key={cluster.id}>
                            <h3 className="flex items-start gap-3 bg-slate-50/80 px-4 py-4 text-sm leading-5 font-semibold sm:px-5">
                                <span className="shrink-0 rounded bg-slate-200/75 px-1.5 font-mono text-xs leading-5 text-slate-700">{cluster.notation}</span>
                                {cluster.description}
                            </h3>
                            {cluster.rows.map(item => <StandardCard key={item.id} standard={item} kmk={kmk}/>)}
                        </section>
                    ))}
                </div>
            </div>
        </main>
    );
}
