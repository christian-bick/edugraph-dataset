import {execFileSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {digestContent, digestFile} from './content-identity.ts';
import {buildCoverageBundles} from './coverage-bundles.ts';
import {publishEvidenceStore} from './evidence-store.ts';
import {writeReleaseSupervision} from './lens-supervision-release.ts';
import {stageReleaseAssets} from './release-assets.ts';
import {prepareReleaseEvidence} from './release-evidence.ts';
import {releaseInputs} from './release-inputs.ts';
import {prepareRelease, verifyRelease} from './release-preparation.ts';
import {releaseReceipt} from './release-receipt.ts';

vi.mock('node:child_process', async original => ({
    ...await original<typeof import('node:child_process')>(), execFileSync: vi.fn()
}));
vi.mock('./coverage-bundles.ts', () => ({buildCoverageBundles: vi.fn()}));
vi.mock('./coverage-publication.ts', () => ({publishCoverage: vi.fn()}));
vi.mock('./coverage-report.ts', () => ({writeCoverageReport: vi.fn()}));
vi.mock('./label-lens-release.ts', () => ({
    buildLabelLensRelease: () => ({schema_version: 2}), LABEL_LENS_FILE: 'label-lenses.json',
    DEFAULT_LABEL_LENS_REPOSITORY: 'owner/exercises'
}));
vi.mock('./lens-supervision-release.ts', () => ({writeReleaseSupervision: vi.fn()}));
vi.mock('./release-assets.ts', () => ({stageReleaseAssets: vi.fn()}));
vi.mock('./release-evidence.ts', () => ({prepareReleaseEvidence: vi.fn()}));
vi.mock('./release-inputs.ts', () => ({releaseInputs: vi.fn()}));
vi.mock('./release-receipt.ts', () => ({releaseReceipt: vi.fn()}));

const scratch = resolve(import.meta.dirname, '../../temp/iqb-consolidation/5d/preparation');
const manifest = {samples: []};
const inputs = {
    revision: 'v1.0.0-01', sourceSha: 'a'.repeat(40), generatedAt: '2025-01-01T00:00:00.000Z',
    specNames: ['first', 'second'], pin: '', drawLock: 'lock', reviews: 'reviews', policy: 'policy'
};
const files = new Map([['train/metadata.jsonl', digestContent('metadata')]]);
const lensFiles = new Map([['label-lenses.json', digestContent('catalog')], ['lens-supervision.json', digestContent('sidecar')]]);
const supervision = [{split: 'train', file_name: 'example/image.png'}];
let root: string;
const path = (name: string) => resolve(root, name);
const receipt = 'temp/release-assets/receipt.json';
const store = 'out/.shared-evidence';
function write(name: string, value: string) {
    mkdirSync(dirname(path(name)), {recursive: true});
    writeFileSync(path(name), value);
}
const run = vi.fn((name: string, ..._args: string[]) => {
    if (name === 'generate-dataset-container') {
        expect(publishEvidenceStore(path(store), null, manifest).id).toBe(inputs.pin);
    }
    if (name === 'generate-standards-graph') {
        for (const file of ['standards-graph.json', 'standards-graph.schema.json', 'release-manifest.json']) {
            write('out/dataset/' + file, file);
        }
    }
});

beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    root = mkdtempSync(resolve(scratch, 'case-'));
    inputs.pin = publishEvidenceStore(path('reference'), null, manifest).id;
    vi.mocked(execFileSync).mockReturnValue(Buffer.from('tracked'));
    vi.mocked(prepareReleaseEvidence).mockImplementation(async ({indexPath}) => {
        write(indexPath, 'verified');
        return {files, supervision} as Awaited<ReturnType<typeof prepareReleaseEvidence>>;
    });
    vi.mocked(stageReleaseAssets).mockImplementation(() => write('temp/github-release/asset-index.json', 'verified'));
    vi.mocked(writeReleaseSupervision).mockReturnValue(lensFiles);
    vi.mocked(releaseInputs).mockResolvedValue(inputs);
    vi.mocked(releaseReceipt).mockReturnValue({inputs} as ReturnType<typeof releaseReceipt>);
});

afterEach(() => {
    vi.clearAllMocks();
    rmSync(root, {recursive: true, force: true});
});

describe('one offline release operation', () => {
    it('rebuilds and audits once, checks each consumer and seals both payloads', async () => {
        write('out/.render-cache/images/optional.png', 'discardable');
        const hash = await prepareRelease(root, inputs, run);
        expect(hash).toEqual(digestFile(path(receipt)).sha256);
        expect(prepareReleaseEvidence).toHaveBeenCalledTimes(1);
        expect(prepareReleaseEvidence).toHaveBeenCalledWith(expect.objectContaining(inputs));
        expect(run.mock.calls.map(([name]) => name)).toEqual([
            'generate-dataset-container', 'validate-asset-index', 'validate-asset-index',
            'generate-label-lenses', 'validate-label-lenses', 'generate-standards-graph',
            'validate-coverage', 'generate-standards-graph'
        ]);
        expect(run.mock.calls[0]).toContain('--from-lock');
        expect(run.mock.calls[1]).toContain('--spec=first');
        expect(run.mock.calls[2]).toContain('--spec=second');
        expect(run.mock.calls[5]).toContain('--with-supervision');
        expect(run.mock.calls.at(-1)).toContain('--with-supervision');
        expect(run.mock.calls.at(-1)).toContain('--check');
        expect(execFileSync).toHaveBeenCalledWith('python', expect.any(Array), expect.any(Object));
        expect(buildCoverageBundles).toHaveBeenCalledWith(expect.objectContaining({
            generatedAt: inputs.generatedAt, sourceSha: inputs.sourceSha, sourceRef: inputs.revision,
            channel: 'latest', rebuildGraph: true
        }));
        expect(readFileSync(path('out/dataset/README.md'), 'utf8')).toBe('tracked');
        expect(writeReleaseSupervision).toHaveBeenCalledExactlyOnceWith(root, {schema_version: 2}, inputs.pin, supervision);
        expect(releaseReceipt).toHaveBeenCalledWith(root, inputs, new Map([...files, ...lensFiles]));
        verifyRelease(root, inputs, hash);
        expect(prepareReleaseEvidence).toHaveBeenCalledTimes(1);
    });

    it('never resumes a previous stage', async () => {
        write(receipt, 'old');
        await expect(prepareRelease(root, inputs, run)).rejects.toThrow('clean checkout');
        expect(run).not.toHaveBeenCalled();
    });

    it('does not stage on a failed review or missing consumer evidence', async () => {
        vi.mocked(prepareReleaseEvidence).mockRejectedValueOnce(new Error('stale QA'));
        await expect(prepareRelease(root, inputs, run)).rejects.toThrow('stale QA');
        expect(stageReleaseAssets).not.toHaveBeenCalled();
        expect(releaseReceipt).not.toHaveBeenCalled();
    });

    it('fails before sealing an index changed after tracing', async () => {
        vi.mocked(stageReleaseAssets).mockImplementationOnce(() => write('temp/github-release/asset-index.json', 'other'));
        await expect(prepareRelease(root, inputs, run)).rejects.toThrow('Staged index');
        expect(releaseReceipt).not.toHaveBeenCalled();
    });

    it('refuses a change of provenance during preparation', async () => {
        vi.mocked(releaseInputs).mockResolvedValueOnce({...inputs, reviews: 'changed'});
        await expect(prepareRelease(root, inputs, run)).rejects.toThrow('inputs changed');
        expect(releaseReceipt).not.toHaveBeenCalled();
    });

    it('checks the saved receipt, recomputed bytes and active evidence immediately before upload', async () => {
        const hash = await prepareRelease(root, inputs, run);
        expect(() => verifyRelease(root, inputs, 'f'.repeat(64))).toThrow('receipt');
        vi.mocked(releaseReceipt).mockReturnValueOnce({} as ReturnType<typeof releaseReceipt>);
        expect(() => verifyRelease(root, inputs, hash)).toThrow('payload');
        write(receipt, 'modified');
        expect(() => verifyRelease(root, inputs, hash)).toThrow('receipt');
        write(store + '/manifests/' + inputs.pin + '.json', '{}');
        expect(() => verifyRelease(root, inputs, hash)).toThrow('integrity');
        write(store + '/current.json', JSON.stringify({schema_version: 1, id: 'b'.repeat(64)}));
        expect(() => verifyRelease(root, inputs, hash)).toThrow('snapshot changed');
    });
});
