import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {bundlePaths} from '../types/coverage-catalog.ts';
import {initialSelection, selectCoverageAssetIndex, useExplorerStore } from './store.ts';
import type { AssetIndex } from '../lib/asset-index-reader.ts';

const treeData = {
    tree: { Kindergarten: {} },
    standardsMap: {},
};

const coverageData = {
    metadata: {
        generated_at: '2026-08-10T00:00:00.000Z',
        ontology_version: 'v0.11.1',
        total_leaves_scanned: 0,
        spec_covered_count: 0,
        covered_count: 0,
        missing_generator_count: 0,
        missing_ontology_count: 0,
        analysis_needed_count: 0,
        beyond_scope_count: 0,
        fully_beyond_scope_count: 0,
    },
    coverage: {},
    tasks: [],
};

const assetIndex: AssetIndex = {
    schema_version: 1,
    generated_at: '2026-08-10T00:00:00.000Z',
    dataset: { repository: 'owner/dataset', revision: 'v1' },
    label_sets: [],
};

const jsonResponse = (data: unknown) => ({
    ok: true,
    json: async () => data,
}) as Response;

const previewManifest = {
    schema_version: 4,
    channel: 'preview',
    source_ref: 'main',
    source_sha: '07590c32396405e',
    generated_at: '2026-08-10T00:00:00.000Z',
    ontology_version: 'v0.11.1',
    core_input_key: 'a'.repeat(64),
    inputs: {
        schema_version: 3,
        producer_epoch: 'standards-coverage-v3',
        repository: {
            ref: 'main',
            sha: '07590c32396405e',
            content_sha256: 'b'.repeat(64),
        },
        standards: {
            path: 'public/coverage/ccss-tree.json',
            sha256: 'd'.repeat(64),
            bytes: 46,
        },
        ontology: {
            package: 'edugraph-ts',
            version: 'v0.11.1',
            dependency: 'https://example.test/edugraph-ts.tgz',
            resolved: 'https://example.test/edugraph-ts.tgz',
            integrity: 'sha512-exact',
            semantic_usage_sha256: 'e'.repeat(64),
        },
        selection: {
            standard: 'ccss', dimension: 'content',
            grade: null,
            exclude_high_school: false,
            known_assets_sha256: null,
        },
    },
};

const releaseManifest = {
    schema_version: 2,
    channel: 'latest',
    source_ref: 'v0.21.0-01',
    source_sha: '5489ebca38b05225d03996a728f16f577d0f2912',
    generated_at: '2026-08-10T00:00:00.000Z',
    ontology_version: 'v0.11.1',
};

function useLocalHost() {
    vi.stubGlobal('window', {
        location: new URL('http://localhost:5173/?assets=local'),
        history: {replaceState: vi.fn()},
    });
    useExplorerStore.setState({assetSource: 'local', dataView: 'preview'});
}

const missing = {ok: false, status: 404} as Response;
const ccss = bundlePaths('ccss', '1'.repeat(64));
const kmk = bundlePaths('kmk', '2'.repeat(64));
const previewCatalog = {
    ...previewManifest, schema_version: 1,
    bundles: [
        {standard: 'ccss', dimension: 'content', displayName: 'CCSS', core_input_key: previewManifest.core_input_key,
            version: '1'.repeat(64), ...ccss},
        {standard: 'kmk', dimension: 'content', displayName: 'KMK', core_input_key: 'b'.repeat(64),
            version: '2'.repeat(64), ...kmk},
    ]
};
const ccssPreview = ['coverage-catalog.json', ccss.tree, ccss.coverage, ccss.manifest]
    .map(file => '/coverage/preview/' + file);

function snapshotResponse(path: string) {
    const url = path.split('?')[0];
    const latest = url.includes('/latest/');
    if (url.endsWith('coverage-catalog.json')) return latest ? missing : jsonResponse(previewCatalog);
    const standard = url.includes('2'.repeat(64)) ? 'kmk' : 'ccss';
    const root = standard === 'kmk' ? 'KMK.P22.i1' : 'K';
    if (url.endsWith('-tree.json')) return jsonResponse(latest ? treeData : {
        ...treeData, hierarchy: {
            standard, dimension: 'content', defaultRoot: root, roots: [root],
            nodes: {[root]: {id: root, parent: null, children: [], description: 'Kindergarten'}}
        }
    });
    if (url.endsWith('-coverage.json')) return jsonResponse(coverageData);
    if (url.endsWith('coverage-manifest.json')) {
        return jsonResponse(latest ? releaseManifest : standard === 'ccss' ? previewManifest : {
            ...previewManifest, core_input_key: 'b'.repeat(64),
            inputs: {...previewManifest.inputs, selection: {...previewManifest.inputs.selection, standard}}
        });
    }
    if (url.endsWith('/status')) return jsonResponse({available: true, snapshot_id: 'first'});
    if (url.endsWith('/local-asset-index.json')) return jsonResponse({...assetIndex, generated_at: 'local'});
    if (url.endsWith('/asset-index.json')) return jsonResponse(assetIndex);
    throw new Error(`Unexpected request for ${url}`);
}

describe('standards explorer data and sample sources', () => {
    it('keeps selection independent of channel and only opens the requested bundle', async () => {
        expect(initialSelection('')).toEqual({standard: 'ccss', dimension: 'content'});
        expect(initialSelection('?standard=kmk&dimension=processes&view=preview'))
            .toEqual({standard: 'kmk', dimension: 'processes'});
        const location = new URL('https://coverage.edugraph.io/?q=stay');
        vi.stubGlobal('window', {location, history: {
            replaceState: (_state: unknown, _unused: string, url: URL) => {location.href = url.href;}
        }});
        const fetchMock = vi.fn(async (url: string) => snapshotResponse(url));
        vi.stubGlobal('fetch', fetchMock);
        const actions = useExplorerStore.getState();
        actions.setSearchQuery('fractions');
        actions.setActiveStandard('K.CC.A.1');
        actions.setActiveTask('stale');
        await actions.setStandard('kmk');
        expect(useExplorerStore.getState()).toMatchObject({
            unavailable: true, error: null, standard: 'kmk', dataView: 'latest', activeTaskId: null,
            coverageData: null, searchQuery: '', activeStandardId: null
        });
        expect(fetchMock).toHaveBeenCalledTimes(1);
        await actions.setDataView('preview');
        expect(location.search).toBe('?q=stay&standard=kmk&view=preview');
        expect(useExplorerStore.getState()).toMatchObject({
            hierarchy: {standard: 'kmk'}, activeGrade: 'KMK.P22.i1', unavailable: false
        });
        expect(fetchMock.mock.calls.some(([url]) => url.includes('ccss-'))).toBe(false);
        actions.setActiveStandard('KMK.P22.i1.f5x');
        actions.setCourse({level: 'basic', a: 'A2', b: 'B1'});
        expect(useExplorerStore.getState().activeStandardId).toBeNull();
        await actions.setStandard('ccss');
        expect(useExplorerStore.getState()).toMatchObject({course: null, activeGrade: 'Kindergarten'});
        expect(location.search).toBe('?q=stay&view=preview');
        await actions.setStandard('ccss', 'processes');
        expect(location.searchParams.get('dimension')).toBe('processes');
        expect(useExplorerStore.getState()).toMatchObject({unavailable: true, coverageData: null});
    });

    it.each(['success', 'failure'])('discards late %s when switching standards', async outcome => {
        const previous = Promise.withResolvers<Response>();
        const pending = Promise.withResolvers<void>();
        const fetchMock = vi.fn(async (url: string) => {
            if (url.endsWith('ccss-tree.json')) {
                pending.resolve();
                return previous.promise;
            }
            return snapshotResponse(url);
        });
        vi.stubGlobal('fetch', fetchMock);
        const {loadData, setStandard} = useExplorerStore.getState();
        const old = loadData('preview');
        await pending.promise;
        await Promise.all([setStandard('kmk'), setStandard('kmk')]);
        if (outcome === 'failure') previous.reject(new Error('Stale failure'));
        else previous.resolve(snapshotResponse(ccss.tree));
        await old;
        expect(useExplorerStore.getState()).toMatchObject({error: null, standard: 'kmk', hierarchy: {standard: 'kmk'}});
        expect(fetchMock.mock.calls.filter(([url]) => url.endsWith(kmk.tree))).toHaveLength(1);
    });

    it('shares an outstanding catalog while switching standards and skips superseded files', async () => {
        const catalog = Promise.withResolvers<Response>();
        const fetchMock = vi.fn(async (url: string) => snapshotResponse(url)).mockReturnValueOnce(catalog.promise);
        vi.stubGlobal('fetch', fetchMock);
        const {loadData, setStandard} = useExplorerStore.getState();
        const pending = [loadData('preview'), setStandard('kmk')];
        catalog.resolve(jsonResponse(previewCatalog));
        await Promise.all(pending);
        expect(fetchMock).toHaveBeenCalledTimes(4);
        expect(useExplorerStore.getState()).toMatchObject({error: null, hierarchy: {standard: 'kmk'}});
    });

    it('reports broken catalogs, bad source links and mixed bundles without falling back', async () => {
        const fetchMock = vi.fn(async (url: string) => snapshotResponse(url));
        vi.stubGlobal('fetch', fetchMock);
        const {loadData} = useExplorerStore.getState();
        for (const [file, response, error] of [
            ['coverage-catalog.json', missing, '404'],
            ['coverage-catalog.json', jsonResponse({...previewCatalog, schema_version: 99}), 'catalog schema'],
            ['coverage-catalog.json', jsonResponse({...previewCatalog, channel: 'latest'}), 'catalog channel'],
            [ccss.coverage, missing, '404'],
            [ccss.manifest, jsonResponse({...previewManifest, source_sha: 'other'}), 'Inconsistent'],
            [ccss.coverage, jsonResponse({...coverageData, coverage: {unknown: {id: 'unknown'}}}), 'Invalid source ID'],
            [ccss.tree, jsonResponse({...treeData, hierarchy: {standard: 'ccss', dimension: 'content',
                defaultRoot: 'x', roots: ['x'], nodes: {x: {id: 'x', parent: null, children: ['x']}}}}), 'Cycle']
        ] as const) {
            fetchMock.mockImplementation(async url => url.endsWith(file) ? response : snapshotResponse(url));
            await loadData('preview');
            expect(useExplorerStore.getState().error).toContain(error);
            expect(useExplorerStore.getState()).toMatchObject({coverageData: null, unavailable: false});
        }
        fetchMock.mockResolvedValueOnce(jsonResponse({schema_version: 42}));
        await loadData('latest');
        expect(useExplorerStore.getState().error).toContain('catalog schema');
    });

    beforeEach(() => {
        useExplorerStore.setState({
            standard: 'ccss', dimension: 'content', hierarchy: null, course: null,
            unavailable: false, catalog: null, localSnapshotId: null,
            standardsMap: {},
            gradesTree: {},
            coverageData: null,
            coverageManifest: null,
            assetIndex: null,
            releasedAssetIndex: null,
            assetIndexLoading: false,
            assetIndexError: null,
            dataView: 'latest',
            assetSource: 'released',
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
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('starts coverage and publication reads in parallel and shares them on a repeated mount', async () => {
        const fetchMock = vi.fn(async (url: string) => snapshotResponse(url));
        vi.stubGlobal('fetch', fetchMock);
        const {initialize} = useExplorerStore.getState();
        const pending = Promise.all([initialize(), initialize()]);
        expect(fetchMock.mock.calls.map(([url]) => url).sort()).toEqual([
            '/coverage/latest/coverage-catalog.json',
            '/dataset/asset-index.json',
        ]);
        await pending;
        expect(fetchMock).toHaveBeenCalledTimes(5);
        expect(useExplorerStore.getState()).toMatchObject({assetIndex, coverageData, loading: false});
    });

    it('makes a local preview usable before a stalled publication request settles', async () => {
        useLocalHost();
        const remote = Promise.withResolvers<Response>();
        const fetchMock = vi.fn(async (url: string) =>
            url === '/dataset/asset-index.json' ? remote.promise : snapshotResponse(url));
        vi.stubGlobal('fetch', fetchMock);
        const {initialize, loadReleasedAssetIndex} = useExplorerStore.getState();
        await Promise.all([initialize(), initialize()]);
        expect(useExplorerStore.getState()).toMatchObject({
            coverageData,
            assetIndex: {generated_at: 'local'},
            assetIndexLoading: false,
            releasedAssetIndex: null,
        });
        const publication = loadReleasedAssetIndex();
        remote.resolve(jsonResponse(assetIndex));
        await publication;
        expect(fetchMock.mock.calls.map(([url]) => url).sort()).toEqual([
            '/__edugraph/local-snapshot/status',
            ...ccssPreview.map(url => url + '?snapshot=first'),
            '/dataset/asset-index.json',
            '/dataset/local-asset-index.json?snapshot=first',
        ].sort());
        expect(useExplorerStore.getState()).toMatchObject({
            releasedAssetIndex: assetIndex,
            assetIndex: {generated_at: 'local'},
            assetIndexSource: 'local',
        });
    });

    it('requires an available local snapshot before fetching local files and supports retry', async () => {
        useLocalHost();
        const fetchMock = vi.fn(async (url: string) => snapshotResponse(url))
            .mockResolvedValueOnce(jsonResponse(assetIndex))
            .mockRejectedValueOnce(new Error('Cannot read snapshot'))
            .mockResolvedValueOnce(jsonResponse({available: false}));
        vi.stubGlobal('fetch', fetchMock);
        const {initialize} = useExplorerStore.getState();
        await initialize();
        expect(useExplorerStore.getState().localSnapshotError).toBe('Cannot read snapshot');
        await initialize();
        expect(useExplorerStore.getState()).toMatchObject({loading: false, localSnapshotAvailable: false});
        expect(fetchMock).toHaveBeenCalledTimes(3);
        await initialize();
        expect(useExplorerStore.getState()).toMatchObject({localSnapshotError: null, coverageData});
    });

    it.each(['success', 'failure'])('ignores a stale %s after switching coverage away and back', async outcome => {
        const original = Promise.withResolvers<Response>();
        const fetchMock = vi.fn(async (url: string) => snapshotResponse(url))
            .mockReturnValueOnce(original.promise);
        vi.stubGlobal('fetch', fetchMock);
        const {loadData, setDataView} = useExplorerStore.getState();
        const first = loadData('latest');
        await setDataView('preview');
        await setDataView('latest');
        if (outcome === 'success') original.resolve(jsonResponse({tree: {stale: {}}, standardsMap: {}}));
        else original.reject(new Error('Stale failure'));
        await first;
        expect(useExplorerStore.getState()).toMatchObject({
            error: null,
            coverageManifest: releaseManifest,
            gradesTree: treeData.tree,
        });
    });

    it.each(['success', 'failure'])('ignores a stale %s without clearing the new local index request', async outcome => {
        useLocalHost();
        const original = Promise.withResolvers<Response>();
        const next = Promise.withResolvers<Response>();
        const fetchMock = vi.fn()
            .mockReturnValueOnce(original.promise)
            .mockResolvedValueOnce(jsonResponse(assetIndex))
            .mockReturnValueOnce(next.promise);
        vi.stubGlobal('fetch', fetchMock);
        const {loadAssetIndex, setAssetSource} = useExplorerStore.getState();
        const first = loadAssetIndex();
        await setAssetSource('released');
        const replacement = setAssetSource('local');
        if (outcome === 'success') original.resolve(jsonResponse({...assetIndex, generated_at: 'old'}));
        else original.reject(new Error('Stale failure'));
        await first;
        expect(useExplorerStore.getState()).toMatchObject({
            assetIndex: null, assetIndexError: null, assetIndexLoading: true,
        });
        const duplicate = loadAssetIndex();
        next.resolve(snapshotResponse('/dataset/local-asset-index.json'));
        await Promise.all([replacement, duplicate]);
        expect(fetchMock).toHaveBeenCalledTimes(3);
        expect(useExplorerStore.getState().assetIndex?.generated_at).toBe('local');
    });

    it('retries malformed assets without discarding loaded coverage', async () => {
        const fetchMock = vi.fn(async (url: string) => snapshotResponse(url))
            .mockResolvedValueOnce(jsonResponse({schema_version: 99}));
        vi.stubGlobal('fetch', fetchMock);
        const {initialize, loadAssetIndex} = useExplorerStore.getState();
        await initialize();
        expect(useExplorerStore.getState().assetIndexError).toMatch(/malformed/);
        await loadAssetIndex();
        expect(useExplorerStore.getState()).toMatchObject({assetIndex, assetIndexError: null, coverageData});
    });

    it('rejects a legacy preview or the wrong channel and can retry the same view', async () => {
        const fetchMock = vi.fn(async (url: string) => snapshotResponse(url));
        vi.stubGlobal('fetch', fetchMock);
        const {loadData} = useExplorerStore.getState();
        for (const [manifest, error] of [
            [{...releaseManifest, channel: 'preview'}, 'Unsupported coverage schema'],
            [{...previewManifest, channel: 'latest'}, 'Expected preview coverage'],
        ] as const) {
            fetchMock.mockImplementation(async url =>
                url.endsWith('coverage-manifest.json') ? jsonResponse(manifest) : snapshotResponse(url));
            await loadData('preview');
            expect(useExplorerStore.getState().error).toContain(error);
        }
        fetchMock.mockImplementation(async url => snapshotResponse(url));
        await loadData('preview');
        expect(useExplorerStore.getState()).toMatchObject({coverageData, error: null});
    });

    it('replaces active reads when refresh publishes at the same URLs', async () => {
        useLocalHost();
        const old = Promise.withResolvers<Response>();
        const snapshot = {type: 'result', snapshot_id: 'fresh', generated_at: 'new', asset_count: 7};
        let refreshed = false;
        vi.stubGlobal('fetch', vi.fn(async (url: string) => {
            if (url.endsWith('/refresh')) {
                refreshed = true;
                return new Response(JSON.stringify(snapshot));
            }
            if (!refreshed) return old.promise;
            return snapshotResponse(url);
        }));
        const {loadLocalSnapshotStatus, loadData, loadAssetIndex, refreshLocalSnapshot} = useExplorerStore.getState();
        const pending = Promise.all([loadLocalSnapshotStatus(), loadData(), loadAssetIndex()]);
        await refreshLocalSnapshot();
        old.reject(new Error('Old snapshot'));
        await pending;
        expect(useExplorerStore.getState()).toMatchObject({
            localSnapshotGeneratedAt: 'new', localSnapshotAvailable: true, coverageData,
            assetIndex: {generated_at: 'local'}, localSnapshotError: null, assetIndexError: null, error: null,
        });
    });

    it('keeps the previous snapshot on a failed publication', async () => {
        useLocalHost();
        useExplorerStore.setState({localSnapshotAvailable: true, coverageData, assetIndex, assetIndexSource: 'local'});
        vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({type: 'error', message: 'No data'}))));
        await useExplorerStore.getState().refreshLocalSnapshot();
        expect(useExplorerStore.getState()).toMatchObject({
            coverageData, assetIndex, localSnapshotAvailable: true, localSnapshotRefreshing: false,
            localSnapshotError: 'No data', loading: false,
        });
    });

    it('clears stale search and selection when changing filters, retaining direct links to tasks', () => {
        const actions = useExplorerStore.getState();
        actions.setSearchQuery('fractions');
        actions.setActiveStandard('2.G.A.1');
        actions.toggleDomain('K.G');
        expect(useExplorerStore.getState()).toMatchObject({searchQuery: '', searchActive: false, activeStandardId: null});
        actions.setSearchQuery('shapes');
        actions.setActiveGrade('Grade 1');
        expect(useExplorerStore.getState()).toMatchObject({searchQuery: '', activeDomain: null});
        actions.setSearchQuery('numbers');
        actions.setActiveTask('task-1');
        actions.setActiveTab('backlog');
        expect(useExplorerStore.getState()).toMatchObject({searchQuery: '', activeTaskId: 'task-1'});
        actions.toggleTaskType('ANALYSIS');
        expect(useExplorerStore.getState().activeTaskId).toBeNull();
    });

    it('returns to global results from a task and closes details without losing the query', () => {
        const actions = useExplorerStore.getState();
        actions.setActiveTab('backlog');
        actions.setActiveTask('task-1');
        actions.setSearchQuery('fractions');
        expect(useExplorerStore.getState()).toMatchObject({activeTab: 'explorer', activeTaskId: null});
        actions.setActiveStandard('3.NF.A.1');
        actions.closeDetails();
        expect(useExplorerStore.getState()).toMatchObject({
            searchQuery: 'fractions', searchActive: true, activeStandardId: null,
        });
    });

    it('uses only the index loaded for the selected coverage source', () => {
        useExplorerStore.setState({
            assetIndex,
            assetSource: 'local',
            assetIndexSource: 'released',
        });
        expect(selectCoverageAssetIndex(useExplorerStore.getState())).toBeNull();

        useExplorerStore.setState({assetIndexSource: 'local'});
        expect(selectCoverageAssetIndex(useExplorerStore.getState())).toBe(assetIndex);
    });

    it('loads the released coverage snapshot by default in production', async () => {
        const remoteWindow = {
            location: new URL('https://coverage.edugraph.io/'),
            history: {replaceState: vi.fn()},
        };
        vi.stubGlobal('window', remoteWindow);
        const fetchMock = vi.fn(async (input: string | URL | Request, _init?: RequestInit) => {
            const url = String(input);
            return snapshotResponse(url);
        });
        vi.stubGlobal('fetch', fetchMock);

        await useExplorerStore.getState().loadData();

        expect(fetchMock.mock.calls.map(([url]) => String(url))).toEqual([
            '/coverage/latest/coverage-catalog.json',
            '/coverage/latest/ccss-tree.json',
            '/coverage/latest/ccss-coverage.json',
            '/coverage/latest/coverage-manifest.json',
        ]);
        expect(fetchMock.mock.calls.every(([, init]) => init?.cache === 'no-store')).toBe(true);
        expect(useExplorerStore.getState()).toMatchObject({
            dataView: 'latest',
            coverageManifest: releaseManifest,
        });
    });

    it('switches production coverage to the deployed main preview', async () => {
        const remoteWindow = {
            location: new URL('https://coverage.edugraph.io/'),
            history: {
                replaceState: (_state: unknown, _unused: string, url: URL) => {
                    remoteWindow.location = new URL(url);
                },
            },
        };
        vi.stubGlobal('window', remoteWindow);
        useExplorerStore.setState({coverageData});
        const fetchMock = vi.fn(async (input: string | URL | Request) => {
            const url = String(input);
            return snapshotResponse(url);
        });
        vi.stubGlobal('fetch', fetchMock);

        await useExplorerStore.getState().setDataView('preview');

        expect(fetchMock.mock.calls.map(([url]) => String(url))).toEqual(ccssPreview);
        expect(useExplorerStore.getState()).toMatchObject({
            dataView: 'preview',
            coverageManifest: previewManifest,
        });
        expect(new URLSearchParams(window.location.search).get('view')).toBe('preview');

        await useExplorerStore.getState().setDataView('latest');

        expect(fetchMock.mock.calls.slice(4).map(([url]) => String(url))).toEqual([
            '/coverage/latest/coverage-catalog.json',
            '/coverage/latest/ccss-tree.json',
            '/coverage/latest/ccss-coverage.json',
            '/coverage/latest/coverage-manifest.json',
        ]);
        expect(useExplorerStore.getState()).toMatchObject({
            dataView: 'latest',
            coverageManifest: releaseManifest,
        });
        expect(new URLSearchParams(window.location.search).has('view')).toBe(false);
    });

    it('accepts the current manifest schema for the next release', async () => {
        const nextReleaseManifest = {
            ...previewManifest,
            channel: 'latest',
            source_ref: 'v0.22.1-01',
            inputs: {
                ...previewManifest.inputs,
                repository: {
                    ...previewManifest.inputs.repository,
                    ref: 'v0.22.1-01',
                },
            },
        };
        const fetchMock = vi.fn(async (input: string | URL | Request) => {
            const url = String(input);
            return url.endsWith('coverage-manifest.json') ? jsonResponse(nextReleaseManifest) : snapshotResponse(url);
        });
        vi.stubGlobal('fetch', fetchMock);

        await useExplorerStore.getState().loadData('latest');

        expect(useExplorerStore.getState()).toMatchObject({
            error: null,
            coverageManifest: nextReleaseManifest,
        });
    });

    it('loads and retains the released index as the readiness baseline', async () => {
        const fetchMock = vi.fn(async () => jsonResponse(assetIndex));
        vi.stubGlobal('fetch', fetchMock);

        await useExplorerStore.getState().loadReleasedAssetIndex();
        await useExplorerStore.getState().loadReleasedAssetIndex();

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock).toHaveBeenCalledWith('/dataset/asset-index.json', { cache: 'no-store' });
        expect(useExplorerStore.getState()).toMatchObject({
            releasedAssetIndex: assetIndex,
            assetIndex,
            assetIndexSource: 'released',
            assetIndexLoading: false,
            assetIndexError: null,
        });
    });

    it('treats an unavailable released index as a nonfatal sample failure', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 404 }) as Response));

        await useExplorerStore.getState().loadReleasedAssetIndex();

        expect(useExplorerStore.getState()).toMatchObject({
            releasedAssetIndex: null,
            assetIndex: null,
            assetIndexLoading: false,
            assetIndexError: 'Request failed (404): /dataset/asset-index.json',
            error: null,
        });
    });

    it('switches only the active sample index on a local host', async () => {
        const localWindow = {
            location: new URL('http://localhost:5173/?view=preview'),
            history: {
                replaceState: (_state: unknown, _unused: string, url: URL) => {
                    localWindow.location = new URL(url);
                },
            },
        };
        vi.stubGlobal('window', localWindow);
        useExplorerStore.setState({
            dataView: 'preview',
            releasedAssetIndex: assetIndex,
            assetIndex,
            assetIndexSource: 'released',
            coverageData,
        });
        const localIndex = { ...assetIndex, generated_at: 'local' };
        const fetchMock = vi.fn(async () => jsonResponse(localIndex));
        vi.stubGlobal('fetch', fetchMock);

        await useExplorerStore.getState().setAssetSource('local');

        expect(useExplorerStore.getState()).toMatchObject({
            coverageData,
            releasedAssetIndex: assetIndex,
            assetIndex: localIndex,
            assetSource: 'local',
            assetIndexSource: 'local',
        });
        expect(selectCoverageAssetIndex(useExplorerStore.getState())).toBe(localIndex);
        expect(fetchMock).toHaveBeenCalledWith('/dataset/local-asset-index.json', { cache: 'no-store' });
        expect(new URLSearchParams(window.location.search).get('assets')).toBe('local');
        expect(new URLSearchParams(window.location.search).has('view')).toBe(false);

        await useExplorerStore.getState().setAssetSource('released');

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(useExplorerStore.getState()).toMatchObject({
            releasedAssetIndex: assetIndex,
            assetIndex,
            assetSource: 'released',
            assetIndexSource: 'released',
        });
        expect(selectCoverageAssetIndex(useExplorerStore.getState())).toBe(assetIndex);
        expect(new URLSearchParams(window.location.search).has('assets')).toBe(false);
    });

    it('rejects the local asset choice on non-local hosts', async () => {
        const remoteWindow = {
            location: new URL('https://coverage.edugraph.io/?assets=local&view=preview'),
            history: {
                replaceState: (_state: unknown, _unused: string, url: URL) => {
                    remoteWindow.location = new URL(url);
                },
            },
        };
        vi.stubGlobal('window', remoteWindow);
        useExplorerStore.setState({
            dataView: 'preview',
            releasedAssetIndex: assetIndex,
            assetIndex,
            assetIndexSource: 'released',
        });

        await useExplorerStore.getState().setAssetSource('local');

        expect(useExplorerStore.getState().assetSource).toBe('released');
        expect(new URLSearchParams(window.location.search).has('assets')).toBe(false);
        expect(new URLSearchParams(window.location.search).get('view')).toBe('preview');
    });

    it('refreshes an immutable local snapshot before reloading local data', async () => {
        const localWindow = {
            location: new URL('http://localhost:5173/?assets=local'),
            history: {replaceState: vi.fn()},
        };
        vi.stubGlobal('window', localWindow);
        useExplorerStore.setState({assetSource: 'local', dataView: 'preview'});
        const refreshedIndex = {...assetIndex, generated_at: '2026-08-16T12:00:00.000Z'};
        const fetchMock = vi.fn(async (input: string | URL | Request) => {
            const url = String(input);
            if (url.endsWith('/refresh')) return new Response([
                JSON.stringify({type: 'progress', message: 'Indexing generated samples…'}),
                JSON.stringify({type: 'progress', message: 'Publishing local snapshot…'}),
                JSON.stringify({
                    type: 'result', snapshot_id: 'fresh',
                    generated_at: '2026-08-16T12:00:00.000Z',
                    asset_count: 42,
                }),
                '',
            ].join('\n'), {
                status: 200,
                headers: {'Content-Type': 'application/x-ndjson'},
            });
            return url.includes('local-asset-index.json') ? jsonResponse(refreshedIndex) : snapshotResponse(url);
        });
        vi.stubGlobal('fetch', fetchMock);

        await useExplorerStore.getState().refreshLocalSnapshot();

        expect(fetchMock.mock.calls.slice(1).map(([url]) => url).sort()).toEqual(
            [...ccssPreview, '/dataset/local-asset-index.json'].map(url => url + '?snapshot=fresh').sort()
        );
        expect(fetchMock).toHaveBeenCalledWith('/__edugraph/local-snapshot/refresh', {
            cache: 'no-store',
            method: 'POST',
        });
        expect(useExplorerStore.getState()).toMatchObject({
            localSnapshotAvailable: true,
            localSnapshotRefreshing: false,
            localSnapshotAssetCount: 42,
            localSnapshotProgress: 'Loading refreshed explorer data…',
            assetIndex: refreshedIndex,
            assetIndexSource: 'local',
        });
    });
});
