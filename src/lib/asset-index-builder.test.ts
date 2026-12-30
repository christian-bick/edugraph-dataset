import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {digestFile} from './content-identity.ts';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import {resolve} from 'node:path';
import { buildAssetIndexBundle } from './asset-index-builder.ts';
import { targetLookupKey } from './asset-index.ts';
import * as pool from './evidence-pool.ts';

describe('buildAssetIndexBundle', () => {
    let projectRoot: string;

    beforeEach(() => {
        const scratch = resolve(import.meta.dirname, '../../temp/iqb-consolidation/5e/readers');
        mkdirSync(scratch, { recursive: true });
        projectRoot = mkdtempSync(resolve(scratch, 'asset-index-builder-'));
    });

    afterEach(() => {
        vi.restoreAllMocks();
        rmSync(projectRoot, { recursive: true, force: true });
    });

    it('indexes the pinned selection and fails closed on a stale pool', async () => {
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
        expect(bundle.localDigests.get('train/counting/shared.png')).toEqual(digestFile(imagePath));
        expect(bundle.index.label_sets[0].samples).toHaveLength(1);
        selection.mockRejectedValueOnce(new Error('stale pool'));
        await expect(buildAssetIndexBundle(options)).rejects.toThrow('stale pool');
    });

    it('requires a current pin even when old per-spec metadata is present', async () => {
        const train = resolve(projectRoot, 'out', 'dataset-ccss', 'train');
        mkdirSync(train, {recursive: true});
        writeFileSync(resolve(train, 'metadata.jsonl'), '{}\n');
        await expect(buildAssetIndexBundle({
            projectRoot, repository: 'local', revision: 'working-tree', includeIsolatedForPreview: true
        })).rejects.toThrow(/evidence/i);
    });
});
