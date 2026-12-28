import {Icon} from './Icon.tsx';
import {taskBadges} from './Badges.tsx';
import {useActiveStage, useExplorerView} from './ExplorerView.tsx';
import {useExplorerStore} from './store.ts';
import type {CourseSelection, TaskType} from './types.ts';

function StageList() {
    const {stages} = useExplorerView();
    const active = useActiveStage();
    const kmk = useExplorerStore(state => state.standard === 'kmk');
    const select = useExplorerStore(state => state.setActiveGrade);
    return (
        <section>
            <h2 className="eyebrow mb-3">{kmk ? 'Stage' : 'Grade level'}</h2>
            <div className={`grid gap-2 ${kmk ? 'grid-cols-2' : 'grid-cols-3'}`}>
                {stages.map(({key, name, description}) => (
                    <button key={key} onClick={() => select(key)} aria-pressed={key === active.key}
                        aria-label={name} title={description}
                        className={`rounded-lg border border-line py-2 text-sm font-medium text-muted hover:bg-canvas aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white ${name === 'High School' ? 'col-span-3' : ''}`}>
                        {name === 'Kindergarten' ? 'K' : name.replace('Grade ', '')}
                    </button>
                ))}
            </div>
        </section>
    );
}

function CourseFilters() {
    const course = useExplorerStore(state => state.course);
    const set = useExplorerStore(state => state.setCourse);
    const search = useExplorerStore(state => state.searchActive);
    const stage = useActiveStage();
    if (stage.name !== 'AHR' && !course && !search) return null;
    return (
        <section>
            <h2 className="eyebrow mb-3">AHR course</h2>
            <div className="grid gap-2">
                <select className="picker w-full" aria-label="AHR course level" value={course?.level ?? ''}
                    onChange={({target: {value}}) => set(value ? {
                        level: value as CourseSelection['level'], a: course?.a ?? 'A1', b: course?.b ?? 'B1'
                    } : null)}>
                    <option value="">All requirements</option>
                    <option value="basic">Basic</option>
                    <option value="advanced">Advanced</option>
                </select>
                {course && <>
                    <select className="picker w-full" aria-label="AHR alternative A" value={course.a}
                        onChange={({target: {value}}) => set({...course, a: value as CourseSelection['a']})}>
                        <option value="A1">A1 · Matrices</option>
                        <option value="A2">A2 · Vector geometry</option>
                    </select>
                    {course.level === 'advanced' &&
                        <select className="picker w-full" aria-label="AHR alternative B" value={course.b}
                            onChange={({target: {value}}) => set({...course, b: value as CourseSelection['b']})}>
                            <option value="B1">B1 · Estimation</option>
                            <option value="B2">B2 · Hypothesis tests</option>
                        </select>}
                </>}
                <p className="text-xs leading-5 text-muted">
                    {!course ? 'Includes both levels and all alternatives.' : course.level === 'basic'
                        ? 'Only advanced courses use B1 or B2.' : 'Includes the requirements shared with basic courses.'}
                </p>
            </div>
        </section>
    );
}

function Domains() {
    const {subjects} = useActiveStage();
    const kmk = useExplorerStore(state => state.standard === 'kmk');
    const active = useExplorerStore(state => state.activeDomain);
    const toggle = useExplorerStore(state => state.toggleDomain);
    const search = useExplorerStore(state => state.searchActive);
    const clear = useExplorerStore(state => state.setSearchQuery);
    return (
        <section>
            <h2 className="eyebrow mb-3">{kmk ? 'Strand' : 'Domain'}</h2>
            <div className="-mx-2 space-y-1">
                <button className="nav-item" aria-pressed={!active && !search} onClick={() => active ? toggle(active) : clear('')}>
                    <Icon name="grid" size={16}/> {kmk ? 'All strands' : 'All domains'}
                </button>
                {subjects.map(domain => (
                    <button key={domain.id} aria-pressed={!search && active === domain.id} className="nav-item"
                        onClick={() => toggle(domain.id)}>
                        <span className={kmk ? 'flex items-baseline gap-2.5' : 'flex flex-col gap-0.5'}>
                            <span className={kmk ? 'strand-code' : 'font-mono text-[11px] font-semibold text-brand'}>
                                {kmk && <span className="sr-only">Strand </span>}{domain.notation}
                            </span>
                            {domain.title}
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
    const count = useExplorerView().tasks.length;
    const kmk = useExplorerStore(state => state.standard === 'kmk');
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
            <StageList/>
            {kmk && <CourseFilters/>}
            {active === 'explorer' ? <Domains /> : <TaskFilters />}
        </nav>
    );
}
