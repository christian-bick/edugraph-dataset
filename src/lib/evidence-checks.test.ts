import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {digestContent} from './content-identity.ts';
import {checkPhysicalSplits, repositoryEvidence} from './evidence-checks.ts';
import {bindEvidence, type EvidenceManifest} from './evidence-manifest.ts';
import {evidenceImagePath, evidenceRoot, publishEvidenceStore} from './evidence-store.ts';
import {CANONICAL_RENDERER_ID} from './render-environment.ts';

vi.mock('./spec-catalog.ts', () => ({listUnionSpecs: async () => ['first', 'second']}));
vi.mock('./evidence-catalog.ts', () => ({loadEvidenceCatalog: async () => []}));
vi.mock('./evidence-graph.ts', () => ({planEvidenceJobs: async () => []}));
vi.mock('./evidence-manifest.ts', async original => ({
    ...await original<typeof import('./evidence-manifest.ts')>(), bindEvidence: vi.fn()
}));

let project: string;
let root: string;
let manifest: EvidenceManifest;
const options = {sourceOnly: false, requireEvidence: false};
function publish(value: EvidenceManifest) {
    mkdirSync(resolve(root, 'images'), {recursive: true});
    for (const {row, image} of manifest.samples) writeFileSync(evidenceImagePath(root, image.sha256), row.mode);
    return publishEvidenceStore(root, null, value);
}
const read = (specs?: string[]) => repositoryEvidence(project, specs, options);
beforeEach(() => {
    const scratch = resolve(import.meta.dirname, '../../temp/iqb-consolidation/5c/checks');
    mkdirSync(scratch, {recursive: true});
    project = mkdtempSync(resolve(scratch, 'store-'));
    root = evidenceRoot(project);
    const specs = ['first', 'second'];
    manifest = {schema: 1, renderer: CANONICAL_RENDERER_ID, specs, sources: {}, historical: [],
        samples: ['question', 'solution'].map(mode => ({
            split: 'train', image: digestContent(mode), qaKey: mode,
            row: {mode, spec: 'first', sample_key: mode, generator: 'add', view: 'boxes', instance: 0,
                file_name: 'add/' + mode + '.png', target_id: 'target', labels: ['Addition'],
                content_fingerprint: 'sum', task_fingerprint: 'sum'}
        })),
        paths: [{key: 'add', spec: 'first', targetId: 'target', isolated: false, renderHash: 'h', validationAttempted: true,
            consumers: specs.map(spec => ({spec, ids: [spec], plan: 'hash', dimension: 'content'})),
            bindings: [{index: 0, selections: []}, {index: 1, selections: []}]}]};
    vi.mocked(bindEvidence).mockReturnValue(manifest.paths);
});
afterEach(() => rmSync(project, {recursive: true, force: true}));

it('distinguishes a clean source checkout, explicit source checks and an incomplete store', async () => {
    expect(await read()).toBeNull();
    await expect(repositoryEvidence(project, [], {...options, sourceOnly: true})).rejects.toThrow('distinct');
    await expect(repositoryEvidence(project, undefined, {...options, requireEvidence: true})).rejects.toThrow('--action=restore');
    mkdirSync(root, {recursive: true});
    await expect(read()).rejects.toThrow('Missing evidence snapshot');
    expect(await repositoryEvidence(project, undefined, {...options, sourceOnly: true})).toBeNull();
    await expect(repositoryEvidence(project, undefined, {requireEvidence: true, sourceOnly: true})).rejects.toThrow('Choose');
});

it.each([[], ['first', 'first'], ['first']].map(specs => ({specs})))('rejects missing and repeated consumers ($specs)', async ({specs}) => {
    publish({...manifest, specs});
    await expect(read(['first'])).rejects.toThrow('consumer');
});

it('verifies bindings before scoping and rejects empty, repeated and absent selections', async () => {
    publish(manifest);
    vi.mocked(bindEvidence).mockReturnValueOnce([]);
    await expect(read(['first'])).rejects.toThrow('dependencies');
    await expect(read([])).rejects.toThrow('distinct');
    await expect(read(['first', 'first'])).rejects.toThrow('distinct');
    await expect(read(['missing'])).rejects.toThrow('No shared snapshot');
});

it('checks physical rows once across both consumers without legacy folders and rejects bad bytes or a new pin', async () => {
    const pin = publish(manifest);
    const evidence = (await read())!;
    const output = {log: vi.fn()};
    checkPhysicalSplits(evidence, output);
    expect(output.log).toHaveBeenCalledWith(expect.stringContaining('Verified 2 physical samples once'));
    expect(evidence.datasets.map(entry => entry.samples.length)).toEqual([2, 2]);
    expect((await read(['second']))?.samples).toEqual(manifest.samples);
    publishEvidenceStore(root, pin.id, {...manifest, sources: {first: 'changed'}});
    expect(() => checkPhysicalSplits(evidence, output)).toThrow('snapshot changed');
    writeFileSync(evidenceImagePath(root, manifest.samples[0].image.sha256), 'corrupt');
    expect(() => checkPhysicalSplits(evidence, output)).toThrow('Restore verified image objects');
});
