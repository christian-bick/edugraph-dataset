import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {digestContent} from './content-identity.ts';
import {writeCoverageReport} from './coverage-report.ts';
import type {EvidenceManifest, PoolSample} from './evidence-manifest.ts';
import {assertCurrentEvidence} from './evidence-pool.ts';
import {evidenceImagePath, evidenceRoot, publishEvidenceStore} from './evidence-store.ts';
import {CANONICAL_RENDERER_ID} from './render-environment.ts';

vi.mock('./evidence-pool.ts', async original => ({
    ...await original<typeof import('./evidence-pool.ts')>(), assertCurrentEvidence: vi.fn()
}));

const scratch = fileURLToPath(new URL('../../temp/iqb-consolidation/5e/readers/', import.meta.url));
beforeEach(() => { mkdirSync(scratch, {recursive: true}); });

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
                file_name: `numbers/${key}.png`, sample_key: key, generator: 'numbers', view: 'view', labels: ['Addition'],
                mode, spec: 'owner', target_id: 'retired',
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

    it('requires a current pin even when old per-spec metadata is present', async () => {
        const train = resolve(project, 'out/dataset-consumer/train');
        mkdirSync(train, {recursive: true});
        writeFileSync(resolve(train, 'metadata.jsonl'), '{}\n');
        await expect(writeCoverageReport(project, 'consumer')).rejects.toThrow(/evidence/i);
        expect(existsSync(resolve(project, 'out/reports'))).toBe(false);
    });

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
