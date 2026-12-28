import {Icon} from './Icon.tsx';
import {taskBadges} from './Badges.tsx';
import {getDomains} from './model.ts';
import {useExplorerStore} from './store.ts';
import type {TaskType} from './types.ts';

function GradeList() {
    const grades = useExplorerStore(state => state.gradesTree);
    const activeGrade = useExplorerStore(state => state.activeGrade);
    const select = useExplorerStore(state => state.setActiveGrade);
    return (
        <section>
            <h2 className="eyebrow mb-3">Grade level</h2>
            <div className="grid grid-cols-3 gap-2">
                {Object.keys(grades).map(grade => (
                    <button key={grade} onClick={() => select(grade)} aria-pressed={grade === activeGrade}
                        aria-label={grade} title={grade}
                        className={`rounded-lg border border-line py-2 text-sm font-medium text-muted hover:bg-canvas aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white ${grade === 'High School' ? 'col-span-3' : ''}`}>
                        {grade === 'Kindergarten' ? 'K' : grade.replace('Grade ', '')}
                    </button>
                ))}
            </div>
        </section>
    );
}

function Domains() {
    const tree = useExplorerStore(state => state.gradesTree);
    const grade = useExplorerStore(state => state.activeGrade);
    const active = useExplorerStore(state => state.activeDomain);
    const toggle = useExplorerStore(state => state.toggleDomain);
    const search = useExplorerStore(state => state.searchActive);
    const clear = useExplorerStore(state => state.setSearchQuery);
    return (
        <section>
            <h2 className="eyebrow mb-3">Domain</h2>
            <div className="-mx-2 space-y-1">
                <button className="nav-item" aria-pressed={!active && !search} onClick={() => active ? toggle(active) : clear('')}>
                    <Icon name="grid" size={16}/> All domains
                </button>
                {getDomains(tree, grade).map(domain => (
                    <button key={domain.id} aria-pressed={!search && active === domain.id} className="nav-item"
                        onClick={() => toggle(domain.id)}>
                        <span className="flex flex-col gap-0.5">
                            <span className="font-mono text-[11px] font-semibold text-brand">{domain.id}</span>
                            {domain.name.replace(domain.id + ' - ', '')}
                        </span>
                        {!search && active === domain.id && <Icon name="check" className="ml-auto" size={16}/>}
                    </button>
                ))}
            </div>
        </section>
    );
}

function TaskFilters() {
    const active = useExplorerStore(state => state.activeTaskType);
    const toggle = useExplorerStore(state => state.toggleTaskType);
    return (
        <section>
            <h2 className="eyebrow mb-3">Task type</h2>
            {(Object.keys(taskBadges) as TaskType[]).map(type => (
                <button key={type} className="nav-item" onClick={() => toggle(type)} aria-pressed={active === type}>
                    <Icon name={taskBadges[type].icon} size={16}/>{taskBadges[type].label}
                    {active === type && <Icon name="check" className="ml-auto" size={16}/>}
                </button>
            ))}
        </section>
    );
}

export function Navigation() {
    const active = useExplorerStore(state => state.activeTab);
    const select = useExplorerStore(state => state.setActiveTab);
    const count = useExplorerStore(state => state.coverageData?.tasks.length ?? 0);
    return (
        <nav className="space-y-6 p-5" aria-label="Explorer navigation">
            <div className="-mx-2 space-y-1 border-b border-line pb-5">
                <button className="nav-item" onClick={() => select('explorer')} aria-pressed={active === 'explorer'}>
                    <Icon name="book-open" size={18}/> Standards
                </button>
                <button className="nav-item" onClick={() => select('backlog')} aria-pressed={active === 'backlog'}>
                    <Icon name="list-check" size={18}/> Task backlog
                    <span className="ml-auto rounded-md bg-slate-100 px-2 text-xs leading-5 text-muted">{count}</span>
                </button>
            </div>
            <GradeList />
            {active === 'explorer' ? <Domains /> : <TaskFilters />}
        </nav>
    );
}
