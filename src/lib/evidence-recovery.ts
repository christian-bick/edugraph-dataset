import type {EvidenceManifest} from './evidence-manifest.ts';
import {auditEvidence} from './evidence-pool.ts';
import {
    copyEvidenceSnapshot, evidenceRead, publishEvidenceStore, readEvidenceId, readEvidenceStore, withEvidenceStage
} from './evidence-store.ts';

/** Restore into a clean directory, or reinstate a historical pin after a complete offline audit. */
export async function activateEvidence(projectRoot: string, root: string, id: string, source?: string) {
    const prior = evidenceRead(() => readEvidenceId(root));
    return withEvidenceStage(root, prior, async () => {
        const candidate = evidenceRead(() => source
            ? copyEvidenceSnapshot<EvidenceManifest>(source, root, id)
            : readEvidenceStore<EvidenceManifest>(root, id)!);
        await auditEvidence(projectRoot, candidate.manifest, {}, root);
        return publishEvidenceStore(root, prior, candidate.manifest);
    });
}
