import {appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {digestContent} from './content-identity.ts';
import {readCoverageEntries, writeCoverageReport} from './coverage-report.ts';
import {beginDatasetStoreTransaction} from './dataset-store.ts';
import type {EvidenceManifest, PoolSample} from './evidence-manifest.ts';
import {assertCurrentEvidence} from './evidence-pool.ts';
import {evidenceImagePath, evidenceRoot, publishEvidenceStore} from './evidence-store.ts';
import {CANONICAL_RENDERER_ID} from './render-environment.ts';

vi.mock('./evidence-pool.ts', async original => ({
    ...await original<typeof import('./evidence-pool.ts')>(), assertCurrentEvidence: vi.fn()
}));

const scratch = fileURLToPath(new URL('../../temp/iqb-consolidation/5c/reports/', import.meta.url));
beforeEach(() => { mkdirSync(scratch, {recursive: true}); });

function row(sampleKey: string, generator: string, label: string) {
    return {
        file_name: `${generator}/${sampleKey}.png`,
        sample_key: sampleKey,
        generator,
        view: 'view',
        labels: [label]
    };
}

describe('readCoverageEntries', () => {
    it('reads the flat train and validation metadata of the published union', () => {
        const root = mkdtempSync(resolve(scratch, 'union-coverage-'));
        try {
            for (const split of ['train', 'validation']) {
                mkdirSync(resolve(root, split), {recursive: true});
            }
            writeFileSync(
                resolve(root, 'train', 'metadata.jsonl'),
                `${JSON.stringify(row('train-sample', 'train-gen', 'Area.Train'))}\n`
            );
            writeFileSync(
                resolve(root, 'validation', 'metadata.jsonl'),
                `${JSON.stringify(row('val-sample', 'val-gen', 'Area.Validation'))}\n`
            );

            expect(readCoverageEntries(root, true).map(entry => entry.sample_key)).toEqual([
                'train-sample',
                'val-sample'
            ]);
            expect(() => readCoverageEntries(root, false)).toThrow('has no current.json pointer');
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('keeps transactional coverage available on an unconfigured project', async () => {
        const root = mkdtempSync(resolve(scratch, 'standard-coverage-'));
        try {
            const directory = resolve(root, 'out/dataset-standard');
            const transaction = beginDatasetStoreTransaction(directory, {
                fullDataset: true,
                generatorIds: ['standard-gen']
            }, 'standard');
            const moduleDir = resolve(transaction.stagingDir, 'train', 'standard-gen');
            mkdirSync(moduleDir, {recursive: true});
            writeFileSync(resolve(moduleDir, 'sample.png'), 'image');
            appendFileSync(
                resolve(transaction.stagingDir, 'train', 'metadata.jsonl'),
                `${JSON.stringify(row('sample', 'standard-gen', 'Area.Standard'))}\n`
            );
            transaction.commit({schema_version: 8});

            expect(readCoverageEntries(directory, false)).toEqual([
                expect.objectContaining({sample_key: 'sample', labels: ['Area.Standard']})
            ]);
            expect(await writeCoverageReport(root, 'standard')).toMatchObject({total: 1, modules: ['standard-gen']});
            mkdirSync(resolve(root, 'data/release'), {recursive: true});
            writeFileSync(resolve(root, 'data/release/draw-lock.json'), '{}');
            await expect(writeCoverageReport(root, 'standard')).rejects.toThrow('Restore');
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });
});

describe('coverage report selection', () => {
    let project: string;
    beforeEach(() => {
        project = mkdtempSync(resolve(scratch, 'report-'));
    });
    afterEach(() => rmSync(project, {recursive: true, force: true}));

    function sharedCoverage() {
        const root = evidenceRoot(project);
        mkdirSync(resolve(root, 'images'), {recursive: true});
        function sample(key: string, mode: string): PoolSample {
            const image = digestContent(key);
            writeFileSync(evidenceImagePath(root, image.sha256), key);
            return {split: 'train', qaKey: key, image, row: {
                ...row(key, 'numbers', 'Addition'), mode, spec: 'owner', target_id: 'retired',
                content_fingerprint: key, task_fingerprint: key, instance: 0
            }};
        }
        const manifest: EvidenceManifest = {
            schema: 1, renderer: CANONICAL_RENDERER_ID, sources: {}, specs: ['consumer'], historical: [],
            samples: [sample('first', 'question'), sample('partner', 'solution')],
            paths: [{
                key: JSON.stringify(['["Addition"]', 'numbers', 'view']), spec: 'owner', targetId: 'retired',
                isolated: false, renderHash: 'inputs', validationAttempted: true,
                consumers: [{spec: 'consumer', dimension: 'content', ids: ['current', 'alias'], plan: 'plan'}],
                bindings: [{index: 0, selections: []}]
            }]
        };
        return publishEvidenceStore(root, null, manifest);
    }

    it('counts an association once, with no independent dataset and no credit for its review-only partner', async () => {
        sharedCoverage();
        const report = await writeCoverageReport(project, 'consumer');
        expect(report).toEqual({reportPath: resolve(project, 'out/reports/dataset-consumer/coverage-report.md'),
            total: 1, modules: ['numbers'], labels: 1, combinations: 1});
        expect(readFileSync(report.reportPath, 'utf8')).toContain('| Addition | 1 | 100.00% |');
        expect(existsSync(resolve(project, 'out/dataset-consumer'))).toBe(false);
    });

    it('will not overwrite a report from a superseded pin', async () => {
        const snapshot = sharedCoverage();
        vi.mocked(assertCurrentEvidence).mockImplementationOnce(async () => {
            publishEvidenceStore(evidenceRoot(project), snapshot.id, {...snapshot.manifest, sources: {new: 'revision'}});
        });
        await expect(writeCoverageReport(project, 'consumer')).rejects.toThrow('snapshot changed');
        expect(existsSync(resolve(project, 'out/reports'))).toBe(false);
    });

    it('uses only materialized public splits for union and groups identical combinations', async () => {
        mkdirSync(resolve(project, 'data/release'), {recursive: true});
        writeFileSync(resolve(project, 'data/release/draw-lock.json'), '{}');
        await expect(writeCoverageReport(project, 'consumer')).rejects.toThrow('Restore');
        const dir = resolve(project, 'out/dataset');
        for (const split of ['train', 'validation']) {
            mkdirSync(resolve(dir, split), {recursive: true});
            writeFileSync(resolve(dir, split, 'metadata.jsonl'), '');
        }
        await expect(writeCoverageReport(project, 'union')).rejects.toThrow('No coverage entries');
        const entry = {file_name: 'numbers/one.png', labels: ['Counting', 'Addition'], solution: false};
        writeFileSync(resolve(dir, 'train/metadata.jsonl'), [entry, {...entry, labels: ['Counting']}]
            .map(item => JSON.stringify(item)).join('\n'));
        writeFileSync(resolve(dir, 'validation/metadata.jsonl'), JSON.stringify({...entry, labels: [...entry.labels].reverse()}));
        const report = await writeCoverageReport(project, 'union');
        expect(report).toEqual({reportPath: resolve(dir, 'coverage-report.md'), total: 3,
            modules: ['numbers'], labels: 2, combinations: 2});
        const contents = readFileSync(report.reportPath, 'utf8');
        expect(contents).toContain('| Counting | 3 | 100.00% |\n| Addition | 2 | 66.67% |');
        expect(contents).toContain('| Addition, Counting | 2 | 66.67% |');
    });
});
