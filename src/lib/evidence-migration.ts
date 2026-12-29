import {digestIdentity} from './content-identity.ts';
import {auditSnapshotImages} from './dataset-image-audit.ts';
import {buildDatasetManifest, type DatasetManifest, datasetFreshnessIssues, datasetRendererIssues} from './dataset-manifest.ts';
import type {MetadataRow} from './dataset-metadata.ts';
import {datasetDirForSpec, datasetOutDir} from './dataset-paths.ts';
import {readDatasetSnapshot} from './dataset-store.ts';
import {type EvidenceSpec, loadEvidenceCatalog} from './evidence-catalog.ts';
import {planEvidenceJobs} from './evidence-graph.ts';
import {bindEvidence, type EvidenceManifest, evidenceQaReference, historicalReviews, type PoolSample} from './evidence-manifest.ts';
import {auditEvidence, currentEvidence, evidenceRoot} from './evidence-pool.ts';
import {evidenceQaKeys, verifyEvidenceQa} from './evidence-qa.ts';
import {copyEvidenceSnapshot, evidenceRead, publishEvidenceStore, putEvidenceImage, readEvidenceId, readEvidenceStore} from './evidence-store.ts';
import {inspectLabelDependencyCoverage} from './label-dependency-inspection.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from './model-catalog.ts';
import {CANONICAL_RENDERER_ID} from './render-environment.ts';
import {planSharedEvidence} from './shared-evidence.ts';
import {loadMatchingTargets} from './spec-validator.ts';

async function verifiedSource(projectRoot: string, entry: EvidenceSpec) {
    const {spec, tuples} = entry;
    const datasetDir = datasetOutDir(projectRoot, datasetDirForSpec(spec));
    const snapshot = readDatasetSnapshot(datasetDir);
    if (!snapshot.generationId) throw new Error(`Missing source snapshot: ${spec}. Restore the pinned artifact.`);
    const source = snapshot.buildManifest as DatasetManifest;
    const graph = buildDatasetManifest({
        projectRoot, datasetDir, specName: spec, targets: await loadMatchingTargets(spec), tuples,
        generators: await loadGeneratorModelCatalog(), views: await loadViewModelCatalog(),
        generatedSplits: ['train', 'val'], rendererEnvironment: CANONICAL_RENDERER_ID, datasetSnapshot: snapshot
    });
    const freshness = [...datasetRendererIssues(source, CANONICAL_RENDERER_ID), ...datasetFreshnessIssues(source, spec, graph)];
    if (freshness.length) throw new Error(`Invalid source ${spec}: ${freshness.slice(0, 5).join('\n')}`);
    const images = auditSnapshotImages(snapshot);
    if (images.issues.length) throw new Error(images.issues.slice(0, 5).join('\n'));
    const annotations = await inspectLabelDependencyCoverage({projectRoot, spec, snapshot});
    if (annotations.failures.length) throw new Error(`Invalid source annotations for ${spec}.`);
    const records = (['train', 'val'] as const).flatMap(split => snapshot.rows(split).map(raw => {
        const row = raw as MetadataRow;
        if (row.spec !== spec) throw new Error(`Foreign sample in ${spec}.`);
        return {row, split, image: snapshot.imageIdentity(split, row.sample_key)};
    }));
    const keys = await evidenceQaKeys(projectRoot, records);
    const samples = records.map((sample, index) => ({...sample, qaKey: keys[index]}));
    await verifyEvidenceQa({projectRoot, samples, historical: [], imagePath: () => { throw new Error('Offline migration only.'); }});
    return {snapshot, samples};
}

/** Adoption never replaces an evolved pool with the original input snapshots. */
export async function adoptEvidence(projectRoot: string, names?: string[]) {
    const root = evidenceRoot(projectRoot);
    const previous = currentEvidence(projectRoot);
    const specs = await loadEvidenceCatalog(names);
    const sources: Record<string, string> = {};
    const available: PoolSample[] = [];
    const images = new Map<string, string>();
    for (const entry of specs) {
        const {snapshot, samples} = await verifiedSource(projectRoot, entry);
        sources[entry.spec] = snapshot.generationId!;
        for (const sample of samples) images.set(sample.image.sha256, snapshot.imagePath(sample.split, sample.row.sample_key));
        available.push(...samples);
    }
    const plan = planSharedEvidence(specs, available);
    const invalid = plan.paths.filter(path => path.status === 'missing' || path.issues.length);
    if (invalid.length || plan.unmatched.length) throw new Error(`Cannot migrate ${invalid.length} invalid paths and ${plan.unmatched.length} unmatched requests.`);
    const jobs = await planEvidenceJobs(projectRoot, specs, [], plan.paths);
    const retained = new Set(plan.samples);
    const samples = available.filter(s => retained.has(s));
    for (const {image} of samples) putEvidenceImage(root, images.get(image.sha256)!, image);
    const manifest: EvidenceManifest = {
        schema: 1, renderer: CANONICAL_RENDERER_ID, specs: specs.map(s => s.spec), sources,
        paths: bindEvidence(jobs, samples), samples,
        historical: historicalReviews(available.map(evidenceQaReference), samples)
    };
    if (previous && previous.id !== digestIdentity(manifest)) throw new Error('A different pool is already active. Use incremental generation.');
    await auditEvidence(projectRoot, manifest);
    return publishEvidenceStore(root, previous?.id ?? null, manifest);
}

/** Restore into a clean directory, or reinstate a historical pin after a complete offline audit. */
export async function activateEvidence(projectRoot: string, root: string, id: string, source?: string) {
    const prior = evidenceRead(() => readEvidenceId(root));
    const candidate = evidenceRead(() => source
        ? copyEvidenceSnapshot<EvidenceManifest>(source, root, id)
        : readEvidenceStore<EvidenceManifest>(root, id)!);
    await auditEvidence(projectRoot, candidate.manifest, {}, root);
    return publishEvidenceStore(root, prior, candidate.manifest);
}
