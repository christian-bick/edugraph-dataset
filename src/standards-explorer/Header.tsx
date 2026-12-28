import {useEffect, useRef} from 'react';
import {Icon} from './Icon.tsx';
import {isLocalExplorerHost, useExplorerStore} from './store.ts';

function Search() {
    const input = useRef<HTMLInputElement>(null);
    const query = useExplorerStore(state => state.searchQuery);
    const setQuery = useExplorerStore(state => state.setSearchQuery);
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
        <div className="flex h-10 items-center gap-2.5 rounded-lg border border-line bg-canvas px-3 text-muted focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
            <Icon name="search" size={17} />
            <input ref={input} aria-label="Search all grades by standard ID or description"
                value={query} onChange={event => setQuery(event.target.value)}
                onKeyDown={event => {
                    if (event.key === 'Escape') setQuery('');
                }}
                className="min-w-0 flex-1 text-[13px] text-ink outline-none placeholder:text-muted"
                placeholder="Search all grades" />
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
        <div className="flex shrink-0 items-center gap-2.5">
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
    return (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 lg:flex-nowrap lg:px-6 lg:py-4">
            <h1 className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
                <img src="/favicon.png" alt="" width="24" height="24"/>
                <span>EduGraph <span className="hidden font-medium text-muted sm:inline">Coverage</span></span>
            </h1>
            <div className="order-last flex w-full items-center gap-2 lg:order-none lg:w-[38%] lg:max-w-xl">
                <button className="icon-button lg:hidden" aria-label="Open filters" aria-haspopup="dialog" onClick={openFilters}>
                    <Icon name="filter" size={19}/>
                </button>
                <div className="min-w-0 flex-1"><Search /></div>
                <button className="icon-button lg:hidden" aria-label="Dataset coverage" aria-haspopup="dialog" onClick={openOverview}>
                    <Icon name="layers" size={20}/>
                </button>
            </div>
            <Sources/>
        </header>
    );
}
