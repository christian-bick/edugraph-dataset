import {Icon} from './Icon.tsx';
import {useExplorerView} from './ExplorerView.tsx';
import {StatusBadge, taskBadges} from './Badges.tsx';
import {useExplorerStore} from './store.ts';
import {splitTaskDescription} from './task-description.ts';
import type {ModuleImplementation, OntologyPackage, StandardCoverage} from './types.ts';

const strategyStyles = {
    reuse: 'bg-emerald-500/10 text-emerald-800 border-emerald-500/30',
    expand: 'bg-orange-500/10 text-orange-800 border-orange-500/30',
    new: 'bg-purple-500/10 text-purple-800 border-purple-500/30',
} as const;

function ModuleImplementationList({label, modules}: {label: string; modules: ModuleImplementation[]}) {
    return (
        <div className="space-y-2">
            <h5 className="text-xs font-semibold text-muted">{label}</h5>
            {modules.map(item => (
                <div key={item.strategy + item.module} className="flex items-center rounded-md border border-line font-mono text-[11px]">
                    <span className={`w-16 shrink-0 border-r py-1 text-center font-bold uppercase ${strategyStyles[item.strategy]}`}>
                        {item.strategy}
                    </span>
                    <span className="px-2 py-1">{item.module}</span>
                </div>
            ))}
        </div>
    );
}

const ontologyDimensionStyles = {
    Area: 'border-amber-500/30 bg-amber-500/10 text-amber-800',
    Scope: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800',
    Ability: 'border-sky-500/30 bg-sky-500/10 text-sky-800',
} as const;

function OntologyDetails({ ontology }: {
    ontology: OntologyPackage;
}) {
    return (
        <div className="space-y-2">
            <div className="space-y-1.5">
                {ontology.changes.map(change => (
                    <div key={change.dimension} className="flex items-start gap-2">
                        <span className={`w-14 shrink-0 rounded border px-1.5 py-1 text-center text-[11px] font-bold uppercase ${ontologyDimensionStyles[change.dimension]}`}>
                            {change.dimension}
                        </span>
                        <div className="flex min-w-0 flex-wrap gap-1.5">
                            {change.entities.map(entity => (
                                <span key={entity} className="rounded border border-slate-300 bg-slate-50/70 px-1.5 py-1 font-mono text-[11px] text-slate-700">
                                    {entity}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function MappingExplanation({ coverage }: { coverage: StandardCoverage }) {
    const setActiveTab = useExplorerStore(state => state.setActiveTab);
    const setActiveTask = useExplorerStore(state => state.setActiveTask);

    const openImplementationTask = (implementationId: string) => {
        setActiveTask(`task-implementation-${implementationId}`);
        setActiveTab('backlog');
    };
    const openOntologyTask = (ontologyId: string) => {
        setActiveTask(`task-ontology-${ontologyId}`);
        setActiveTab('backlog');
    };

    if (!coverage.spec_covered) {
        return (
            <div className="text-xs text-sky-800 bg-sky-50 border border-sky-200 rounded-md p-2.5 leading-relaxed mt-1">
                <div className="flex items-start gap-2">
                    <Icon name="magnifying-glass" className="text-sky-600 mt-0.5 shrink-0 text-[11px]" />
                    <div><strong>Analysis needed.</strong> This standard still needs a competency mapping.</div>
                </div>
            </div>
        );
    }
    const implementations = [...new Map(coverage.implementation_todos.map(todo => [
        todo.implementation.id,
        todo.implementation,
    ])).values()];
    const ontologies = [...new Map(coverage.ontology_todos.map(todo => [
        todo.ontology.id,
        todo.ontology,
    ])).values()];
    const hasDetails = coverage.beyond_scope.length > 0
        || coverage.ontology_todos.length > 0
        || implementations.length > 0;

    return hasDetails ? (
        <div className="mt-1 space-y-2">
            {coverage.beyond_scope.length > 0 && (
                <div className="rounded-md border border-purple-200/50 bg-purple-50 p-2.5 text-xs leading-relaxed text-purple-800">
                    {coverage.beyond_scope.map(item => <div key={item.title}><strong>{item.title}</strong> {item.description}</div>)}
                </div>
            )}
            {ontologies.map(ontology => (
                <button
                    key={ontology.id}
                    type="button"
                    onClick={() => openOntologyTask(ontology.id)}
                    className="group w-full rounded-md border border-red-200 bg-red-50 p-2.5 text-left text-red-900 transition-colors hover:border-red-400 hover:bg-red-100/70 focus:ring-2 focus:ring-red-400/40"
                >
                    <span className="flex items-center justify-between gap-3">
                        <span className="font-mono text-xs font-semibold">{ontology.id}</span>
                        <Icon name="arrow-right" className="text-xs text-red-400 transition-colors group-hover:text-red-600" />
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-red-800">{ontology.description}</span>
                    <span className="mt-1.5 block space-y-0.5 border-t border-red-200/70 pt-1.5">
                        {coverage.ontology_todos
                            .filter(todo => todo.ontology.id === ontology.id)
                            .map(todo => (
                                <span key={`${todo.title}-${todo.description}`} className="block text-xs leading-relaxed text-red-700">
                                    <strong>{todo.title}</strong> {todo.description}
                                </span>
                            ))}
                    </span>
                </button>
            ))}
            {implementations.map(implementation => (
                <button
                    key={implementation.id}
                    type="button"
                    onClick={() => openImplementationTask(implementation.id)}
                    className="group w-full rounded-md border border-slate-200 bg-slate-50/50 p-2.5 text-left transition-colors hover:border-orange-500/40 hover:bg-orange-500/5 focus:ring-2 focus:ring-orange-500/40"
                >
                    <span className="flex items-center justify-between gap-3">
                        <span className="font-mono text-xs font-semibold text-orange-800">{implementation.id}</span>
                        <Icon name="arrow-right" className="text-xs text-slate-600 transition-colors group-hover:text-orange-800" />
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">{implementation.description}</span>
                </button>
            ))}
        </div>
    ) : null;
}

export function TaskDetails() {
    const taskId = useExplorerStore(state => state.activeTaskId);
    const task = useExplorerView().tasks.find(item => item.id === taskId);
    const hierarchy = useExplorerStore(state => state.hierarchy);

    if (!task) {
        return (
            <div className="p-6">
                <h3 className="text-base font-semibold text-slate-900">Select a backlog task</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    Choose a task from the overview to inspect its targets, involved modules, and affected standards.
                </p>
            </div>
        );
    }

    const description = splitTaskDescription(task.description);
    return (
        <div className="p-6 flex flex-col gap-5">
            <header className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-slate-900 leading-snug">{task.title}</h3>
                <StatusBadge badge={taskBadges[task.type]} />
            </header>
            <section className="space-y-4">
                <p className="text-xs text-slate-700 leading-relaxed">{description.summary}</p>
                {description.details.length > 0 && (
                    <div className="space-y-3">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600">{description.detailLabel}</h4>
                        <div className="space-y-3">
                            {description.details.map(detail => (
                                <div key={`${detail.id}-${detail.description}`} className="border-l-2 border-brand pl-3">
                                    <div className="break-words font-mono text-xs font-semibold leading-relaxed text-slate-800">{detail.id}</div>
                                    {detail.description && (
                                        <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{detail.description}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </section>
            {task.implementation && (
                <section className="space-y-3 border-t border-slate-200/80 pt-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600">Involved modules</h4>
                    <ModuleImplementationList label="Generators" modules={task.implementation.generators}/>
                    <ModuleImplementationList label="Views" modules={task.implementation.views}/>
                </section>
            )}
            {task.ontology && (
                <section className="space-y-3 border-t border-slate-200/80 pt-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600">Ontology changes</h4>
                    <OntologyDetails ontology={task.ontology} />
                </section>
            )}
            <section className="border-t border-slate-200/80 pt-4 text-xs">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600">Affected standards</h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {task.standards.map(id => {
                        const item = hierarchy?.standard === 'kmk' && hierarchy.nodes[id];
                        return item ? (
                            <div key={id} className="w-full rounded-lg bg-canvas p-3 leading-5">
                                <span className="font-mono font-medium text-brand">
                                    {item.applicability.stage} {item.notation} {item.applicability.alternative}
                                </span>
                                <p>{item.description}</p>
                                <p className="font-mono text-[11px] text-muted">{id}</p>
                            </div>
                        ) : <span key={id} className="px-2 py-0.5 bg-slate-50 border border-slate-200 rounded font-mono text-[11px] text-slate-600">{id}</span>;
                    })}
                </div>
            </section>
        </div>
    );
}
