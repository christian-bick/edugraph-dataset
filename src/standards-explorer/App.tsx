import {useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode} from 'react';
import {Details} from './Details.tsx';
import {ExplorerViewProvider} from './ExplorerView.tsx';
import {Header} from './Header.tsx';
import {Icon} from './Icon.tsx';
import {Navigation} from './Navigation.tsx';
import {Overview} from './Overview.tsx';
import {Results} from './Results.tsx';
import {isLocalExplorerHost, useExplorerStore} from './store.ts';

const wide = window.matchMedia('(min-width: 64rem)');
function subscribeWidth(notify: () => void) {
    wide.addEventListener('change', notify);
    return () => wide.removeEventListener('change', notify);
}

function Drawer({label, children, close, details = false}: {
    label: string; children: ReactNode; close: () => void; details?: boolean;
}) {
    const ref = useRef<HTMLDialogElement>(null);
    // Close before React removes the dialog so the browser restores the opener's focus.
    useLayoutEffect(() => {
        const dialog = ref.current!;
        dialog.showModal();
        return () => dialog.close();
    }, []);
    return (
        <dialog ref={ref} aria-label={label}
            onCancel={event => { if (event.target === event.currentTarget) close(); }}
            onClick={event => { if (event.target === event.currentTarget) close(); }}
            className={`h-dvh max-h-dvh max-w-full bg-surface text-ink shadow-xl backdrop:bg-slate-950/40 ${details ? 'ml-auto w-full sm:max-w-lg' : 'w-[min(90vw,360px)]'}`}>
            <div className="flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-line px-5 py-3">
                    {details ? (
                        <button className="flex items-center gap-2 py-1 text-sm font-semibold text-brand" onClick={close}>
                            <Icon name="arrow-left"/> Back to results
                        </button>
                    ) : (
                        <>
                            <h2 className="font-semibold">{label}</h2>
                            <button className="icon-button" aria-label="Close panel" onClick={close}><Icon name="xmark"/></button>
                        </>
                    )}
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [overflow-wrap:anywhere]">{children}</div>
                {!details && <button className="m-4 rounded-lg bg-brand py-3 text-sm font-semibold text-white" onClick={close}>Show results</button>}
            </div>
        </dialog>
    );
}

function Inspector({desktop}: {desktop: boolean}) {
    const selection = useExplorerStore(state => state.activeTab === 'explorer' ? state.activeStandardId : state.activeTaskId);
    const task = useExplorerStore(state => state.activeTab === 'backlog');
    const activeGrade = useExplorerStore(state => state.activeGrade);
    const search = useExplorerStore(state => state.searchActive);
    const close = useExplorerStore(state => state.closeDetails);
    const label = task ? 'Task details' : 'Standard details';
    const panel = useRef<HTMLElement>(null);

    useLayoutEffect(() => {
        panel.current?.scrollTo(0, 0);
    }, [activeGrade, search, selection]);

    useEffect(() => {
        if (!desktop || !selection) return;
        const dismiss = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !(event.target instanceof HTMLInputElement)
                && !(event.target instanceof HTMLSelectElement) && !document.querySelector('dialog[open]')) {
                close();
            }
        };
        document.addEventListener('keydown', dismiss);
        return () => document.removeEventListener('keydown', dismiss);
    }, [desktop, selection, close]);

    if (!desktop) return selection && (
        <Drawer label={label} close={close} details><Details key={selection}/></Drawer>
    );
    return (
        <aside ref={panel} aria-label={selection ? label : 'Coverage overview'}
            className="overflow-y-auto overscroll-contain border-l border-line bg-surface [overflow-wrap:anywhere]">
            {selection ? (
                <>
                    <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-5 py-3">
                        <h2 className="font-semibold">{label}</h2>
                        <button className="icon-button" aria-label="Close details" onClick={close}><Icon name="xmark" size={18}/></button>
                    </div>
                    <Details key={selection}/>
                </>
            ) : <Overview/>}
        </aside>
    );
}

function Unavailable() {
    const standard = useExplorerStore(state => state.standard);
    const dimension = useExplorerStore(state => state.dimension);
    const show = useExplorerStore(state => state.setStandard);
    const hasContent = useExplorerStore(state => state.catalog?.bundles.some(
        entry => entry.standard === standard && entry.dimension === 'content') ?? standard === 'ccss');
    const latest = useExplorerStore(state => state.dataView === 'latest');
    const setView = useExplorerStore(state => state.setDataView);
    const refresh = useExplorerStore(state => state.refreshLocalSnapshot);
    const local = isLocalExplorerHost();
    const offerContent = dimension !== 'content' && hasContent;
    return (
        <div className="max-w-sm">
            <h2 className="text-xl font-semibold">{standard.toUpperCase()} {dimension} is unavailable here</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
                {offerContent ? 'This snapshot includes the Content dimension for the selected standard.'
                    : latest ? 'The current dataset release does not include this selection. Switch to Preview to explore the latest coverage.'
                    : local ? 'Refresh the local snapshot to include the latest standards.'
                        : 'This preview does not include the selected standard and dimension. Choose a different standard above.'}
            </p>
            {(offerContent || latest || local) && <button className="mt-5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white"
                onClick={() => void (offerContent ? show(standard, 'content') : local ? refresh() : setView('preview'))}>
                {offerContent ? 'Show Content' : local ? 'Refresh local data' : 'Switch to Preview'}
            </button>}
        </div>
    );
}

function Workspace({desktop}: {desktop: boolean}) {
    const data = useExplorerStore(state => state.coverageData);
    const loading = useExplorerStore(state => state.loading);
    const error = useExplorerStore(state => state.error);
    const retry = useExplorerStore(state => state.loadData);
    const unavailable = useExplorerStore(state => state.unavailable);
    const available = useExplorerStore(state => state.localSnapshotAvailable);
    const refresh = useExplorerStore(state => state.refreshLocalSnapshot);
    if (!data) {
        const needsSnapshot = isLocalExplorerHost() && !available && !loading;
        return (
            <main className="grid min-h-0 flex-1 place-content-center overflow-auto p-6 text-center [overflow-wrap:anywhere]">
                {unavailable && !loading ? <Unavailable/> : needsSnapshot ? (
                    <div className="max-w-sm">
                        <h2 className="text-xl font-semibold">Create a local snapshot</h2>
                        <p className="my-4 text-sm leading-6 text-muted">Refresh after generating samples or editing standards to preview your latest work.</p>
                        <button className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white" onClick={() => void refresh()}>Refresh local data</button>
                    </div>
                ) : error ? (
                    <div role="alert" className="text-sm">Unable to load standards. {error}
                        <button className="ml-2 font-semibold text-brand underline" onClick={() => void retry()}>Retry</button>
                    </div>
                ) : <p role="status" className="text-sm text-muted">Loading standards…</p>}
            </main>
        );
    }
    return (
        <div className="workspace">
            {desktop && <div className="overflow-y-auto border-r border-line bg-surface"><Navigation/></div>}
            <Results/>
            <Inspector desktop={desktop}/>
        </div>
    );
}

function Notices() {
    const sampleError = useExplorerStore(state => state.assetIndexError);
    const retry = useExplorerStore(state => state.loadAssetIndex);
    const refreshing = useExplorerStore(state => state.localSnapshotRefreshing);
    const progress = useExplorerStore(state => state.localSnapshotProgress);
    const localError = useExplorerStore(state => state.localSnapshotError);
    return (
        <>
            {sampleError && <div role="alert" className="bg-amber-50 px-4 py-2 text-sm text-amber-900">
                Samples unavailable. <button className="font-semibold underline" onClick={() => void retry()}>Retry samples</button>
            </div>}
            {localError && <div role="alert" className="bg-rose-50 p-3 text-sm text-rose-800">{localError}</div>}
            {refreshing && <div role="status" className="bg-brand-soft px-4 py-2 text-sm text-brand">{progress || 'Refreshing local data…'}</div>}
        </>
    );
}

export function App() {
    const initialize = useExplorerStore(state => state.initialize);
    const ready = useExplorerStore(state => !!state.coverageData);
    const desktop = useSyncExternalStore(subscribeWidth, () => wide.matches);
    const [drawer, setDrawer] = useState<'Filters' | 'Overview' | null>(null);
    useEffect(() => { void initialize(); }, [initialize]);
    useEffect(() => { if (desktop || !ready) setDrawer(null); }, [desktop, ready]);
    return (
        <div className="flex h-dvh flex-col overflow-hidden bg-canvas text-ink">
            <ExplorerViewProvider>
                <Header openFilters={() => setDrawer('Filters')} openOverview={() => setDrawer('Overview')}/>
                <Notices/>
                <Workspace desktop={desktop}/>
                {drawer && !desktop && ready && (
                    <Drawer label={drawer} close={() => setDrawer(null)}>
                        {drawer === 'Filters' ? <Navigation/> : <Overview/>}
                    </Drawer>
                )}
            </ExplorerViewProvider>
        </div>
    );
}
