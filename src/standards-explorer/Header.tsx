import {CoverageRing} from './CoverageRing.tsx';
import {useExplorerView} from './ExplorerView.tsx';
import {StandardPicker} from './StandardPicker.tsx';
import {Icon} from './Icon.tsx';
import {isLocalExplorerHost, useExplorerStore} from './store.ts';

function OverallCoverage() {
    const {matched, total} = useExplorerView().targets;
    return (
        <span className="ml-2 flex shrink-0 items-center gap-1 whitespace-nowrap" title={`${matched} of ${total} targets matched overall`}>
            <CoverageRing compact covered={matched} total={total}/>
            <span className="text-[13px] text-muted max-sm:sr-only"><span className="max-xl:sr-only">overall </span>target coverage</span>
        </span>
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
        <div className="ml-auto flex shrink-0 items-center gap-2.5 max-[23rem]:gap-1">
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
        <header className="flex flex-wrap items-center gap-3 border-b border-line bg-surface px-4 py-3 max-[23rem]:gap-2 max-[23rem]:px-2 lg:flex-nowrap lg:px-6 lg:py-4">
            <h1 className="flex items-center gap-2.5 text-lg font-bold tracking-tight lg:mr-2 lg:border-r lg:border-line lg:pr-5">
                <img src="/favicon.png" alt="" width="24" height="24"/>
                <span>EduGraph <span className="hidden font-medium text-muted sm:inline">Coverage</span></span>
            </h1>
            <div className="order-last flex w-full items-center gap-1.5 lg:order-none lg:w-auto">
                <StandardPicker/>
                {ready && <OverallCoverage/>}
                <button className="icon-button ml-auto lg:hidden" disabled={!ready} aria-label="Open filters" aria-haspopup="dialog" onClick={openFilters}>
                    <Icon name="filter" size={19}/>
                </button>
                <button className="icon-button lg:hidden" disabled={!ready} aria-label="Dataset coverage" aria-haspopup="dialog" onClick={openOverview}>
                    <Icon name="layers" size={20}/>
                </button>
            </div>
            <Sources/>
        </header>
    );
}
