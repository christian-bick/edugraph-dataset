import {mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Area} from 'edugraph-ts/generated';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {buildAssetIndexBundle} from './asset-index-builder.ts';
import {targetLookupKey} from './asset-index.ts';
import {digestFile} from './content-identity.ts';
import type {MetadataRow} from './dataset-merge.ts';
import {readSharedSelection} from './evidence-pool.ts';
import {mergeSharedEvidence, publishAssetIndex, publishSharedRelease} from './evidence-release.ts';
import {evidenceRoot} from './evidence-store.ts';
import type {SampleSplit} from './generation.ts';
import {releaseReplay} from './release-supervision-fixtures.ts';

vi.mock('./evidence-pool.ts', () => ({readSharedSelection: vi.fn()}));
vi.mock('./spec-catalog.ts', () => ({listUnionSpecs: async () => ['eligible']}));
vi.mock('node:fs', async importOriginal => {
    const fs = await importOriginal<typeof import('node:fs')>();
    return {...fs, renameSync: vi.fn(fs.renameSync)};
});

const scratch = fileURLToPath(new URL('../../temp/iqb-consolidation/5e/readers/', import.meta.url));
const specs = ['eligible', 'preview'];
let projectRoot: string;
let union: string;

function sample(split: SampleSplit, bytes: string) {
    const imagePath = resolve(projectRoot, `${split}.png`);
    writeFileSync(imagePath, bytes);
    const row: MetadataRow = {
        spec: 'eligible', target_id: 'target', generator: 'counting', view: 'objects',
        mode: split === 'train' ? 'question' : 'solution', labels: ['Counting'], instance: 0,
        sample_key: split, content_fingerprint: split, task_fingerprint: split,
        file_name: 'counting/sample.png', target_associations: [{spec: 'preview', target_id: 'other'}]
    };
    return {row, split, imagePath, image: digestFile(imagePath)};
}

function selection(validation = 'second') {
    const root = evidenceRoot(projectRoot);
    mkdirSync(root, {recursive: true});
    const evidenceId = 'a'.repeat(64);
    writeFileSync(resolve(root, 'current.json'), JSON.stringify({schema_version: 1, id: evidenceId}));
    const selected = {
        evidenceId, manifest: {schema: 1 as const, renderer: 'fixture', specs, paths: [], samples: [], sources: {}, historical: []},
        samples: [sample('train', 'first'), sample('val', validation)],
        targetLabels: new Map([
            [targetLookupKey('eligible', 'target'), ['Counting']],
            [targetLookupKey('preview', 'other'), ['Counting']]
        ])
    };
    vi.mocked(readSharedSelection).mockResolvedValue(selected);
    return selected;
}

const options = () => ({projectRoot, repository: 'owner/releases', revision: 'v1'});

beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    projectRoot = mkdtempSync(resolve(scratch, 'release-'));
    union = resolve(projectRoot, 'out', 'dataset');
    vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    rmSync(projectRoot, {recursive: true, force: true});
});

describe('shared release selection', () => {
    it('requires every target association in the pinned lookup', async () => {
        const {targetLabels} = selection();
        targetLabels.delete(targetLookupKey('preview', 'other'));
        await expect(buildAssetIndexBundle(options())).rejects.toThrow('preview:other');
    });

    it('preserves both modes for distinct physical pairs sharing a question fingerprint', async () => {
        const selected = selection();
        const pairs = ['one', 'two'].flatMap((id, instance) => (['question', 'solution'] as const).map(mode => {
            const imagePath = resolve(projectRoot, `${id}-${mode}.png`);
            writeFileSync(imagePath, `${id}-${mode}`);
            return {...selected.samples[0], imagePath, image: digestFile(imagePath), row: {...selected.samples[0].row, mode, instance,
                file_name: `counting/${id}-${mode}.png`, sample_key: `${id}-${mode}`,
                task_fingerprint: mode === 'question' ? 'same' : id}};
        }));
        selected.samples = pairs;
        await mergeSharedEvidence(projectRoot);
        expect(readSharedSelection).toHaveBeenCalledTimes(1);
        const request = {...options(), requireMergedUnion: true};
        const bundle = await buildAssetIndexBundle(request);
        expect(readSharedSelection).toHaveBeenCalledTimes(2);
        expect(bundle.localAssets.size).toBe(4);
        expect(bundle.index.label_sets[0].samples).toMatchObject([
            {mode: 'question', file_name: 'counting/one-question.png'},
            {mode: 'question', file_name: 'counting/two-question.png'},
            {mode: 'solution', file_name: 'counting/one-solution.png'},
            {mode: 'solution', file_name: 'counting/two-solution.png'}
        ]);
        for (const {row, imagePath} of pairs) {
            const path = resolve(union, 'train', row.file_name);
            writeFileSync(path, 'forged');
            await expect(buildAssetIndexBundle(request)).rejects.toThrow(row.file_name);
            writeFileSync(path, readFileSync(imagePath));
        }
        writeFileSync(pairs[1].imagePath, 'changed after selection');
        await expect(mergeSharedEvidence(projectRoot)).rejects.toThrow('one-solution.png');
        expect(readFileSync(resolve(union, 'train/counting/one-solution.png'), 'utf8')).toBe('one-solution');
    });

    it('atomically replaces a complete index and preserves it when the rename fails or the pin changes', async () => {
        selection();
        const bundle = await buildAssetIndexBundle(options());
        const output = resolve(projectRoot, 'exports', 'asset-index.json');
        publishAssetIndex(projectRoot, output, bundle);
        const bytes = readFileSync(output, 'utf8');
        expect(JSON.parse(bytes)).toEqual(bundle.index);
        const next = {...bundle, index: {...bundle.index, generated_at: 'later'}};
        vi.mocked(renameSync).mockImplementationOnce((source, destination) => {
            expect(readFileSync(resolve(evidenceRoot(projectRoot), 'writer.lock'), 'utf8')).toBe(String(process.pid));
            expect(destination).toBe(output);
            expect(JSON.parse(readFileSync(source, 'utf8'))).toEqual(next.index);
            expect(readFileSync(output, 'utf8')).toBe(bytes);
            throw new Error('interrupted');
        });
        expect(() => publishAssetIndex(projectRoot, output, next)).toThrow('interrupted');
        expect(readFileSync(output, 'utf8')).toBe(bytes);
        expect(() => publishAssetIndex(projectRoot, output, {...next, evidenceId: 'b'.repeat(64)})).toThrow('Replan');
        expect(readFileSync(output, 'utf8')).toBe(bytes);
        expect(readdirSync(resolve(projectRoot, 'exports'))).toEqual(['asset-index.json']);
        publishAssetIndex(projectRoot, output, next);
        expect(JSON.parse(readFileSync(output, 'utf8'))).toEqual(next.index);
    });

    it('refuses to merge or index without pinned evidence', async () => {
        vi.mocked(readSharedSelection).mockRejectedValue(new Error('Missing evidence'));
        await expect(buildAssetIndexBundle(options())).rejects.toThrow('Missing evidence');
        expect(readSharedSelection).toHaveBeenCalledWith(projectRoot, ['eligible'], false, ['eligible']);
        await expect(mergeSharedEvidence(projectRoot, ['eligible'])).rejects.toThrow('Missing evidence');
        expect(readSharedSelection).toHaveBeenCalledWith(projectRoot, ['eligible'], true, ['eligible']);
        expect(readdirSync(projectRoot)).toEqual([]);
    });

    it('does not publish an index into a project without its pin', async () => {
        selection();
        const bundle = await buildAssetIndexBundle(options());
        const other = resolve(projectRoot, 'other');
        const output = resolve(other, 'index.json');
        expect(() => publishAssetIndex(other, output, bundle)).toThrow('Replan');
        expect(readdirSync(other)).not.toContain('index.json');
    });

    it('selects all specs only for an explicit local preview, never for a release', async () => {
        const {evidenceId} = selection();
        const preview = {...options(), repository: 'local', includeIsolatedForPreview: true};
        expect((await buildAssetIndexBundle(preview)).evidenceId).toBe(evidenceId);
        expect(readSharedSelection).toHaveBeenLastCalledWith(projectRoot, undefined, false, undefined);
        await buildAssetIndexBundle({...preview, specNames: ['preview']});
        expect(readSharedSelection).toHaveBeenLastCalledWith(projectRoot, ['preview'], false, undefined);
        await buildAssetIndexBundle({...options(), includeIsolatedForPreview: true});
        expect(readSharedSelection).toHaveBeenLastCalledWith(projectRoot, ['eligible'], false, ['eligible']);
        await expect(buildAssetIndexBundle({...preview, requireMergedUnion: true})).rejects.toThrow('Merged union');
        expect(readSharedSelection).toHaveBeenLastCalledWith(projectRoot, ['eligible'], true, ['eligible']);
    });

    it('keeps projected references in a local preview while emitting each physical image once', async () => {
        const {samples} = selection();
        const bundle = await buildAssetIndexBundle({...options(), repository: 'local', includeIsolatedForPreview: true, specNames: specs});
        expect(readSharedSelection).toHaveBeenCalledWith(projectRoot, specs, false, undefined);
        expect(bundle.localAssets).toEqual(new Map([
            ['train/counting/sample.png', samples[0].imagePath],
            ['validation/counting/sample.png', samples[1].imagePath]
        ]));
        expect(bundle.index.label_sets).toHaveLength(1);
        expect(bundle.index.label_sets[0].requested_labels).toEqual(['Counting']);
        expect(bundle.index.label_sets[0].samples).toHaveLength(2);
    });

    it('replaces only the derived union after auditing, then verifies metadata and pixels for release', async () => {
        selection();
        const strict = {...options(), specNames: specs, requireMergedUnion: true};
        await expect(buildAssetIndexBundle(strict)).rejects.toThrow('Merged union dataset not found');
        await mergeSharedEvidence(projectRoot, specs);
        expect(readSharedSelection).toHaveBeenCalledWith(projectRoot, specs, true, ['eligible']);
        const metadata = resolve(union, 'validation', 'metadata.jsonl');
        const image = resolve(union, 'validation', 'counting', 'sample.png');
        expect(JSON.parse(readFileSync(metadata, 'utf8'))).toEqual({
            file_name: 'counting/sample.png', labels: ['Counting'], solution: true
        });
        const bundle = await buildAssetIndexBundle(strict);
        expect(bundle.index.label_sets).toHaveLength(1);
        expect(bundle.index.label_sets[0].samples).toMatchObject([
            {split: 'train', mode: 'question'}, {split: 'validation', mode: 'solution'}
        ]);
        writeFileSync(image, 'forged');
        await expect(buildAssetIndexBundle(strict)).rejects.toThrow('Merged image differs');
        writeFileSync(metadata, 'stale');
        await expect(buildAssetIndexBundle(strict)).rejects.toThrow('metadata differs');
        await mergeSharedEvidence(projectRoot, specs);
        expect(readFileSync(image, 'utf8')).toBe('second');
        expect(readdirSync(resolve(projectRoot, 'out')).sort()).toEqual(['.shared-evidence', 'dataset']);
    });

    it('identifies both consumers when a merged dataset or one of its shared files is missing', async () => {
        selection();
        const strict = {...options(), specNames: specs, requireMergedUnion: true};
        await expect(buildAssetIndexBundle(strict)).rejects.toThrow(/dataset not found.*eligible:target, preview:other/);
        await mergeSharedEvidence(projectRoot, specs);
        rmSync(resolve(union, 'validation', 'counting', 'sample.png'));
        await expect(buildAssetIndexBundle(strict)).rejects.toThrow(/validation\/counting\/sample.png.*eligible:target, preview:other/);
        rmSync(resolve(union, 'train', 'metadata.jsonl'));
        await expect(buildAssetIndexBundle(strict)).rejects.toThrow(/train metadata.*eligible:target, preview:other/);
    });

    it('rejects duplicate paths, unsafe paths and missing sources before replacing the output', async () => {
        const {samples} = selection();
        samples.push(samples[0]);
        await expect(mergeSharedEvidence(projectRoot, specs)).rejects.toThrow('duplicate');
        samples.pop();
        for (const name of ['../extract.png', '/absolute.png', 'dir\\escape.png', 'dir/../../file.png', 'D:/foo.png']) {
            samples[0].row.file_name = name;
            await expect(mergeSharedEvidence(projectRoot, specs)).rejects.toThrow('Invalid');
        }
        samples[0].row.file_name = 'dir/safe.png';
        rmSync(samples[0].imagePath);
        await expect(buildAssetIndexBundle(options())).rejects.toThrow('Missing shared image');
        expect(readdirSync(projectRoot).sort()).toEqual(['out', 'val.png']);
    });

    it('keeps an existing union on byte audit failure or pointer replacement failure', async () => {
        const {renameSync: original} = await vi.importActual<typeof import('node:fs')>('node:fs');
        selection('first');
        mkdirSync(union, {recursive: true});
        const old = resolve(union, 'old');
        writeFileSync(old, 'unchanged');
        await expect(mergeSharedEvidence(projectRoot, specs)).rejects.toThrow('byte audit');
        expect(readFileSync(old, 'utf8')).toBe('unchanged');
        selection();
        vi.mocked(renameSync).mockImplementationOnce(original).mockImplementationOnce(() => { throw new Error('interrupted'); });
        await expect(mergeSharedEvidence(projectRoot, specs)).rejects.toThrow('interrupted');
        expect(readFileSync(old, 'utf8')).toBe('unchanged');
        expect(readdirSync(resolve(projectRoot, 'out')).sort()).toEqual(['.shared-evidence', 'dataset']);
    });

    it('refuses non-directory outputs or another writer without touching either', async () => {
        selection();
        const lock = resolve(projectRoot, 'out', '.dataset-merge.lock');
        writeFileSync(lock, 'existing');
        await expect(mergeSharedEvidence(projectRoot, specs)).rejects.toThrow('EEXIST');
        expect(readFileSync(lock, 'utf8')).toBe('existing');
        rmSync(lock);
        writeFileSync(union, 'original');
        await expect(mergeSharedEvidence(projectRoot, specs)).rejects.toThrow('regular directory');
        expect(readFileSync(union, 'utf8')).toBe('original');
    });

    it('restores the previous union if the paired release index cannot be installed', async () => {
        const selected = selection();
        for (const {row, split} of selected.samples) {
            Object.assign(row, releaseReplay(row.target_id, row.generator, row.view, Area.NumerationWithIntegers, split));
            row.labels = ['IntegerNumbers', 'NumbersSmaller10', 'NumbersWithoutNegatives', 'NumbersWithoutZero',
                'NumerationWithIntegers', 'VisualNumbers'];
        }
        const manifest = {
            ...selected.manifest,
            samples: selected.samples.map(sample => ({...sample, qaKey: sample.split})),
            paths: [{
                key: 'path', spec: 'eligible', targetId: 'target', renderHash: 'render', validationAttempted: true,
                isolated: false, consumers: [{spec: 'eligible', ids: ['target'], dimension: 'content', plan: 'plan'}],
                bindings: [0, 1].map(index => ({index, selections: []}))
            }]
        };
        vi.mocked(readSharedSelection).mockResolvedValue({...selected, manifest});
        mkdirSync(union);
        const indexPath = resolve(projectRoot, 'asset-index.json');
        writeFileSync(indexPath, 'old index');
        writeFileSync(resolve(union, 'old'), 'old union');
        const {renameSync: original} = await vi.importActual<typeof import('node:fs')>('node:fs');
        vi.mocked(renameSync).mockImplementation((from, to) => {
            if (to !== indexPath) return original(from, to);
            expect(readFileSync(resolve(evidenceRoot(projectRoot), 'writer.lock'), 'utf8')).toBe(String(process.pid));
            expect(readFileSync(resolve(union, 'train/counting/sample.png'), 'utf8')).toBe('first');
            throw new Error('index unavailable');
        });
        await expect(publishSharedRelease({...options(), indexPath, specNames: ['eligible'], pin: selected.evidenceId,
            generatedAt: '2026-01-01T00:00:00.000Z'})).rejects.toThrow('index unavailable');
        expect(readFileSync(indexPath, 'utf8')).toBe('old index');
        expect(readFileSync(resolve(union, 'old'), 'utf8')).toBe('old union');
        expect(readdirSync(resolve(projectRoot, 'out')).sort()).toEqual(['.shared-evidence', 'dataset']);
    });

    it('retries transient directory sharing violations under the same evidence lock', async () => {
        selection();
        const {renameSync: original} = await vi.importActual<typeof import('node:fs')>('node:fs');
        const lock = resolve(evidenceRoot(projectRoot), 'writer.lock');
        vi.mocked(renameSync).mockImplementationOnce(() => {
            throw Object.assign(new Error('busy'), {code: 'EPERM'});
        }).mockImplementationOnce((from, to) => {
            expect(readFileSync(lock, 'utf8')).toBe(String(process.pid));
            original(from, to);
        });
        await mergeSharedEvidence(projectRoot, specs);
    });

    it('cleans up an interrupted first publish so the next run can start cleanly', async () => {
        selection();
        vi.mocked(renameSync).mockImplementationOnce(() => { throw new Error('interrupted'); });
        await expect(mergeSharedEvidence(projectRoot, specs)).rejects.toThrow('interrupted');
        expect(readdirSync(resolve(projectRoot, 'out'))).toEqual(['.shared-evidence']);
        await mergeSharedEvidence(projectRoot, specs);
    });

    it('discards the staged union if a writer advances the pin after selection', async () => {
        selection();
        mkdirSync(union);
        writeFileSync(resolve(union, 'old'), 'original');
        const root = evidenceRoot(projectRoot);
        writeFileSync(resolve(root, 'current.json'), JSON.stringify({schema_version: 1, id: 'b'.repeat(64)}));
        await expect(mergeSharedEvidence(projectRoot, specs)).rejects.toThrow('Replan');
        expect(readFileSync(resolve(union, 'old'), 'utf8')).toBe('original');
        expect(readdirSync(root)).toEqual(['current.json']);
        expect(readdirSync(resolve(projectRoot, 'out')).sort()).toEqual(['.shared-evidence', 'dataset']);
    });
});
