import {beforeEach, describe, expect, it, vi} from 'vitest';
import {digestIdentity} from './content-identity.ts';
import {adoptEvidence, activateEvidence} from './evidence-migration.ts';

const f = vi.hoisted(() => {
    const row = {spec: 'a', sample_key: 'one', generator: 'g'};
    const source = {
        generationId: 'original', rows: (split: string) => split === 'train' ? [row] : [],
        imageIdentity: () => ({sha256: 'image', bytes: 42}), imagePath: () => 'file'
    };
    return {
        source, row, publish: vi.fn((_root, _previous, manifest) => ({manifest})), verify: vi.fn(),
        previous: vi.fn(), metadata: vi.fn(), audit: vi.fn(), ann: vi.fn(), images: vi.fn(), copy: vi.fn(),
        current: vi.fn(), plan: vi.fn(), read: vi.fn()
    };
});
vi.mock('./dataset-image-audit.ts', () => ({auditSnapshotImages: f.images}));
vi.mock('./dataset-manifest.ts', () => ({
    buildDatasetManifest: vi.fn(), datasetFreshnessIssues: f.metadata, datasetRendererIssues: () => []
}));
vi.mock('./dataset-store.ts', () => ({readDatasetSnapshot: f.read}));
vi.mock('./evidence-catalog.ts', () => ({loadEvidenceCatalog: async () => [{spec: 'a', tuples: []}]}));
vi.mock('./evidence-graph.ts', () => ({planEvidenceJobs: vi.fn()}));
vi.mock('./evidence-manifest.ts', async original => ({
    ...await original<typeof import('./evidence-manifest.ts')>(), bindEvidence: () => []
}));
vi.mock('./evidence-pool.ts', () => ({auditEvidence: f.audit, currentEvidence: f.current, evidenceRoot: () => 'pool'}));
vi.mock('./evidence-qa.ts', () => ({evidenceQaKeys: () => ['review'], verifyEvidenceQa: f.verify}));
vi.mock('./evidence-store.ts', async original => ({
    ...await original<typeof import('./evidence-store.ts')>(),
    copyEvidenceSnapshot: f.copy, publishEvidenceStore: f.publish, putEvidenceImage: vi.fn(), readEvidenceStore: f.previous,
    readEvidenceId: () => f.previous()?.id ?? null
}));
vi.mock('./label-dependency-inspection.ts', () => ({inspectLabelDependencyCoverage: f.ann}));
vi.mock('./model-catalog.ts', () => ({loadGeneratorModelCatalog: vi.fn(), loadViewModelCatalog: vi.fn()}));
vi.mock('./shared-evidence.ts', () => ({planSharedEvidence: f.plan}));
vi.mock('./spec-validator.ts', () => ({loadMatchingTargets: vi.fn()}));

beforeEach(() => {
    vi.resetAllMocks();
    f.read.mockReturnValue(f.source);
    f.images.mockReturnValue({issues: []});
    f.ann.mockResolvedValue({failures: []});
    f.metadata.mockReturnValue([]);
    f.plan.mockImplementation((_, samples) => ({paths: [{status: 'adopt', issues: []}], samples, unmatched: []}));
});
describe('verified adoption and recovery', () => {
    it('requires complete source QA, verifies the candidate before swapping, and only repeats an identical import', async () => {
        f.verify.mockImplementationOnce(({imagePath}) => {
            expect(() => imagePath('unexpected')).toThrow('Offline');
        });
        const {manifest} = await adoptEvidence('project');
        expect(manifest.sources).toEqual({a: 'original'});
        expect(manifest.samples).toHaveLength(1);
        expect(f.verify).toHaveBeenCalledBefore(f.audit);
        expect(f.audit).toHaveBeenCalledBefore(f.publish);
        f.current.mockReturnValueOnce({id: digestIdentity(manifest)});
        expect((await adoptEvidence('project')).manifest).toEqual(manifest);
        f.current.mockReturnValueOnce({id: 'changed'});
        await expect(adoptEvidence('project')).rejects.toThrow('already active');
        expect(f.publish).toHaveBeenCalledTimes(2);
    });
    it('never promotes stale, foreign, incomplete, unaudited or conflicting input', async () => {
        f.read.mockReturnValueOnce({});
        await expect(adoptEvidence('project')).rejects.toThrow('Missing source');
        f.metadata.mockReturnValueOnce(['stale']);
        await expect(adoptEvidence('project')).rejects.toThrow('stale');
        f.images.mockReturnValueOnce({issues: ['corrupt']});
        await expect(adoptEvidence('project')).rejects.toThrow('corrupt');
        f.ann.mockResolvedValueOnce({failures: ['bad']});
        await expect(adoptEvidence('project')).rejects.toThrow('annotations');
        f.read.mockReturnValueOnce({...f.source, rows: () => [{spec: 'b'}]});
        await expect(adoptEvidence('project')).rejects.toThrow('Foreign');
        f.verify.mockRejectedValueOnce(new Error('missing review'));
        await expect(adoptEvidence('project')).rejects.toThrow('missing review');
        f.plan.mockReturnValueOnce({paths: [{status: 'missing'}], unmatched: []});
        await expect(adoptEvidence('project')).rejects.toThrow('Cannot migrate');
        expect(f.publish).not.toHaveBeenCalled();
    });
    it('surfaces recovery instructions for a broken archive without advancing the pointer', async () => {
        f.copy.mockImplementationOnce(() => { throw new Error('Bad manifest'); });
        await expect(activateEvidence('project', 'clean', 'pin', 'archive')).rejects.toThrow(/Bad manifest.*--action=restore/);
        expect(f.publish).not.toHaveBeenCalled();
    });
    it('copies a pin into a clean root and refuses rollback if its current audit fails', async () => {
        const manifest = {samples: []};
        f.copy.mockReturnValueOnce({manifest});
        await activateEvidence('project', 'clean', 'pin', 'archive');
        expect(f.copy).toHaveBeenCalledWith('archive', 'clean', 'pin');
        expect(f.publish).toHaveBeenCalledWith('clean', null, manifest);
        f.previous.mockReturnValue({id: 'active', manifest});
        f.audit.mockRejectedValueOnce(new Error('mismatch'));
        await expect(activateEvidence('project', 'clean', 'pin')).rejects.toThrow('mismatch');
        expect(f.publish).toHaveBeenCalledTimes(1);
        await activateEvidence('project', 'clean', 'pin');
        expect(f.publish).toHaveBeenLastCalledWith('clean', 'active', manifest);
    });
});
