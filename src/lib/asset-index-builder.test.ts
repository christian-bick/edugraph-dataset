import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {digestFile} from './content-identity.ts';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import {dirname, resolve} from 'node:path';
import { buildAssetIndexBundle } from './asset-index-builder.ts';
import { targetLookupKey } from './asset-index.ts';
import {beginDatasetStoreTransaction, readDatasetSnapshot} from './dataset-store.ts';
import * as pool from './evidence-pool.ts';
import * as catalog from './spec-catalog.ts';

function publishDataset(
    projectRoot: string,
    spec: string,
    row: Record<string, unknown>,
    imageContents = 'png'
): void {
    const datasetDir = resolve(projectRoot, 'out', `dataset-${spec}`);
    const transaction = beginDatasetStoreTransaction(datasetDir, {
        fullDataset: true,
        generatorIds: [String(row.generator)]
    }, `fixture-${spec}`);
    const imagePath = resolve(transaction.stagingDir, 'train', String(row.file_name));
    mkdirSync(dirname(imagePath), {recursive: true});
    writeFileSync(imagePath, imageContents);
    writeFileSync(
        resolve(transaction.stagingDir, 'train', 'metadata.jsonl'),
        `${JSON.stringify(row)}\n`
    );
    transaction.commit(null);
}

describe('buildAssetIndexBundle', () => {
    let projectRoot: string;

    beforeEach(() => {
        const scratch = resolve(import.meta.dirname, '../../temp/phase3b');
        mkdirSync(scratch, { recursive: true });
        projectRoot = mkdtempSync(resolve(scratch, 'asset-index-builder-'));
        publishDataset(projectRoot, 'ccss', {
            file_name: 'counting/sample.png',
            sample_key: 'target#generator#view#train#question#inst:0',
            spec: 'ccss',
            target_id: 'target',
            generator: 'generator',
            view: 'view',
            mode: 'question',
            instance: 0,
            content_fingerprint: 'fingerprint',
            task_fingerprint: 'task',
            labels: ['Counting'],
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
        rmSync(projectRoot, { recursive: true, force: true });
    });

    it('indexes the adopted selection and fails closed on a stale pool even with a usable legacy dataset', async () => {
        const evidenceId = 'c'.repeat(64);
        const imagePath = resolve(projectRoot, 'shared.png');
        writeFileSync(imagePath, 'shared');
        const selection = vi.spyOn(pool, 'readSharedSelection').mockResolvedValue({
            evidenceId, manifest: {schema: 1, renderer: 'fixture', specs: ['kmk', 'ccss'], paths: [], samples: [], sources: {}, historical: []},
            samples: [{
                row: {
                    spec: 'kmk', target_id: 'target', generator: 'counting', view: 'dots',
                    file_name: 'counting/shared.png', labels: ['Counting'], mode: 'question',
                    instance: 0, content_fingerprint: 'content', task_fingerprint: 'task', sample_key: 'shared',
                    target_associations: [{spec: 'ccss', target_id: 'target'}]
                },
                split: 'train', imagePath, image: digestFile(imagePath)
            }],
            targetLabels: new Map(['ccss', 'kmk'].map(spec => [targetLookupKey(spec, 'target'), ['Counting']]))
        });
        const options = {projectRoot, repository: 'local', revision: 'working-tree', includeIsolatedForPreview: true};
        const bundle = await buildAssetIndexBundle(options);
        expect(selection).toHaveBeenCalledWith(projectRoot, undefined, false, undefined);
        expect(bundle.evidenceId).toBe(evidenceId);
        expect(bundle.localAssets).toEqual(new Map([['train/counting/shared.png', imagePath]]));
        expect(bundle.localDigests?.get('train/counting/shared.png')).toEqual(digestFile(imagePath));
        expect(bundle.index.label_sets[0].samples).toHaveLength(1);
        selection.mockRejectedValueOnce(new Error('stale pool'));
        await expect(buildAssetIndexBundle(options)).rejects.toThrow('stale pool');
    });

    it('builds a local index directly from generated standard datasets', async () => {
        const bundle = await buildAssetIndexBundle({
            projectRoot,
            repository: 'local',
            revision: 'working-tree',
            specNames: ['ccss'],
            targetLabels: new Map([[targetLookupKey('ccss', 'target'), ['Counting']]]),
        });

        expect(bundle.index.label_sets[0].samples[0].file_name).toBe('counting/sample.png');
        expect(bundle.localAssets.get('train/counting/sample.png')).toBe(
            readDatasetSnapshot(resolve(projectRoot, 'out', 'dataset-ccss'))
                .imagePath('train', 'target#generator#view#train#question#inst:0'),
        );
    });

    it('uses the independent label lookup only when no project pin exists', async () => {
        const options = {projectRoot, repository: 'local', revision: 'working-tree', specNames: ['ccss']};
        const target = {id: 'target', labels: ['Counting']};
        const targets = vi.spyOn(catalog, 'loadTargets').mockResolvedValue([target]);
        vi.spyOn(catalog, 'loadSpecEquivalences').mockResolvedValue([]);
        const local = await buildAssetIndexBundle(options);
        expect(local.index.label_sets[0].requested_labels).toEqual(target.labels);
        expect(local.localDigests).toBeUndefined();
        targets.mockResolvedValue([target, target]);
        await expect(buildAssetIndexBundle(options)).rejects.toThrow('Cannot index invalid spec');
        await expect(buildAssetIndexBundle({...options, specNames: ['missing']})).rejects.toThrow('Generated datasets missing');
        await expect(buildAssetIndexBundle({...options, specNames: []})).rejects.toThrow('No non-isolated specs');
    });

    it('preserves target evidence when the union reuses an earlier physical sample', async () => {
        publishDataset(projectRoot, 'nctm', {
            file_name: 'counting/duplicate.png',
            sample_key: 'other#generator#view#train#question#inst:0',
            spec: 'nctm',
            target_id: 'other',
            generator: 'generator',
            view: 'view',
            mode: 'question',
            instance: 0,
            content_fingerprint: 'fingerprint',
            task_fingerprint: 'task',
            labels: ['Addition', 'Counting'],
        });

        const bundle = await buildAssetIndexBundle({
            projectRoot,
            repository: 'local',
            revision: 'working-tree',
            specNames: ['ccss', 'nctm'],
            targetLabels: new Map([
                [targetLookupKey('ccss', 'target'), ['Counting']],
                [targetLookupKey('nctm', 'other'), ['Addition', 'Counting']],
            ]),
        });

        expect(bundle.index.label_sets).toHaveLength(2);
        expect(bundle.index.label_sets.flatMap(group => group.samples.map(sample => sample.file_name)))
            .toEqual(['counting/sample.png', 'counting/sample.png']);
    });

    it('retains the same data as separate samples when resolved view tasks differ', async () => {
        publishDataset(projectRoot, 'nctm', {
            file_name: 'counting/composition.png',
            sample_key: 'composition#generator#view#train#question#inst:0',
            spec: 'nctm',
            target_id: 'composition',
            generator: 'generator',
            view: 'view',
            mode: 'question',
            instance: 0,
            content_fingerprint: 'fingerprint',
            task_fingerprint: 'composition-task',
            labels: ['Composition'],
        });

        const bundle = await buildAssetIndexBundle({
            projectRoot,
            repository: 'local',
            revision: 'working-tree',
            specNames: ['ccss', 'nctm'],
            targetLabels: new Map([
                [targetLookupKey('ccss', 'target'), ['Counting']],
                [targetLookupKey('nctm', 'composition'), ['Composition']],
            ]),
        });

        expect(bundle.index.label_sets.flatMap(group => group.samples.map(sample => sample.file_name)).sort())
            .toEqual(['counting/composition.png', 'counting/sample.png']);
    });

    it('requires the merged image only for release-index generation', async () => {
        const options = {
            projectRoot,
            repository: 'owner/dataset',
            revision: 'v1',
            requireMergedUnion: true,
            specNames: ['ccss'],
            targetLabels: new Map([[targetLookupKey('ccss', 'target'), ['Counting']]]),
        };
        await expect(buildAssetIndexBundle(options)).rejects.toThrow(/Merged union dataset not found/);

        const unionModuleDir = resolve(projectRoot, 'out', 'dataset', 'train', 'counting');
        mkdirSync(unionModuleDir, { recursive: true });
        await expect(buildAssetIndexBundle(options)).rejects.toThrow('Union image missing');
        writeFileSync(resolve(unionModuleDir, 'sample.png'), 'png');

        await expect(buildAssetIndexBundle(options)).resolves.toMatchObject({
            index: { dataset: { repository: 'owner/dataset', revision: 'v1' } },
        });
    });
});
