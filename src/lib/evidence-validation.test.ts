import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import type {EvidenceManifest, PoolSample} from './evidence-manifest.ts';
import {auditEvidence, currentEvidence} from './evidence-pool.ts';
import {EvidenceQaFinding, evidenceReviewCaches} from './evidence-qa.ts';
import {evidenceRoot, publishEvidenceStore} from './evidence-store.ts';
import {generateValidationReport, validateSharedEvidence} from './evidence-validation.ts';

vi.mock('./evidence-pool.ts', () => ({currentEvidence: vi.fn(), auditEvidence: vi.fn()}));

let root: string;
let reportPath: string;
let id: string;
let manifest: EvidenceManifest;
const audit = {audit: true, reportOnly: false};
const run = (options = audit) => validateSharedEvidence(root, 'alias', {...options, reportPath});
const sample = (mode: string, split: 'train' | 'val'): PoolSample => ({
    split, qaKey: mode, image: {sha256: mode, bytes: 42},
    row: {mode, spec: 'owner', sample_key: `physical#add#sum#${split}#${mode}#inst:0`,
        generator: 'add', view: 'sum', file_name: mode + '.png', target_id: 'physical',
        instance: 0, attempt: 2, seed: 7, content_fingerprint: split, task_fingerprint: split}
});
function verdict(key: string, pass: boolean) {
    return JSON.stringify({validation_cache_key: key, sample_key: 'another-draw', evaluation: {
        pass, reasoning: 'review', general_checks: {}, label_checks: [{label: 'Addition', verdict: 'not_defendable', evidence: 'reason'}]
    }});
}
beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const scratch = resolve(import.meta.dirname, '../../temp/iqb-consolidation/5c/validation');
    mkdirSync(scratch, {recursive: true});
    root = mkdtempSync(resolve(scratch, 'report-'));
    reportPath = resolve(root, 'report.md');
    id = publishEvidenceStore(evidenceRoot(root), null, {revision: 1}).id;
    const samples = [sample('question', 'train'), sample('solution', 'train'), sample('question', 'val')];
    manifest = {schema: 1, renderer: 'renderer', specs: ['alias'], sources: {}, historical: [], samples,
        paths: [{key: 'add', spec: 'owner', targetId: 'physical', validationAttempted: true, renderHash: 'r', isolated: false,
            consumers: [{spec: 'alias', ids: ['logical'], plan: 'hash', dimension: 'content'}],
            bindings: [{index: 0, selections: []}, {index: 2, selections: []}]}]};
    vi.mocked(currentEvidence).mockReturnValue({id, manifest});
});
afterEach(() => {
    vi.restoreAllMocks();
    rmSync(root, {recursive: true, force: true});
});

it('falls through only without an adopted store and never enables live QA in an audit', async () => {
    vi.mocked(currentEvidence).mockReturnValueOnce(null);
    expect(await run()).toBe(false);
    await expect(validateSharedEvidence(root, 'alias', {...audit, generator: 'add'})).rejects.toThrow('complete dataset');
    await expect(validateSharedEvidence(root, 'alias', {...audit, view: 'sum'})).rejects.toThrow('complete dataset');
    expect(await run()).toBe(true);
    expect(auditEvidence).toHaveBeenCalledExactlyOnceWith(root, manifest, {});
    expect(existsSync(reportPath)).toBe(false);
    expect(existsSync(resolve(root, 'cache'))).toBe(false);
});

it('reports offline QA findings only on request, never excusing bad evidence or pin changes', async () => {
    const report = {...audit, reportOnly: true};
    vi.mocked(auditEvidence).mockRejectedValue(new EvidenceQaFinding('missing judgment'));
    await expect(run()).rejects.toThrow('missing judgment');
    expect(await run(report)).toBe(true);
    expect(console.error).toHaveBeenCalledWith('missing judgment');
    vi.mocked(auditEvidence).mockRejectedValueOnce(new Error('bad binding'));
    await expect(run(report)).rejects.toThrow('bad binding');
    publishEvidenceStore(evidenceRoot(root), id, {revision: 2});
    await expect(run(report)).rejects.toThrow('snapshot changed');
    expect(existsSync(reportPath)).toBe(false);
});

it('selects physical partners, reads owner verdicts and prints replayable consumer commands', async () => {
    const dir = resolve(root, 'cache/vqa-validation/dataset-owner');
    mkdirSync(dir, {recursive: true});
    writeFileSync(resolve(dir, 'add.jsonl'), [verdict('question', true), verdict('solution', false)].join('\n'));
    await expect(validateSharedEvidence(root, 'alias', {...audit, audit: false, force: true, concurrency: 2, reportPath}))
        .rejects.toThrow('VQA validation failed');
    const options = vi.mocked(auditEvidence).mock.calls[0][2]!;
    expect(options).toMatchObject({live: true, evidenceId: id, concurrency: 2, force: true});
    expect(manifest.samples.filter(options.selected!)).toHaveLength(3);
    const text = readFileSync(reportPath, 'utf8');
    expect(text).toContain('**Passed** | 2');
    expect(text).toContain('**Failed** | 1');
    expect(text).toContain(`--sample="${manifest.samples[1].row.sample_key}" --spec=alias`);
    expect(text).toContain('NOT DEFENDABLE');
    expect(text).toContain(id);
    expect(existsSync(resolve(root, 'cache/vqa-validation/dataset-alias'))).toBe(false);
    writeFileSync(resolve(dir, 'add.jsonl'), [verdict('question', true), verdict('solution', true)].join('\n'));
    expect(await run({...audit, audit: false})).toBe(true);
    expect(readFileSync(reportPath, 'utf8')).toContain('No failures detected');
});

it('retains the partial report when a request fails and never claims an uncached pass', async () => {
    vi.mocked(auditEvidence).mockRejectedValue(new EvidenceQaFinding('partial request'));
    await expect(run({...audit, audit: false})).rejects.toThrow('partial request');
    expect(await run({audit: false, reportOnly: true})).toBe(true);
    const text = readFileSync(reportPath, 'utf8');
    expect(text).toContain('partial request');
    expect(text).toContain('3 uncached');
    expect(text).not.toContain('No failures detected');
    const report = generateValidationReport('owner', [{entry: manifest.samples[0].row}], reportPath,
        evidenceReviewCaches(root).managerFor, []);
    expect(report.counts.uncached).toBe(1);
});
