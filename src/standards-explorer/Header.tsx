import {useEffect, useRef} from 'react';
import {Icon} from './Icon.tsx';
import {isLocalExplorerHost, useExplorerStore} from './store.ts';
import type {StandardKey, StandardsDimension} from '../types/standards.ts';

function StandardPicker() {
    const standard = useExplorerStore(state => state.standard);
    const dimension = useExplorerStore(state => state.dimension);
    const select = useExplorerStore(state => state.setStandard);
    const bundles = useExplorerStore(state => state.catalog?.bundles) ?? [];
    // Both choices stay reachable on older releases that predate the catalog.
    const names = {ccss: 'Common Core State Standards', kmk: 'Bildungsstandards der KMK'};
    for (const entry of bundles) names[entry.standard] = entry.displayName;
    const dimensions = bundles.filter(entry => entry.standard === standard);
    return (
        <>
            <select className="picker font-semibold text-brand" aria-label="Standard" title={names[standard]}
                value={standard} onChange={event => void select(event.target.value as StandardKey)}>
                {(Object.keys(names) as StandardKey[]).map(key =>
                    <option key={key} value={key} title={names[key]}>{key.toUpperCase()}</option>)}
            </select>
            {dimensions.length > 1 && <select className="picker capitalize" aria-label="Dimension" value={dimension}
                onChange={event => void select(standard, event.target.value as StandardsDimension)}>
                {dimensions.map(entry => <option key={entry.dimension} value={entry.dimension}>{entry.dimension}</option>)}
            </select>}
        </>
    );
}

function Search() {
    const input = useRef<HTMLInputElement>(null);
    const query = useExplorerStore(state => state.searchQuery);
    const setQuery = useExplorerStore(state => state.setSearchQuery);
    const kmk = useExplorerStore(state => state.standard === 'kmk');
    const ready = useExplorerStore(state => !!state.coverageData);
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
        <div className="flex h-10 items-center gap-2.5 rounded-lg border border-line bg-canvas px-3 text-muted focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15 max-[23rem]:px-2">
            <Icon name="search" size={17} className="max-[23rem]:hidden"/>
            <input ref={input} disabled={!ready} aria-label={kmk ? 'Search all stages by notation, ID or description' : 'Search all grades by standard ID or description'}
                value={query} onChange={event => setQuery(event.target.value)}
                onKeyDown={event => {
                    if (event.key === 'Escape') setQuery('');
                }}
                className="min-w-0 flex-1 text-[13px] text-ink outline-none placeholder:text-muted"
                placeholder={kmk ? 'Search all stages' : 'Search all grades'} />
            {query ? (
                <button aria-label="Clear search" onClick={() => {setQuery(''); input.current?.focus();}}>
                    <Icon name="xmark" size={18}/>
                </button>
            ) : <kbd className="hidden rounded border border-line bg-surface px-1.5 font-mono text-xs sm:block">/</kbd>}
        </div>
    );
}

function Sources() {
    const released = useExplorerStore(state => state.releasedAssetIndex);
    const source = useExplorerStore(state => state.assetSource);
    const dataView = useExplorerStore(state => state.dataView);
    const available = useExplorerStore(state => state.localSnapshotAvailable);
    const refreshing = useExplorerStore(state => state.localSnapshotRefreshing);
    const generatedAt = useExplorerStore(state => state.localSnapshotGeneratedAt);
    const count = useExplorerStore(state => state.localSnapshotAssetCount);
    const refresh = useExplorerStore(state => state.refreshLocalSnapshot);
    const setSource = useExplorerStore(state => state.setAssetSource);
    const setView = useExplorerStore(state => state.setDataView);
    const local = isLocalExplorerHost();

    return (
        <div className="flex shrink-0 items-center gap-2.5 max-[23rem]:gap-1">
            {source === 'released' && released &&
                <span className="explorer-data-ref hidden font-mono text-xs text-muted md:block" title="Released dataset">
                    {released.dataset.revision}
                </span>}
            {local && available && (
                <button aria-label="Refresh local data" disabled={refreshing} onClick={() => void refresh()}
                    title={`Refresh local snapshot · ${generatedAt} · ${count} images`} className="icon-button">
                    <Icon name="arrows-rotate" size={16} className={refreshing ? 'animate-spin' : ''}/>
                </button>
            )}
            <div className="flex rounded-lg border border-line bg-canvas p-0.5" role="group"
                aria-label={local ? 'Sample image source' : 'Coverage snapshot'}>
                {local ? (['released', 'local'] as const).map(value => (
                    <button className="source-button" key={value} aria-pressed={value === source}
                        disabled={value === 'local' && !available} onClick={() => void setSource(value)}>
                        {value === 'released' ? 'Released' : 'Local'}
                    </button>
                )) : (['latest', 'preview'] as const).map(value => (
                    <button className="source-button" key={value} aria-pressed={value === dataView} onClick={() => void setView(value)}>
                        {value === 'latest' ? 'Release' : 'Preview'}
                    </button>
                ))}
            </div>
        </div>
    );
}

export function Header({openFilters, openOverview}: {openFilters: () => void; openOverview: () => void}) {
    const ready = useExplorerStore(state => !!state.coverageData);
    return (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 max-[23rem]:gap-2 max-[23rem]:px-2 lg:flex-nowrap lg:px-6 lg:py-4">
            <h1 className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
                <img src="/favicon.png" alt="" width="24" height="24"/>
                <span>EduGraph <span className="hidden font-medium text-muted sm:inline">Coverage</span></span>
            </h1>
            <div className="order-last flex w-full items-center gap-1.5 max-[23rem]:gap-1 sm:gap-2 lg:order-none lg:w-[44%] lg:max-w-2xl">
                <button className="icon-button lg:hidden" disabled={!ready} aria-label="Open filters" aria-haspopup="dialog" onClick={openFilters}>
                    <Icon name="filter" size={19}/>
                </button>
                <StandardPicker/>
                <div className="min-w-0 flex-1"><Search /></div>
                <button className="icon-button lg:hidden" disabled={!ready} aria-label="Dataset coverage" aria-haspopup="dialog" onClick={openOverview}>
                    <Icon name="layers" size={20}/>
                </button>
            </div>
            <Sources/>
        </header>
    );
}
