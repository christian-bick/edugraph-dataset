import { create } from 'zustand';
import { isAssetIndex, type AssetIndex } from '../lib/asset-index-reader.ts';
import type {
    CoverageData,
    ExplorerCoverageManifest,
    AssetSource,
    DataView,
    MainTab,
    StandardsTreeData,
    TaskType,
} from './types.ts';

interface ExplorerStore {
    standardsMap: StandardsTreeData['standardsMap'];
    gradesTree: StandardsTreeData['tree'];
    coverageData: CoverageData | null;
    coverageManifest: ExplorerCoverageManifest | null;
    assetIndex: AssetIndex | null;
    releasedAssetIndex: AssetIndex | null;
    assetIndexLoading: boolean;
    assetIndexError: string | null;
    dataView: DataView;
    assetSource: AssetSource;
    assetIndexSource: AssetSource | null;
    localSnapshotAvailable: boolean;
    localSnapshotRefreshing: boolean;
    localSnapshotProgress: string | null;
    localSnapshotGeneratedAt: string | null;
    localSnapshotAssetCount: number;
    localSnapshotError: string | null;
    loading: boolean;
    error: string | null;
    activeGrade: string;
    activeDomain: string | null;
    activeStandardId: string | null;
    activeTab: MainTab;
    activeTaskType: TaskType | null;
    activeTaskId: string | null;
    searchQuery: string;
    searchActive: boolean;
    initialize: () => Promise<void>;
    loadData: (dataView?: DataView) => Promise<void>;
    loadReleasedAssetIndex: () => Promise<void>;
    loadAssetIndex: (assetSource?: AssetSource) => Promise<void>;
    loadLocalSnapshotStatus: () => Promise<boolean>;
    refreshLocalSnapshot: () => Promise<void>;
    setAssetSource: (source: AssetSource) => Promise<void>;
    setDataView: (dataView: DataView) => Promise<void>;
    setActiveGrade: (grade: string) => void;
    toggleDomain: (domain: string) => void;
    setActiveStandard: (standardId: string) => void;
    setActiveTab: (tab: MainTab) => void;
    toggleTaskType: (taskType: TaskType) => void;
    setActiveTask: (taskId: string) => void;
    closeDetails: () => void;
    setSearchQuery: (query: string) => void;
}

export const selectCoverageAssetIndex = (
    state: Pick<ExplorerStore, 'assetIndex' | 'assetIndexSource' | 'assetSource'>,
): AssetIndex | null => state.assetIndexSource === state.assetSource ? state.assetIndex : null;

const fetchJson = async <T,>(url: string, init?: RequestInit): Promise<T> => {
    const response = await fetch(url, import.meta.env.DEV
        ? {cache: 'no-store', ...init}
        : init);
    if (!response.ok) throw new Error(`Request failed (${response.status}): ${url}`);
    return response.json() as Promise<T>;
};

interface LocalSnapshotRefreshResult {
    generated_at: string;
    asset_count: number;
}

type LocalSnapshotRefreshEvent =
    | {type: 'progress'; message: string}
    | ({type: 'result'} & LocalSnapshotRefreshResult)
    | {type: 'error'; message: string};

const refreshLocalSnapshotData = async (
    onProgress: (message: string) => void,
): Promise<LocalSnapshotRefreshResult> => {
    const response = await fetch('/__edugraph/local-snapshot/refresh', import.meta.env.DEV
        ? {cache: 'no-store', method: 'POST'}
        : {method: 'POST'});
    if (!response.ok) throw new Error(`Request failed (${response.status}): /__edugraph/local-snapshot/refresh`);
    if (!response.body) throw new Error('Local snapshot refresh returned no progress stream.');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let result: LocalSnapshotRefreshResult | null = null;

    const consumeLine = (line: string): void => {
        if (!line.trim()) return;
        const event = JSON.parse(line) as LocalSnapshotRefreshEvent;
        if (event.type === 'progress') onProgress(event.message);
        else if (event.type === 'result') result = event;
        else if (event.type === 'error') throw new Error(event.message);
        else throw new Error('Local snapshot refresh returned an unknown event.');
    };

    while (true) {
        const {done, value} = await reader.read();
        buffer += decoder.decode(value, {stream: !done});
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';
        lines.forEach(consumeLine);
        if (done) break;
    }
    consumeLine(buffer);
    if (!result) throw new Error('Local snapshot refresh completed without a result.');
    return result;
};

const coveragePath = (dataView: DataView, fileName: string) => `/coverage/${dataView}/${fileName}`;

const assetIndexPath = (assetSource: AssetSource) => assetSource === 'local'
    ? '/dataset/local-asset-index.json'
    : '/dataset/asset-index.json';

export const isLocalExplorerHost = (): boolean => {
    if (typeof window === 'undefined') return false;
    return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
};

const initialAssetSource = (): AssetSource => {
    if (typeof window === 'undefined') return 'released';
    const params = new URLSearchParams(window.location.search);
    return isLocalExplorerHost() && params.get('assets') === 'local' ? 'local' : 'released';
};

const initialDataView = (): DataView => {
    if (typeof window === 'undefined' || isLocalExplorerHost()) return 'preview';
    return new URLSearchParams(window.location.search).get('view') === 'preview'
        ? 'preview'
        : 'latest';
};

const syncExplorerUrl = (dataView: DataView, assetSource: AssetSource) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (isLocalExplorerHost()) {
        url.searchParams.delete('view');
        if (assetSource === 'local') url.searchParams.set('assets', 'local');
        else url.searchParams.delete('assets');
    } else {
        url.searchParams.delete('assets');
        if (dataView === 'preview') url.searchParams.set('view', 'preview');
        else url.searchParams.delete('view');
    }
    window.history.replaceState(null, '', url);
};

const startingAssetSource = initialAssetSource();
const startingDataView = initialDataView();

/** Join concurrent reads. A superseded response cannot publish or clear its replacement. */
function sharedRead<T>() {
    let pending: Promise<T> | undefined;
    return {
        run(read: (current: () => boolean) => Promise<T>): Promise<T> {
            if (pending) return pending;
            const current = (): boolean => pending === request;
            const request: Promise<T> = read(current).finally(() => {
                if (current()) pending = undefined;
            });
            pending = request;
            return request;
        },
        invalidate() {
            pending = undefined;
        },
    };
}

const coverageRead = sharedRead<void>();
const statusRead = sharedRead<boolean>();
const assetReads = {released: sharedRead<void>(), local: sharedRead<void>()};

export const useExplorerStore = create<ExplorerStore>((set, get) => ({
    standardsMap: {},
    gradesTree: {},
    coverageData: null,
    coverageManifest: null,
    assetIndex: null,
    releasedAssetIndex: null,
    assetIndexLoading: false,
    assetIndexError: null,
    dataView: startingDataView,
    assetSource: startingAssetSource,
    assetIndexSource: null,
    localSnapshotAvailable: false,
    localSnapshotRefreshing: false,
    localSnapshotProgress: null,
    localSnapshotGeneratedAt: null,
    localSnapshotAssetCount: 0,
    localSnapshotError: null,
    loading: true,
    error: null,
    activeGrade: 'Kindergarten',
    activeDomain: null,
    activeStandardId: null,
    activeTab: 'explorer',
    activeTaskType: null,
    activeTaskId: null,
    searchQuery: '',
    searchActive: false,
    initialize: async () => {
        const released = get().loadReleasedAssetIndex();
        if (isLocalExplorerHost() && !await get().loadLocalSnapshotStatus()) return;
        // A slow publication server must never delay the local working-tree preview.
        await Promise.all([
            get().loadData(),
            get().assetSource === 'local' ? get().loadAssetIndex('local') : released,
        ]);
    },
    loadData: requestedDataView => {
        const dataView = isLocalExplorerHost() ? 'preview' : requestedDataView ?? get().dataView;
        if (get().dataView !== dataView) coverageRead.invalidate();
        return coverageRead.run(async current => {
            syncExplorerUrl(dataView, get().assetSource);
            set({
                dataView,
                loading: true,
                error: null,
                standardsMap: {},
                gradesTree: {},
                coverageData: null,
                coverageManifest: null,
            });
            try {
                const [treeData, coverageData, coverageManifest] = await Promise.all([
                    fetchJson<StandardsTreeData>(coveragePath(dataView, 'ccss-tree.json')),
                    fetchJson<CoverageData>(coveragePath(dataView, 'ccss-coverage.json')),
                    fetchJson<ExplorerCoverageManifest>(coveragePath(dataView, 'coverage-manifest.json')),
                ]);
                if (!current()) return;
                const supportedSchema = coverageManifest.schema_version === 4
                    || (dataView === 'latest' && coverageManifest.schema_version === 2);
                if (!supportedSchema) {
                    throw new Error(`Unsupported coverage schema: ${coverageManifest.schema_version}`);
                }
                if (coverageManifest.channel !== dataView) {
                    throw new Error(`Expected ${dataView} coverage data, received ${coverageManifest.channel}.`);
                }
                set({
                    standardsMap: treeData.standardsMap,
                    gradesTree: treeData.tree,
                    coverageData,
                    coverageManifest,
                    loading: false,
                });
            } catch (error) {
                if (!current()) return;
                set({
                    error: error instanceof Error ? error.message : 'Failed to load explorer data.',
                    loading: false,
                });
            }
        });
    },
    loadReleasedAssetIndex: () => get().loadAssetIndex('released'),
    loadAssetIndex: async (source = get().assetSource) => {
        const active = () => get().assetSource === source;
        if (source === 'local' && !active()) return;
        if (active() && selectCoverageAssetIndex(get())) return;
        const released = get().releasedAssetIndex;
        if (source === 'released' && released) {
            if (active()) set({
                assetIndex: released,
                assetIndexSource: source,
                assetIndexLoading: false,
                assetIndexError: null,
            });
            return;
        }
        if (active()) set({assetIndexLoading: true, assetIndexError: null});
        return assetReads[source].run(async current => {
            try {
                const index = await fetchJson<unknown>(assetIndexPath(source));
                if (!current()) return;
                if (!isAssetIndex(index)) throw new Error('Unsupported or malformed asset-index schema.');
                set({
                    ...(source === 'released' ? {releasedAssetIndex: index} : {}),
                    ...(active() ? {
                        assetIndex: index,
                        assetIndexSource: source,
                        assetIndexLoading: false,
                        assetIndexError: null,
                    } : {}),
                });
            } catch (error) {
                if (!current() || !active()) return;
                set({
                    assetIndexError: error instanceof Error ? error.message : 'Failed to load samples.',
                    assetIndexLoading: false,
                });
            }
        });
    },
    loadLocalSnapshotStatus: async () => {
        if (!isLocalExplorerHost()) return true;
        return statusRead.run(async current => {
            try {
                const status = await fetchJson<{
                    available: boolean;
                    generated_at?: string;
                    asset_count?: number;
                }>('/__edugraph/local-snapshot/status');
                if (!current()) return false;
                set({
                    localSnapshotAvailable: status.available,
                    localSnapshotGeneratedAt: status.generated_at ?? null,
                    localSnapshotAssetCount: status.asset_count ?? 0,
                    localSnapshotError: null,
                    ...(!status.available ? {loading: false} : {}),
                });
                return status.available;
            } catch (error) {
                if (!current()) return false;
                set({
                    localSnapshotAvailable: false,
                    localSnapshotError: error instanceof Error
                        ? error.message
                        : 'Failed to inspect local explorer data.',
                    loading: false,
                });
                return false;
            }
        });
    },
    refreshLocalSnapshot: async () => {
        if (!isLocalExplorerHost() || get().localSnapshotRefreshing) return;
        set({
            localSnapshotRefreshing: true,
            localSnapshotProgress: null,
            localSnapshotError: null,
            loading: true,
        });
        try {
            const status = await refreshLocalSnapshotData(message => set({
                localSnapshotProgress: message,
            }));
            // These URLs now name a new snapshot, even if the source and view stayed the same.
            statusRead.invalidate();
            coverageRead.invalidate();
            assetReads.local.invalidate();
            const usesLocalAssets = get().assetSource === 'local';
            set({
                localSnapshotAvailable: true,
                localSnapshotGeneratedAt: status.generated_at,
                localSnapshotAssetCount: status.asset_count,
                localSnapshotProgress: 'Loading refreshed explorer data…',
                ...(usesLocalAssets ? {assetIndex: null, assetIndexSource: null} : {}),
            });
            await Promise.all([
                get().loadData(),
                usesLocalAssets && get().loadAssetIndex('local'),
            ]);
            set({localSnapshotRefreshing: false});
        } catch (error) {
            set({
                localSnapshotRefreshing: false,
                localSnapshotError: error instanceof Error
                    ? error.message
                    : 'Failed to refresh local explorer data.',
                loading: false,
            });
        }
    },
    setAssetSource: async requestedSource => {
        const assetSource: AssetSource = requestedSource === 'local' && !isLocalExplorerHost()
            ? 'released'
            : requestedSource;
        syncExplorerUrl(get().dataView, assetSource);
        if (assetSource !== get().assetSource) {
            assetReads[get().assetSource].invalidate();
            set({assetSource, assetIndex: null, assetIndexSource: null, assetIndexError: null});
        }
        await get().loadAssetIndex(assetSource);
    },
    setDataView: async requestedDataView => {
        const dataView = isLocalExplorerHost() ? 'preview' : requestedDataView;
        if (dataView === get().dataView && get().coverageData) {
            syncExplorerUrl(dataView, get().assetSource);
            return;
        }
        await get().loadData(dataView);
    },
    setActiveGrade: grade => set({
        activeGrade: grade,
        activeDomain: null,
        activeStandardId: null,
        activeTaskId: null,
        searchActive: false,
        searchQuery: '',
    }),
    toggleDomain: domain => set({
        activeDomain: get().activeDomain === domain ? null : domain,
        activeStandardId: null,
        searchActive: false,
        searchQuery: '',
    }),
    setActiveStandard: standardId => set({ activeStandardId: standardId }),
    setActiveTab: tab => set({
        activeTab: tab,
        searchActive: false,
        searchQuery: '',
        ...(tab === 'explorer' ? {activeTaskId: null} : {activeStandardId: null}),
    }),
    toggleTaskType: taskType => set({
        activeTaskType: get().activeTaskType === taskType ? null : taskType,
        activeTaskId: null,
    }),
    setActiveTask: taskId => set({ activeTaskId: taskId }),
    closeDetails: () => set({activeStandardId: null, activeTaskId: null}),
    setSearchQuery: query => set({
        activeTab: 'explorer',
        activeStandardId: null,
        activeTaskId: null,
        searchQuery: query,
        searchActive: query.trim().length > 0,
    }),
}));
