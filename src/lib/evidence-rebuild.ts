import {mkdirSync, mkdtempSync, rmSync} from 'node:fs';
import {resolve} from 'node:path';
import type {ParsedCliArgs} from './cli.ts';
import {digestIdentity} from './content-identity.ts';
import {loadEvidenceCatalog} from './evidence-catalog.ts';
import {assertLockedManifest, readDrawLock} from './evidence-draw-lock.ts';
import {replayEvidenceDraws} from './evidence-draws.ts';
import {planEvidenceJobs} from './evidence-graph.ts';
import {bindEvidence, type EvidenceManifest} from './evidence-manifest.ts';
import {evidenceRoot, inspectPhysicalEvidence} from './evidence-pool.ts';
import {evidenceQaKeys} from './evidence-qa.ts';
import {renderEvidenceSamples} from './evidence-render.ts';
import {evidenceImagePath, publishEvidenceStore, putEvidenceImage} from './evidence-store.ts';
import {renderMetadata} from './generation-orchestration.ts';
import {listUnionSpecs} from './spec-catalog.ts';

/** No prior pool is consulted. Current plans and seeds reconstruct every field except historical references. */
export async function planLockedEvidence(projectRoot: string, spec: string) {
    const source = readDrawLock(projectRoot);
    if (!source) throw new Error('Missing release draw lock.');
    const {lock, pin} = source;
    const selection = await listUnionSpecs();
    if (!lock.specs.includes(spec) || selection.some(name => !lock.specs.includes(name))) {
        throw new Error('Draw lock does not include the requested release selection.');
    }
    const specs = await loadEvidenceCatalog(lock.specs);
    const jobs = await planEvidenceJobs(projectRoot, specs, lock.paths);
    if (digestIdentity(jobs.map(job => job.pin)) !== digestIdentity(lock.paths)) {
        throw new Error('Release paths or render inputs have changed. Refresh the draw lock from the audited generation.');
    }
    const draws = await replayEvidenceDraws(jobs, lock.draws, projectRoot);
    const inputs = draws.map((draw, index) => {
        const {job, associations, image} = lock.draws[index];
        const row = renderMetadata(draw, jobs[job].pin.spec);
        row.file_name = row.generator + '/' + row.file_name;
        row.target_associations?.forEach((link, i) => { link.spec = jobs[associations[i]].pin.spec; });
        return {row, split: draw.identity.split, image};
    });
    const keys = await evidenceQaKeys(projectRoot, inputs);
    const samples = inputs.map((input, i) => ({...input, qaKey: keys[i]}));
    const manifest: EvidenceManifest = {schema: 1, renderer: lock.renderer, specs: specs.map(s => s.spec),
        sources: lock.sources, paths: bindEvidence(jobs, samples), samples, historical: lock.historical};
    // Reject stale plans, annotations, allocations or review inputs before starting Chromium.
    assertLockedManifest(manifest, pin);
    return {draws, manifest, pin};
}

/** The optional PNG cache is separate from the operational pool. Only verified bytes enter the pool. */
export async function regenerateLockedEvidence(projectRoot: string, args: ParsedCliArgs, spec: string, expectedPin?: string) {
    if (args.flag('training-only') || args.value('generator') || args.value('view') || args.flag('reset-graph')) {
        throw new Error('Start a shared workspace with one complete generation before scoped work.');
    }
    const concurrency = Number(args.value('concurrency') ?? 8);
    if (!Number.isSafeInteger(concurrency) || concurrency < 1) throw new Error('Expected positive integer concurrency.');
    const {draws, manifest, pin} = await planLockedEvidence(projectRoot, spec);
    if (expectedPin !== undefined && pin !== expectedPin) throw new Error('Release pin changed. Retry generation.');
    const root = evidenceRoot(projectRoot);
    const cache = resolve(projectRoot, 'out/.render-cache');
    const cached = new Map(manifest.samples.map(({row, image}) =>
        [row.sample_key, {image, path: evidenceImagePath(cache, image.sha256)}]));
    mkdirSync(root, {recursive: true});
    const stagingDir = mkdtempSync(resolve(root, 'render-'));
    try {
        const outputs = await renderEvidenceSamples({samples: draws, projectRoot, stagingDir, concurrency, cached});
        if (outputs.length !== manifest.samples.length) throw new Error('Incomplete clean generation.');
        for (const [i, output] of outputs.entries()) {
            const expected = manifest.samples[i];
            if (expected.row.sample_key !== output.row.sample_key) throw new Error('Unexpected physical sample order.');
            putEvidenceImage(root, output.imagePath, expected.image);
        }
        const report = inspectPhysicalEvidence(root, manifest.samples);
        publishEvidenceStore(root, null, manifest);
        console.log(JSON.stringify({pin, ...report, paths: manifest.paths.length, liveReviews: 0}));
    } finally {
        rmSync(stagingDir, {recursive: true, force: true});
    }
}
