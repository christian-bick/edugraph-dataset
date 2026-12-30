import {digestIdentity} from './content-identity.ts';
import {auditEvidenceImages} from './dataset-image-audit.ts';
import {annotationSnapshots} from './evidence-annotations.ts';
import {loadEvidenceCatalog} from './evidence-catalog.ts';
import {planEvidenceJobs} from './evidence-graph.ts';
import {
    bindEvidence, checkManifest, type EvidenceManifest, type PoolSample, projectEvidence, projectReleaseEvidence
} from './evidence-manifest.ts';
import {type EvidenceQaOptions, verifyEvidenceQa} from './evidence-qa.ts';
import {activeProjectPin, assertEvidencePin, evidenceImagePath, evidenceRead, evidenceRoot, readEvidenceStore} from './evidence-store.ts';
import {inspectLabelDependencyCoverage} from './label-dependency-inspection.ts';
import {findCrossSplitLeaks, findWithinSplitRedundancy} from './split-report.ts';

export {evidenceRoot};

/** Explicit pins can come from an offline archive, independently of any active pointer. */
export function pinnedEvidence(root: string, id?: string) {
    return evidenceRead(() => {
        const snapshot = readEvidenceStore<EvidenceManifest>(root, id);
        if (!snapshot) throw new Error('Missing evidence snapshot.');
        checkManifest(snapshot.manifest);
        return snapshot;
    });
}

export function currentEvidence(projectRoot: string) {
    return pinnedEvidence(evidenceRoot(projectRoot), activeProjectPin(projectRoot));
}

export function inspectPhysicalEvidence(root: string, samples: PoolSample[]) {
    const paths = new Set<string>();
    const rows = {train: [] as PoolSample['row'][], val: [] as PoolSample['row'][]};
    for (const {row, split} of samples) {
        const path = split + '/' + row.file_name;
        if (paths.has(path)) throw new Error(`Duplicate output path: ${path}`);
        paths.add(path);
        rows[split].push({...row, target_id: JSON.stringify([row.spec, row.target_id])});
    }
    const conflicts = [
        ...findCrossSplitLeaks(rows.train, rows.val),
        ...findWithinSplitRedundancy(rows.train, 'train'), ...findWithinSplitRedundancy(rows.val, 'validation')
    ];
    if (conflicts.length) throw new Error(`Shared evidence split conflict: ${JSON.stringify(conflicts.slice(0, 5))}`);
    const audit = auditEvidenceImages(root, samples);
    if (audit.issues.length) throw new Error(audit.issues.slice(0, 5).join('\n') + '\nRestore verified image objects before retrying.');
    return {checked: audit.checked, warnings: audit.warnings.length, train: rows.train.length, validation: rows.val.length};
}

async function verifyAnnotations(projectRoot: string, manifest: EvidenceManifest) {
    for (const {spec, snapshot} of annotationSnapshots(manifest, 'shared', manifest.specs, true)) {
        const report = await inspectLabelDependencyCoverage({projectRoot, spec, snapshot});
        if (report.failures.length) throw new Error(`Shared annotation issues for ${spec}: ${JSON.stringify(report.failures.slice(0, 5))}`);
    }
}

export async function assertCurrentEvidence(projectRoot: string, manifest: EvidenceManifest) {
    checkManifest(manifest);
    const specs = await loadEvidenceCatalog(manifest.specs);
    const jobs = await planEvidenceJobs(projectRoot, specs, manifest.paths);
    const paths = bindEvidence(jobs, manifest.samples);
    if (digestIdentity(paths) !== digestIdentity(manifest.paths)) {
        // Locate the first divergent path only on failure, including a trailing retired path.
        const path = paths.find((entry, index) => JSON.stringify(entry) !== JSON.stringify(manifest.paths[index]))
            ?? manifest.paths[paths.length];
        const consumers = path.consumers.flatMap(({spec, ids}) => ids.map(id => `${spec}:${id}`));
        throw new Error('Shared evidence dependencies or associations changed. Run affected generation. ' +
            `Owner ${path.spec}:${path.targetId}, consumers ${consumers.join(', ')}.`);
    }
}

type QaOptions = Pick<EvidenceQaOptions, 'evidenceId' | 'live' | 'concurrency' | 'selected' | 'force' | 'logPrompt' | 'retryFailed'>;

export async function auditEvidence(projectRoot: string, manifest: EvidenceManifest, options: QaOptions = {},
    root = evidenceRoot(projectRoot)): Promise<void> {
    await assertCurrentEvidence(projectRoot, manifest);
    if (manifest.paths.some(path => !path.validationAttempted)) throw new Error('Training-only evidence requires a full generation.');
    inspectPhysicalEvidence(root, manifest.samples);
    await verifyAnnotations(projectRoot, manifest);
    await verifyEvidenceQa({
        ...options, projectRoot, consumers: manifest.specs, samples: manifest.samples, historical: manifest.historical,
        imagePath: hash => evidenceImagePath(root, hash)
    });
}

export async function readSharedSelection(projectRoot: string, specNames: readonly string[] | undefined, strict: boolean,
    eligibleSpecs?: readonly string[], expectedPin?: string) {
    const current = currentEvidence(projectRoot);
    if (expectedPin !== undefined && current.id !== expectedPin) {
        throw new Error(`Expected shared evidence pin ${expectedPin}, found ${current.id}.`);
    }
    const {manifest} = current;
    if (strict) await auditEvidence(projectRoot, manifest);
    else {
        await assertCurrentEvidence(projectRoot, manifest);
        inspectPhysicalEvidence(evidenceRoot(projectRoot), manifest.samples);
    }
    const {samples, targetLabels} = eligibleSpecs
        ? projectReleaseEvidence(manifest, eligibleSpecs, specNames)
        : projectEvidence(manifest, specNames ?? manifest.specs);
    if (expectedPin !== undefined) assertEvidencePin(evidenceRoot(projectRoot), expectedPin);
    return {
        evidenceId: current.id, manifest,
        samples: samples.map(({row, split, image}) => ({row, split, image, imagePath: evidenceImagePath(evidenceRoot(projectRoot), image.sha256)})),
        targetLabels
    };
}
