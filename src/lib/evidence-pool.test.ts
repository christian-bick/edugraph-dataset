import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {digestContent} from './content-identity.ts';
import {type EvidenceManifest, type PoolSample, bindEvidence} from './evidence-manifest.ts';
import {assertCurrentEvidence, auditEvidence, currentEvidence, evidenceRoot, inspectPhysicalEvidence, readSharedSelection} from './evidence-pool.ts';
import {verifyEvidenceQa} from './evidence-qa.ts';
import {evidenceImagePath, publishEvidenceStore, putEvidenceImage} from './evidence-store.ts';
import {inspectLabelDependencyCoverage} from './label-dependency-inspection.ts';
import {CANONICAL_RENDERER_ID} from './render-environment.ts';

vi.mock('./evidence-catalog.ts', () => ({loadEvidenceCatalog: async () => []}));
vi.mock('./evidence-graph.ts', () => ({planEvidenceJobs: async () => []}));
vi.mock('./evidence-qa.ts', () => ({verifyEvidenceQa: vi.fn()}));
vi.mock('./evidence-manifest.ts', async importOriginal => ({
    ...await importOriginal<typeof import('./evidence-manifest.ts')>(), bindEvidence: vi.fn()
}));
vi.mock('./label-dependency-inspection.ts', () => ({inspectLabelDependencyCoverage: vi.fn(async ({snapshot}) => {
    expect(snapshot.rows('train')[0].spec).toBe('owner');
    return {failures: []};
})}));

let project: string;
let root: string;
let manifest: EvidenceManifest;
function sample(split: 'train' | 'val', key: string): PoolSample {
    const image = digestContent(key);
    writeFileSync(evidenceImagePath(root, image.sha256), key);
    return {image, split, qaKey: key, row: {
        file_name: 'gen/' + key + '.png', target_id: key, spec: 'owner', sample_key: key,
        generator: 'gen', view: 'view', labels: ['Addition'], instance: 0, mode: 'question',
        content_fingerprint: key, task_fingerprint: key
    }};
}
beforeEach(() => {
    vi.clearAllMocks();
    const temp = fileURLToPath(new URL('../../temp/phase3b/', import.meta.url));
    mkdirSync(temp, {recursive: true});
    project = mkdtempSync(resolve(temp, 'pool-'));
    root = evidenceRoot(project);
    mkdirSync(resolve(root, 'images'), {recursive: true});
    manifest = {
        schema: 1, renderer: CANONICAL_RENDERER_ID, sources: {}, specs: ['alpha'], historical: [],
        samples: [sample('train', 'first'), sample('val', 'second')],
        paths: [{key: JSON.stringify(['["Addition"]','gen','view']), spec: 'owner', targetId: 'original',
            renderHash: 'r', validationAttempted: true, isolated: false,
            bindings: [0,1].map(index => ({index, selections: []})),
            consumers: [{spec: 'alpha', ids: ['request'], plan: 'hash', dimension: 'content'}]}]
    };
    vi.mocked(bindEvidence).mockReturnValue(manifest.paths);
});
afterEach(() => rmSync(project, {recursive: true, force: true}));

describe('evidence pool consumers', () => {
    it('requires a shared pin even in a checkout with only an independent dataset', async () => {
        const legacy = resolve(project, 'legacy');
        await expect(readSharedSelection(legacy, ['alpha'], false)).rejects.toThrow('--from-lock');
        mkdirSync(resolve(legacy, 'out/dataset-alpha'), {recursive: true});
        await expect(readSharedSelection(legacy, ['alpha'], true)).rejects.toThrow('--action=restore');
        expect(verifyEvidenceQa).not.toHaveBeenCalled();
    });

    it('serves pinned references without rewriting the physical source and runs QA only for strict reads', async () => {
        await expect(readSharedSelection(project, ['alpha'], false)).rejects.toThrow('--action=restore');
        const pin = publishEvidenceStore(root, null, manifest);
        expect(currentEvidence(project).id).toBe(pin.id);
        const preview = await readSharedSelection(project, undefined, false);
        expect(preview.evidenceId).toBe(pin.id);
        expect(preview.samples[0].row.target_id).toBe('request');
        expect(preview.samples[0].image).toEqual(manifest.samples[0].image);
        expect(verifyEvidenceQa).not.toHaveBeenCalled();
        const result = await readSharedSelection(project, ['alpha'], true);
        expect(result).toEqual(preview);
        const options = vi.mocked(verifyEvidenceQa).mock.calls[0][0];
        expect(options.imagePath(manifest.samples[0].image.sha256)).toBe(result.samples[0].imagePath);
        expect(options.samples[0].row.spec).toBe('owner');
        await expect(readSharedSelection(project, ['alpha'], true, ['alpha'])).resolves.toEqual(preview);
        await expect(readSharedSelection(project, ['alpha'], true, ['other'])).rejects.toThrow('not eligible');
        rmSync(resolve(root, 'current.json'));
        await expect(readSharedSelection(project, undefined, false)).rejects.toThrow('Restore');
    });
    it('guides recovery for a corrupt pointer, missing manifest, incompatible renderer or corrupt digest', () => {
        const pointer = resolve(root, 'current.json');
        writeFileSync(pointer, 'invalid');
        expect(() => currentEvidence(project)).toThrow('--action=restore');
        rmSync(pointer);
        const {id} = publishEvidenceStore(root, null, {...manifest, renderer: 'old'});
        expect(() => currentEvidence(project)).toThrow(/renderer.*--action=restore/);
        const file = resolve(root, 'manifests', id + '.json');
        writeFileSync(file, 'damaged');
        expect(() => currentEvidence(project)).toThrow(/integrity.*--action=restore/);
        rmSync(file);
        expect(() => currentEvidence(project)).toThrow(/ENOENT.*--action=restore/);
    });
    it('verifies a required pin before audit and rejects a replacement during the strict read', async () => {
        const read = (pin: string) => readSharedSelection(project, ['alpha'], true, ['alpha'], pin);
        const {id} = publishEvidenceStore(root, null, manifest);
        await expect(read('b'.repeat(64))).rejects.toThrow('Expected shared evidence pin');
        expect(bindEvidence).not.toHaveBeenCalled();
        expect(verifyEvidenceQa).not.toHaveBeenCalled();
        await expect(read(id)).resolves.toMatchObject({evidenceId: id});
        expect(verifyEvidenceQa).toHaveBeenCalledOnce();
        vi.mocked(verifyEvidenceQa).mockImplementationOnce(async () => {
            publishEvidenceStore(root, id, {...manifest, sources: {alpha: 'new'}});
        });
        await expect(read(id)).rejects.toThrow('snapshot changed');
    });

    it('identifies the affected owner and consumers when a stored binding disappears', async () => {
        const damaged = structuredClone(manifest);
        damaged.paths[0].bindings.pop();
        const {id} = publishEvidenceStore(root, null, damaged);
        await expect(readSharedSelection(project, ['alpha'], true)).rejects.toThrow(
            /dependencies or associations changed.*owner:original.*alpha:request/);
        expect(currentEvidence(project).id).toBe(id);
        expect(verifyEvidenceQa).not.toHaveBeenCalled();
    });

    it('refuses stale bindings, training-only releases and annotation failures before QA', async () => {
        vi.mocked(bindEvidence).mockReturnValueOnce([]);
        await expect(assertCurrentEvidence(project, manifest)).rejects.toThrow('dependencies');
        manifest.paths[0].validationAttempted = false;
        await expect(auditEvidence(project, manifest)).rejects.toThrow('Training-only');
        manifest.paths[0].validationAttempted = true;
        vi.mocked(inspectLabelDependencyCoverage).mockResolvedValueOnce({failures: ['bad']} as unknown as Awaited<ReturnType<typeof inspectLabelDependencyCoverage>>);
        await expect(auditEvidence(project, manifest)).rejects.toThrow('annotation');
        expect(verifyEvidenceQa).not.toHaveBeenCalled();
    });
    it('checks split fingerprints, unique output paths and actual image bytes', () => {
        const [a,b] = manifest.samples;
        expect(inspectPhysicalEvidence(root, manifest.samples)).toEqual({train: 1, validation: 1, checked: 2, warnings: 0});
        expect(() => inspectPhysicalEvidence(root, [a,a])).toThrow('Duplicate');
        b.row.content_fingerprint = a.row.content_fingerprint;
        expect(() => inspectPhysicalEvidence(root, [a,b])).toThrow('split conflict');
        writeFileSync(evidenceImagePath(root, a.image.sha256), 'corrupt');
        expect(() => inspectPhysicalEvidence(root, [a])).toThrow('integrity');
    });

    it.each([
        ['labels', {labels: ['Subtraction']}, 'conflicting labels'],
        ['mode', {mode: 'solution'}, 'conflicting question/solution flags']
    ] as const)('rejects shared PNG bytes with conflicting %s before QA', async (_, change, issue) => {
        const [first, second] = manifest.samples;
        first.image = putEvidenceImage(root, fileURLToPath(new URL('../../public/favicon.png', import.meta.url)));
        second.split = first.split;
        second.image = first.image;
        expect(inspectPhysicalEvidence(root, manifest.samples)).toMatchObject({checked: 2, warnings: 1});
        Object.assign(second.row, change);
        await expect(auditEvidence(project, manifest)).rejects.toThrow(issue);
        expect(verifyEvidenceQa).not.toHaveBeenCalled();
    });
});
