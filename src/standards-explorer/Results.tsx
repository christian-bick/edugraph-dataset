import {memo, useLayoutEffect, useRef} from 'react';
import {CoverageBadges, StatusBadge, taskBadges} from './Badges.tsx';
import {Icon} from './Icon.tsx';
import {filterTasks, getClusters, getDomains, searchStandards} from './model.ts';
import {useExplorerStore} from './store.ts';
import {splitTaskDescription} from './task-description.ts';
import type {BacklogTask, TreeStandard} from './types.ts';

type Row = Pick<TreeStandard, 'id' | 'description'>;

const StandardCard = memo(function StandardCard({standard, nested, search}: {
    standard: Row; nested?: boolean; search?: boolean;
}) {
    const coverage = useExplorerStore(state => state.coverageData?.coverage[standard.id]);
    const selected = useExplorerStore(state => state.activeStandardId === standard.id);
    const select = useExplorerStore(state => state.setActiveStandard);
    return (
        <button id={`card-${standard.id.replaceAll('.', '_')}`} aria-pressed={selected}
            onClick={() => select(standard.id)} className={`result-row group ${nested ? 'sub-row' : ''}`}>
            <span className="flex flex-1 flex-col gap-1.5">
                <span className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-mono text-[13px] font-semibold text-brand">{standard.id}</span>
                    {coverage && <CoverageBadges coverage={coverage} search={search} />}
                </span>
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

function StandardGroup({standard}: {standard: TreeStandard}) {
    return (
        <>
            <StandardCard standard={standard}/>
            {standard.subStandards.map(child => <StandardCard key={child.id} standard={child} nested/>)}
        </>
    );
}

export function Results() {
    const activeTab = useExplorerStore(state => state.activeTab);
    const grade = useExplorerStore(state => state.activeGrade);
    const domain = useExplorerStore(state => state.activeDomain);
    const type = useExplorerStore(state => state.activeTaskType);
    const tree = useExplorerStore(state => state.gradesTree);
    const standards = useExplorerStore(state => state.standardsMap);
    const tasks = useExplorerStore(state => state.coverageData?.tasks);
    const query = useExplorerStore(state => state.searchQuery);
    const search = useExplorerStore(state => state.searchActive);
    const list = useRef<HTMLElement>(null);

    useLayoutEffect(() => {
        list.current?.scrollTo(0, 0);
    }, [activeTab, grade, domain, type, query]);

    const backlog = activeTab === 'backlog';
    const filtered = backlog ? filterTasks(tasks ?? [], grade, type) : [];
    const matches = search ? searchStandards(standards, query) : [];
    const clusters = search || backlog ? [] : getClusters(tree, grade, domain);
    const count = backlog ? filtered.length : search ? matches.length : clusters.reduce((total, cluster) =>
        total + cluster.standards.reduce((sum, item) => sum + 1 + item.subStandards.length, 0), 0);
    const heading = backlog ? 'Task backlog' : search ? 'Search results' : grade;
    const label = backlog ? 'task' : search ? 'match' : 'row';
    const subject = domain && getDomains(tree, grade).find(item => item.id === domain)?.name;
    return (
        <main ref={list} className="min-w-0 overflow-y-auto overscroll-contain px-4 py-5 sm:px-7 sm:py-7">
            <div className="mx-auto max-w-[860px] space-y-5">
                <div>
                    <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
                        Common Core Math <Icon name="chevron-right" size={13}/>
                        {backlog ? grade : search ? 'All grades' : subject || 'All domains'}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2 className="text-2xl font-bold tracking-tight">{heading}</h2>
                        <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-medium text-muted" role="status">
                            {count} {label}{count !== 1 && (search ? 'es' : 's')}
                        </span>
                    </div>
                </div>
                {count === 0 ? (
                    <div className="result-group px-6 py-12 text-center text-sm text-muted">
                        {backlog ? 'No tasks for this grade and task type.' : 'No matching standards. Try a different ID or keyword.'}
                    </div>
                ) : backlog ? (
                    <section className="result-group">{filtered.map(task => <TaskCard key={task.id} task={task}/>)}</section>
                ) : search ? (
                    <section className="result-group">{matches.map(item => <StandardCard key={item.id} standard={item} search/>)}</section>
                ) : clusters.map(cluster => (
                    <section className="result-group" key={cluster.id}>
                        <h3 className="flex items-start gap-3 bg-slate-50/80 px-4 py-4 text-sm leading-5 font-semibold sm:px-5">
                            <span className="shrink-0 rounded bg-slate-200/75 px-1.5 font-mono text-xs leading-5 text-slate-700">{cluster.id}</span>
                            {cluster.description}
                        </h3>
                        {cluster.standards.map(standard => <StandardGroup key={standard.id} standard={standard}/>)}
                    </section>
                ))}
            </div>
        </main>
    );
}
