import type {ReactNode} from 'react';
import {Icon, type IconName} from './Icon.tsx';
import {getCoverageKind, getScopeKind, getSearchCoverageKind, type CoverageKind, type CoverageModule} from './model.ts';
import {selectCoverageAssetIndex, useExplorerStore} from './store.ts';
import type {StandardCoverage, TaskType} from './types.ts';

type Badge = {label: string; icon: IconName; color: string};

const statuses = {
    analysis: {label: 'Analysis', icon: 'magnifying-glass', color: 'bg-sky-50 text-sky-800'},
    beyond: {label: 'Beyond scope', icon: 'ban', color: 'bg-violet-50 text-violet-800'},
    ontology: {label: 'Ontology', icon: 'circle-xmark', color: 'bg-rose-50 text-rose-800'},
    partial: {label: 'Partially covered', icon: 'circle-half-stroke', color: 'bg-orange-50 text-orange-800'},
    implementation: {label: 'Implementation', icon: 'triangle-exclamation', color: 'bg-orange-50 text-orange-800'},
    released: {label: 'Released', icon: 'circle-check', color: 'bg-success-soft text-success'},
    found: {label: 'Samples found', icon: 'circle-check', color: 'bg-success-soft text-success'},
    ready: {label: 'Ready', icon: 'hourglass-half', color: 'bg-success-soft text-success'},
    scope: {label: 'Partially in scope', icon: 'circle-half-stroke', color: 'bg-violet-50 text-violet-800'},
    pending: {label: 'Checking samples', icon: 'hourglass-half', color: 'bg-slate-100 text-muted'},
    unavailable: {label: 'Samples unavailable', icon: 'info', color: 'bg-amber-50 text-amber-900'},
} satisfies Record<CoverageKind | 'found' | 'scope' | 'pending' | 'unavailable', Badge>;

export const taskBadges = {
    DATASET_ENRICHMENT: statuses.implementation,
    ONTOLOGY_EXTENSION: statuses.ontology,
    ANALYSIS: statuses.analysis,
} satisfies Record<TaskType, Badge>;

export function SubjectLabel({notation, title, children}: {notation: string; title: string; children?: ReactNode}) {
    // Some domain titles append a scope note. The results heading keeps the full text.
    const [name] = title.split(': ', 1);
    return (
        <>
            <span className="subject-code">{notation}</span>
            <span className="flex items-baseline justify-between gap-2">
                <span className="wrap-anywhere" title={name === title ? undefined : title}>{name}</span>
                {children}
            </span>
        </>
    );
}

export function StatusBadge({badge}: {badge: Badge}) {
    return (
        <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] leading-4 font-semibold ${badge.color}`}>
            <Icon name={badge.icon} size={14} />{badge.label}
        </span>
    );
}

export function CoverageBadges({coverage, search = false}: {coverage: StandardCoverage; search?: boolean}) {
    const index = useExplorerStore(selectCoverageAssetIndex);
    const unavailable = useExplorerStore(state => !!state.assetIndexError);
    const kmkPreview = useExplorerStore(state => state.standard === 'kmk' && state.dataView === 'preview');
    const kind = search ? getSearchCoverageKind(coverage, index) : getCoverageKind(coverage, index);
    const status = kind === 'ready' && !index ? (unavailable ? 'unavailable' : 'pending')
        : kind === 'released' && kmkPreview ? 'found' : kind;
    return (
        <span className="flex flex-wrap gap-1">
            <StatusBadge badge={statuses[status]} />
            {getScopeKind(coverage) === 'partially-in-scope' && <StatusBadge badge={statuses.scope} />}
        </span>
    );
}

export function CoverageModuleBadges({modules}: {modules: CoverageModule[]}) {
    return modules.map(({kind, name}) => (
        <span key={kind + name} title={kind === 'generator' ? 'Generator' : 'View'}
            className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-line bg-canvas px-2 py-1 font-mono text-xs text-muted">
            <Icon name={kind === 'generator' ? 'gear' : 'eye'} size={14} />
            <span className="sr-only">{kind} </span>{name}
        </span>
    ));
}

function labelColor(coverage: StandardCoverage, label: string) {
    if (coverage.matched_areas.includes(label)) return 'bg-amber-50 text-amber-900';
    if (coverage.matched_scopes.includes(label)) return 'bg-success-soft text-success';
    if (coverage.matched_abilities.includes(label)) return 'bg-sky-50 text-sky-900';
    return 'bg-slate-100 text-ink';
}

export function ConceptBadges({coverage, labels, emptyText}: {
    coverage: StandardCoverage; labels: string[]; emptyText: string;
}) {
    if (!labels.length) return <span className="text-xs text-muted">{emptyText}</span>;
    return labels.map(label => (
        <span key={label} title={label} className={`rounded-md px-2 py-1 font-mono text-[11px] font-medium ${labelColor(coverage, label)}`}>
            {label.split('/').at(-1)}
        </span>
    ));
}
