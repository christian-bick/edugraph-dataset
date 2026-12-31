import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Area} from 'edugraph-ts/generated';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {buildAssetIndexBundle} from './asset-index-builder.ts';
import {requestedLabelKey} from './asset-index.ts';
import {digestFile} from './content-identity.ts';
import {type EvidenceManifest, type PoolSample, projectEvidence} from './evidence-manifest.ts';
import {evidenceRoot, readSharedSelection} from './evidence-pool.ts';
import * as release from './evidence-release.ts';
import {evidenceImagePath, publishEvidenceStore, putEvidenceImage} from './evidence-store.ts';
import {prepareReleaseEvidence, traceReleaseEvidence} from './release-evidence.ts';
import {releaseReplay} from './release-supervision-fixtures.ts';
import {listUnionSpecs, loadTargets} from './spec-catalog.ts';

vi.mock('./spec-catalog.ts', () => ({listUnionSpecs: vi.fn(), loadTargets: vi.fn()}));
vi.mock('./evidence-pool.ts', async original => ({
    ...await original<typeof import('./evidence-pool.ts')>(), readSharedSelection: vi.fn()
}));

const scratch = fileURLToPath(new URL('../../temp/iqb-consolidation/5e/readers/', import.meta.url));
const specs = ['first', 'second'];
const labels = ['NumerationWithIntegers'];
const dataset = {repository: 'owner/exercises', revision: 'v1'};
let projectRoot: string;

function sample(split: 'train' | 'val'): PoolSample {
    const path = resolve(projectRoot, split);
    writeFileSync(path, split);
    return {
        split, image: putEvidenceImage(evidenceRoot(projectRoot), path), qaKey: split,
        row: {
            spec: 'first', target_id: 'a', generator: 'counting', view: 'objects',
            mode: split === 'train' ? 'question' : 'solution', instance: 0,
            labels: ['IntegerNumbers', 'NumbersSmaller10', 'NumbersWithoutNegatives', 'NumbersWithoutZero', ...labels, 'VisualNumbers'],
            ...releaseReplay('a', 'counting', 'objects', Area.NumerationWithIntegers, split),
            content_fingerprint: split, task_fingerprint: split,
            file_name: 'counting/sample.png'
        }
    };
}

function seed(names = specs, mutate?: (manifest: EvidenceManifest) => void) {
    const root = evidenceRoot(projectRoot);
    const manifest: EvidenceManifest = {
        schema: 1, renderer: 'renderer', specs, sources: {first: 'source'}, historical: [],
        samples: [sample('train'), sample('val')],
        paths: [{
            spec: 'first', targetId: 'a', renderHash: 'hash', validationAttempted: true, isolated: true,
            key: JSON.stringify([requestedLabelKey(labels), 'counting', 'objects']),
            consumers: [
                {spec: 'first', dimension: 'content', ids: ['a'], plan: 'one'},
                {spec: 'second', dimension: 'content', ids: ['b', 'alias'], plan: 'two'}
            ],
            bindings: [{index: 0, selections: []}, {index: 1, selections: []}]
        }]
    };
    const baseline = publishEvidenceStore(root, null, manifest).id;
    manifest.paths[0].isolated = false;
    mutate?.(manifest);
    const evidenceId = publishEvidenceStore(root, baseline, manifest).id;
    const {samples, targetLabels} = projectEvidence(manifest, names);
    vi.mocked(readSharedSelection).mockResolvedValue({
        evidenceId, manifest, targetLabels,
        samples: samples.map(({row, split, image}) => ({row, split, image, imagePath: evidenceImagePath(root, image.sha256)}))
    });
    vi.mocked(listUnionSpecs).mockResolvedValue(names);
    vi.mocked(loadTargets).mockImplementation(async spec =>
        (spec === 'first' ? ['a'] : ['b', 'alias']).map(id => ({id, labels})));
    return {baseline, evidenceId, manifest};
}

async function fixture(names = specs, mutate?: (manifest: EvidenceManifest) => void) {
    const {baseline} = seed(names, mutate);
    await release.mergeSharedEvidence(projectRoot, names);
    const {index} = await buildAssetIndexBundle({projectRoot, specNames: names, ...dataset});
    return {projectRoot, ...dataset, specNames: names, index, baseline};
}

beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    projectRoot = mkdtempSync(resolve(scratch, 'trace-'));
    vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.resetAllMocks();
    rmSync(projectRoot, {recursive: true, force: true});
});

function preparation(mutate?: (manifest: EvidenceManifest) => void) {
    const {evidenceId: pin} = seed(specs, mutate);
    return {
        projectRoot, ...dataset, specNames: specs, pin, generatedAt: '2026-09-10T09:08:07.000Z',
        indexPath: resolve(projectRoot, 'release', 'asset-index.json')
    };
}

describe('offline release preparation', () => {
    it('uses one strict read for both projections, the published files and every authored alias', async () => {
        const options = preparation();
        const report = await prepareReleaseEvidence(options);
        expect(readSharedSelection).toHaveBeenCalledExactlyOnceWith(projectRoot, specs, true, specs, options.pin);
        expect(listUnionSpecs).toHaveBeenCalledOnce();
        expect(report).toMatchObject({
            evidenceId: options.pin, dataset, images: 2, labelSets: 1,
            specs: [{spec: 'first', associations: 1}, {spec: 'second', associations: 2}]
        });
        expect(report.supervision).toMatchObject([
            {split: 'train', file_name: 'counting/sample.png', mode: 'question',
                assessment: {activeLensIds: expect.arrayContaining(['numberKind', 'numberRepresentation', 'range', 'sign', 'zero', 'divisorDigits'])}},
            {split: 'validation', file_name: 'counting/sample.png', mode: 'solution'}
        ]);
        const paths = ['train', 'validation'].flatMap(split => [split + '/metadata.jsonl', split + '/counting/sample.png']);
        expect(report.files).toEqual(new Map(paths.map(path => [path, digestFile(resolve(projectRoot, 'out/dataset', path))])));
        const bytes = readFileSync(options.indexPath, 'utf8');
        expect(JSON.parse(bytes).generated_at).toBe(options.generatedAt);
        await prepareReleaseEvidence(options);
        expect(readFileSync(options.indexPath, 'utf8')).toBe(bytes);
    });

    it('fails before publication for invalid selection, provenance, absent evidence or failed audit', async () => {
        const options = preparation();
        await expect(prepareReleaseEvidence({...options, specNames: ['first']})).rejects.toThrow('declared release order');
        await expect(prepareReleaseEvidence({...options, generatedAt: ''})).rejects.toThrow('timestamp');
        await expect(prepareReleaseEvidence({...options, pin: 'HEAD'})).rejects.toThrow('SHA-256');
        expect(readSharedSelection).not.toHaveBeenCalled();
        vi.mocked(readSharedSelection).mockRejectedValueOnce(new Error('Missing pinned evidence')).mockRejectedValueOnce(new Error('stale QA'));
        await expect(prepareReleaseEvidence(options)).rejects.toThrow('Missing pinned');
        await expect(prepareReleaseEvidence(options)).rejects.toThrow('stale QA');
        expect(existsSync(options.indexPath)).toBe(false);
        expect(existsSync(resolve(projectRoot, 'out/dataset'))).toBe(false);
    });

    it('rejects split conflicts on consumer references before publishing the union', async () => {
        const options = preparation(manifest => {
            manifest.samples[1].row.content_fingerprint = manifest.samples[0].row.content_fingerprint;
        });
        await expect(prepareReleaseEvidence(options)).rejects.toThrow('split integrity failed for first');
        expect(existsSync(options.indexPath)).toBe(false);
        expect(existsSync(resolve(projectRoot, 'out/dataset'))).toBe(false);
    });

    it.each(['time', 'sample'])('traces the actual serialized index and rejects an altered %s', async change => {
        const options = preparation();
        const publish = release.publishSharedRelease;
        vi.spyOn(release, 'publishSharedRelease').mockImplementationOnce(async input => {
            const result = await publish(input);
            const index = JSON.parse(readFileSync(input.indexPath, 'utf8'));
            if (change === 'time') index.generated_at = '2026-01-01T00:00:00.000Z';
            else index.label_sets[0].samples.pop();
            writeFileSync(input.indexPath, JSON.stringify(index));
            return result;
        });
        await expect(prepareReleaseEvidence(options)).rejects.toThrow(change === 'time' ? 'timestamp' : 'Missing released evidence');
    });

    it('rejects pointer drift while tracing authored aliases', async () => {
        const options = preparation();
        vi.mocked(loadTargets).mockImplementationOnce(async () => {
            publishEvidenceStore(evidenceRoot(projectRoot), options.pin, {changed: true});
            return [{id: 'a', labels}];
        });
        await expect(prepareReleaseEvidence(options)).rejects.toThrow('snapshot changed');
    });
});

describe('release evidence trace', () => {
    it('ships a canonical manifest pin for clean release checkouts', () => {
        const pin = readFileSync(new URL('../../data/release/shared-evidence.sha256', import.meta.url), 'utf8');
        expect(pin).toMatch(/^[a-f0-9]{64}\r?\n?$/);
    });

    it('traces aliases from both specs through one published copy and allows eligibility promotion', async () => {
        const options = await fixture();
        await expect(traceReleaseEvidence(options)).resolves.toMatchObject({
            baseline: options.baseline, dataset, images: 2, labelSets: 1,
            specs: [
                {spec: 'first', targets: 1, labelSets: 1, paths: 1, associations: 1, images: 2},
                {spec: 'second', targets: 2, labelSets: 1, paths: 1, associations: 2, images: 2}
            ]
        });
        expect(readSharedSelection).toHaveBeenLastCalledWith(projectRoot, specs, true, specs);
    });

    it('traces only eligible consumers in an ordinary release and requires the full rehearsal union', async () => {
        const options = await fixture(['first'], manifest => {
            const shared = manifest.paths[0];
            manifest.paths.push({
                ...shared, isolated: true, key: JSON.stringify([requestedLabelKey(['Addition']), 'counting', 'objects']),
                consumers: [{...shared.consumers[1], ids: ['preview-only']}]
            });
        });
        await expect(traceReleaseEvidence({...options, baseline: undefined})).resolves.toMatchObject({
            specs: [{spec: 'first', targets: 1}]
        });
        await expect(traceReleaseEvidence(options)).rejects.toThrow('simulated union');
    });

    it('rejects a different source snapshot even if the public files are identical', async () => {
        const options = await fixture(specs, manifest => { manifest.sources.first = 'changed'; });
        await expect(traceReleaseEvidence(options)).rejects.toThrow('simulated union');
    });

    it('identifies the affected module on source drift without replacing any published files', async () => {
        const options = await fixture(specs, manifest => { manifest.sources.second = 'unreviewed'; });
        const files = ['train', 'validation'].flatMap(split => ['metadata.jsonl', 'counting/sample.png']
            .map(file => resolve(projectRoot, 'out', 'dataset', split, file)));
        files.push(resolve(evidenceRoot(projectRoot), 'current.json'));
        const snapshot = () => files.map(file => readFileSync(file));
        const before = snapshot();
        await expect(traceReleaseEvidence(options)).rejects.toThrow('Source snapshot changed for second:b (2 targets)');
        expect(snapshot()).toEqual(before);
    });

    it('names every alias when an entire requested label group disappears', async () => {
        const options = await fixture(specs, manifest => {
            manifest.paths[0].consumers = [manifest.paths[0].consumers[1]];
        });
        vi.mocked(loadTargets).mockImplementation(async spec =>
            spec === 'first' ? [] : ['b', 'alias'].map(id => ({id, labels})));
        options.index.label_sets = [];
        await expect(traceReleaseEvidence({...options, baseline: undefined})).rejects.toThrow('second:b,alias');
    });

    it('requires declared order, release provenance and the shared audit', async () => {
        const options = await fixture();
        await expect(traceReleaseEvidence({...options, specNames: [...specs].reverse()})).rejects.toThrow('declared');
        await expect(traceReleaseEvidence({...options, revision: 'v2'})).rejects.toThrow('v2');
        await expect(traceReleaseEvidence({...options, index: {}})).rejects.toThrow('asset index');
        vi.mocked(readSharedSelection).mockRejectedValue(new Error('Restore the shared evidence snapshot'));
        await expect(traceReleaseEvidence(options)).rejects.toThrow('shared evidence snapshot');
    });

    it('reports a lost alias even if its representative and all image paths remain', async () => {
        const options = await fixture(specs, manifest => { manifest.paths[0].consumers[1].ids.pop(); });
        await expect(traceReleaseEvidence({...options, baseline: undefined})).rejects.toThrow('second:b,alias');
        await expect(traceReleaseEvidence(options)).rejects.toThrow('second:b,alias');
    });

    it('detects an authored request without any matching path', async () => {
        const options = await fixture();
        vi.mocked(loadTargets).mockResolvedValueOnce([{id: 'a', labels}, {id: 'lost', labels: ['Addition']}]);
        await expect(traceReleaseEvidence(options)).rejects.toThrow('first:lost');
    });

    it('identifies stale consumers whose request no longer exists', async () => {
        const options = await fixture();
        vi.mocked(loadTargets).mockResolvedValueOnce([]);
        await expect(traceReleaseEvidence(options)).rejects.toThrow('first:a');
    });

    it('detects both missing and unexpected sample links even when a label set survives', async () => {
        const options = await fixture();
        const samples = options.index.label_sets[0].samples;
        const validation = samples.pop()!;
        await expect(traceReleaseEvidence(options)).rejects.toThrow('validation/counting/sample.png');
        samples.push(validation, validation);
        await expect(traceReleaseEvidence(options)).rejects.toThrow('differs from the audited');
    });

    it('rejects extra public metadata fields and altered image bytes', async () => {
        const options = await fixture();
        const train = resolve(projectRoot, 'out', 'dataset', 'train');
        writeFileSync(resolve(train, 'counting/sample.png'), 'modified');
        await expect(traceReleaseEvidence(options)).rejects.toThrow('Merged image differs');
        const row = {...JSON.parse(readFileSync(resolve(train, 'metadata.jsonl'), 'utf8')), target_id: 'a'};
        writeFileSync(resolve(train, 'metadata.jsonl'), JSON.stringify(row) + '\n');
        await expect(traceReleaseEvidence(options)).rejects.toThrow('train metadata differs');
    });
});
