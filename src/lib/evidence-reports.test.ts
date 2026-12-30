import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import type {EvidenceManifest, PoolSample} from './evidence-manifest.ts';
import {assertCurrentEvidence, currentEvidence} from './evidence-pool.ts';
import {
    currentReportEvidence, evidenceChurn, evidenceSplitReport, evidenceValidationScope, physicalEvidenceForSpec
} from './evidence-reports.ts';
import {DEFAULT_VAL_RATIO, isValTuple, type SampleSplit} from './generation.ts';

vi.mock('./evidence-pool.ts', () => ({currentEvidence: vi.fn(), assertCurrentEvidence: vi.fn()}));

function sample(id: string, split: SampleSplit = 'train', spec = 'owner', view = 'explain'): PoolSample {
    return {
        split, image: {sha256: id, bytes: 42}, qaKey: 'key-' + id,
        row: {
            spec, sample_key: id, target_id: id, generator: 'numbers', view,
            file_name: id + '.png', instance: 0, attempt: 1, seed: 1, mode: 'question',
            content_fingerprint: id, task_fingerprint: id, labels: ['Addition']
        }
    };
}

function manifest(...samples: PoolSample[]): EvidenceManifest {
    const paths = samples.map(({row}, index) => ({
        key: JSON.stringify([JSON.stringify([row.target_id]), row.generator, row.view]),
        spec: row.spec, targetId: row.target_id, isolated: false, renderHash: 'render', validationAttempted: true,
        consumers: [{spec: 'consumer', dimension: 'content', ids: ['alias-' + index], plan: 'plan'}],
        bindings: [{index, selections: []}]
    }));
    return {schema: 1, renderer: 'renderer', specs: ['consumer', 'empty'], sources: {}, historical: [], samples, paths};
}

describe('physical evidence selection', () => {
    let root: string;
    beforeEach(() => {
        const scratch = fileURLToPath(new URL('../../temp/iqb-consolidation/5e/readers/', import.meta.url));
        mkdirSync(scratch, {recursive: true});
        root = mkdtempSync(resolve(scratch, 'report-'));
        for (const dir of ['generators/math/numbers', 'visuals/views/actions/explain', 'visuals/views/actions/check']) {
            const path = resolve(root, 'src', dir);
            mkdirSync(path, {recursive: true});
            writeFileSync(resolve(path, 'spec.ts'), '');
        }
    });
    afterEach(() => rmSync(root, {recursive: true, force: true}));

    it('checks one pin against current sources and propagates stale bindings to every report', async () => {
        const snapshot = {id: 'pin', manifest: manifest(sample('one'))};
        vi.mocked(currentEvidence).mockImplementationOnce(() => { throw new Error('Missing evidence'); }).mockReturnValue(snapshot);
        await expect(currentReportEvidence(root)).rejects.toThrow('Missing evidence');
        expect(assertCurrentEvidence).not.toHaveBeenCalled();
        expect(await currentReportEvidence(root)).toBe(snapshot);
        expect(assertCurrentEvidence).toHaveBeenCalledWith(root, snapshot.manifest);
        vi.mocked(assertCurrentEvidence).mockRejectedValueOnce(new Error('stale'));
        await expect(currentReportEvidence(root)).rejects.toThrow('stale');
        expect(currentEvidence).toHaveBeenCalledTimes(3);
    });

    it('reviews a retained sibling without granting extra coverage to a single-mode consumer', () => {
        const first = sample('first');
        const sibling = sample('first');
        sibling.row.mode = 'solution';
        sibling.row.sample_key = 'solution';
        const snapshot = manifest(first);
        const foreign = sample('first', 'train', 'other');
        const validation = sample('first', 'val');
        validation.row.sample_key = 'first-val';
        const otherInstance = sample('first');
        otherInstance.row.instance = 1;
        otherInstance.row.sample_key = 'first-1';
        snapshot.samples.push(foreign, validation, otherInstance, sibling);
        expect(physicalEvidenceForSpec(snapshot, 'consumer')).toEqual([first]);
        const scope = evidenceValidationScope(snapshot, 'consumer', root);
        expect(scope.samples).toEqual([first, sibling]);
        expect(scope.selected(sibling)).toBe(true);
        expect(scope.selected(foreign)).toBe(false);
        expect(evidenceSplitReport(snapshot, 'consumer')).toMatchObject({trainRows: 1, valRows: 0});
    });

    it('filters by category, path and module ID and matches the exact owner and physical bytes', () => {
        const first = sample('first');
        const other = sample('second', 'val', 'shared', 'check');
        const snapshot = manifest(first, other);
        snapshot.paths[0].bindings.push({index: 0, selections: []});
        const scope = evidenceValidationScope(snapshot, 'consumer', root, 'math', 'actions/explain');
        expect(scope.samples).toEqual([first]);
        expect(scope.selected(structuredClone(first))).toBe(true);
        expect(scope.selected(sample('first', 'train', 'foreign'))).toBe(false);
        expect(scope.selected({...first, image: other.image})).toBe(false);
        expect(evidenceValidationScope(snapshot, 'consumer', root, 'numbers', 'actions').samples).toEqual([first, other]);
        expect(evidenceValidationScope(snapshot, 'consumer', root).samples).toEqual([first, other]);
        expect(() => evidenceValidationScope(snapshot, 'consumer', root, 'unknown')).toThrow('No matching');
        expect(() => physicalEvidenceForSpec(snapshot, 'empty')).toThrow('Empty or invalid');
    });
});

describe('shared split and churn reports', () => {
    it('counts allocation by pinned identity and counts shared rows once even with many bindings', () => {
        const id = Array.from({length: 100}, (_, i) => String(i))
            .find(id => isValTuple(id, 'numbers', 'explain', DEFAULT_VAL_RATIO))!;
        const snapshot = manifest(sample(id), sample('val', 'val'), sample('extra', 'train', 'shared', 'other'));
        snapshot.samples[2].row.labels = ['Subtraction'];
        snapshot.paths[0].bindings.push({index: 1, selections: []});
        snapshot.paths.splice(1, 1);
        const report = evidenceSplitReport(snapshot, 'consumer');
        expect(report).toMatchObject({
            summary: 'consumer references 3 physical images (owner 2, shared 1).',
            trainRows: 2, valRows: 1, valShare: 1 / 3, matched: 2, trainRepresented: 2, realized: 1,
            uncoveredLabels: ['Subtraction'], uncoveredViews: ['other'], hasErrors: false
        });
        expect(evidenceSplitReport(manifest(sample(id)), 'consumer').unrealized)
            .toEqual([`alias-0 (owner:${id} · numbers/explain)`]);
    });

    it('distinguishes different missing validation paths with the same allocation totals', () => {
        const ids = Array.from({length: 100}, (_, i) => String(i))
            .filter(id => isValTuple(id, 'numbers', 'explain', DEFAULT_VAL_RATIO)).slice(0, 2);
        const snapshot = manifest(...ids.map(id => sample(id)));
        for (const index of [0, 1]) {
            const copy = structuredClone(snapshot);
            copy.samples.push(sample(ids[index], 'val'));
            copy.paths[index].bindings.push({index: 2, selections: []});
            const report = evidenceSplitReport(copy, 'consumer');
            const missing = 1 - index;
            expect(report).toMatchObject({allocated: 2, realized: 1,
                unrealized: [`alias-${missing} (owner:${ids[missing]} · numbers/explain)`]});
        }
    });

    it('detects an independently drawn solution leak and repeated tasks across owner namespaces', () => {
        const snapshot = manifest(sample('first'), sample('second', 'train', 'other'), sample('val', 'val'));
        snapshot.samples[1].row.task_fingerprint = 'first';
        snapshot.samples[1].row.target_id = 'first';
        snapshot.samples[2].row.content_fingerprint = 'first';
        snapshot.samples[2].row.mode = 'solution';
        const report = evidenceSplitReport(snapshot, 'consumer');
        expect(report.hasErrors).toBe(true);
        expect(report.leaks[0]).toMatchObject({mode: 'solution'});
        expect(report.redundancy).toHaveLength(1);
    });

    it('reads each owner file once and classifies content, attempt, seed and missing identities separately', () => {
        const snapshot = manifest(...['a', 'b', 'c', 'd', 'e'].map(id => sample(id)), sample('new', 'train', 'shared'));
        const previous = (id: string, overrides = {}) => JSON.stringify({
            sample_key: id, image_sha256: 'changed', attempt: 1, seed: 1, validated_at: '2025', ...overrides
        });
        const read = vi.fn((path: string) => path.includes('dataset-shared') ? '' : [
            previous('a'), previous('a', {image_sha256: 'a', validated_at: '2026'}), previous('a'),
            previous('b', {attempt: 2}), previous('c', {seed: 2}), previous('d'),
            previous('alias', {image_sha256: 'e', validation_cache_key: 'key-e'})
        ].join('\n'));
        expect(evidenceChurn(snapshot, 'consumer', read)).toMatchObject({
            stable: 2, added: 1, changed: 3,
            renderChanged: ['owner:d'], attemptShifted: ['owner:b'], seedSchemeChanged: ['owner:c']
        });
        expect(read.mock.calls.map(call => call[0])).toEqual([
            'cache/vqa-validation/dataset-owner/numbers.jsonl',
            'cache/vqa-validation/dataset-shared/numbers.jsonl'
        ]);
    });
});
