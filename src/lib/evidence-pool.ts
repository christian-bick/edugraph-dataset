import {resolve} from 'node:path';
import {digestIdentity} from './content-identity.ts';
import {auditDatasetImageSamples} from './dataset-image-audit.ts';
import {toPublishedMetadataRow} from './dataset-merge.ts';
import {emptyDatasetSnapshot} from './dataset-store.ts';
import {loadEvidenceCatalog} from './evidence-catalog.ts';
import {planEvidenceJobs} from './evidence-graph.ts';
import {bindEvidence, checkManifest, type EvidenceManifest, type PoolSample, projectEvidence} from './evidence-manifest.ts';
import {type EvidenceQaOptions, verifyEvidenceQa} from './evidence-qa.ts';
import {activeEvidenceId, evidenceImagePath, readEvidenceStore} from './evidence-store.ts';
import {inspectLabelDependencyCoverage} from './label-dependency-inspection.ts';
import {findCrossSplitLeaks, findWithinSplitRedundancy} from './split-report.ts';

export const evidenceRoot = (projectRoot: string) => resolve(projectRoot, 'out', '.shared-evidence');
export function currentEvidence(projectRoot: string) {
    const root = evidenceRoot(projectRoot);
    const id = activeEvidenceId(root);
    return id ? readEvidenceStore<EvidenceManifest>(root, id) : null;
}

export function inspectPhysicalEvidence(root: string, samples: PoolSample[]) {
    const paths = new Set<string>();
    const rows = {train: [] as PoolSample['row'][], val: [] as PoolSample['row'][]};
    const images = samples.map(({row, image, split}) => {
        const {labels, solution} = toPublishedMetadataRow(row);
        const path = split + '/' + row.file_name;
        if (paths.has(path)) throw new Error(`Duplicate output path: ${path}`);
        paths.add(path);
        rows[split].push({...row, target_id: JSON.stringify([row.spec, row.target_id])});
        return {path, imagePath: evidenceImagePath(root, image.sha256), expectedImage: image, labels, solution, split};
    });
    const conflicts = [
        ...findCrossSplitLeaks(rows.train, rows.val),
        ...findWithinSplitRedundancy(rows.train, 'train'), ...findWithinSplitRedundancy(rows.val, 'validation')
    ];
    if (conflicts.length) throw new Error(`Shared evidence split conflict: ${JSON.stringify(conflicts.slice(0, 5))}`);
    const audit = auditDatasetImageSamples(images);
    if (audit.issues.length) throw new Error(audit.issues.slice(0, 5).join('\n'));
    return {checked: audit.checked, warnings: audit.warnings.length, train: rows.train.length, validation: rows.val.length};
}

async function verifyAnnotations(projectRoot: string, manifest: EvidenceManifest) {
    const referenced = new Set(manifest.paths.flatMap(path => path.bindings.map(ref => ref.index)));
    for (const spec of manifest.specs) {
        const inputs = projectEvidence(manifest, [spec]);
        const selected = new Set(inputs.paths.flatMap(path => path.bindings.map(ref => ref.index)));
        // A retired owner may leave a single-mode link. Inspect its paired image once
        // as a physical annotation, without adding it to any consumer projection.
        if (spec === manifest.specs[0]) manifest.samples.forEach((_, index) => {
            if (!referenced.has(index)) selected.add(index);
        });
        const snapshot = {
            ...emptyDatasetSnapshot(evidenceRoot(projectRoot)),
            generationId: 'shared',
            // The existing audit verifies the physical key. Logical selections are checked
            // against the current consumer tuples by inspectLabelDependencyCoverage.
            rows: (split: 'train' | 'val') => manifest.samples.filter((s, i) => s.split === split && selected.has(i))
                .map(item => ({...item.row, spec}))
        };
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
        throw new Error('Shared evidence dependencies or associations changed. Run affected generation.');
    }
}

type QaOptions = Partial<Pick<EvidenceQaOptions, 'live' | 'concurrency' | 'selected' | 'force' | 'logPrompt' | 'retryFailed'>>;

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

export async function readSharedSelection(projectRoot: string, specNames: readonly string[] | undefined, strict: boolean) {
    const current = currentEvidence(projectRoot);
    if (!current) return null;
    const {manifest} = current;
    if (strict) await auditEvidence(projectRoot, manifest);
    else {
        await assertCurrentEvidence(projectRoot, manifest);
        inspectPhysicalEvidence(evidenceRoot(projectRoot), manifest.samples);
    }
    const {samples, targetLabels} = projectEvidence(manifest, specNames ?? manifest.specs);
    return {
        evidenceId: current.id,
        samples: samples.map(({row, split, image}) => ({row, split, imagePath: evidenceImagePath(evidenceRoot(projectRoot), image.sha256)})),
        targetLabels
    };
}
