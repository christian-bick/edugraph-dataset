import {lstatSync} from 'node:fs';
import {annotationSnapshots} from './evidence-annotations.ts';
import {selectPhysicalEvidence, withEvidencePartners} from './evidence-manifest.ts';
import {assertCurrentEvidence, inspectPhysicalEvidence, pinnedEvidence} from './evidence-pool.ts';
import {evidenceSummary} from './evidence-reports.ts';
import {assertEvidencePin, evidenceRoot} from './evidence-store.ts';
import {listUnionSpecs} from './spec-catalog.ts';

/** Source CI has no store. Once a store exists even a missing pointer must fail.
 * The manifest cannot decide on its own which published consumers are required. */
export async function repositoryEvidence(projectRoot: string, requested: string[] | undefined,
    options: {sourceOnly: boolean; requireEvidence: boolean}) {
    if (options.sourceOnly && options.requireEvidence) throw new Error('Choose either --source-only or --require-evidence.');
    if (requested && (!requested.length || new Set(requested).size !== requested.length)) {
        throw new Error('Choose one or more distinct standards.');
    }
    const root = evidenceRoot(projectRoot);
    if (options.sourceOnly || (!options.requireEvidence && !lstatSync(root, {throwIfNoEntry: false}))) return null;
    const {id, manifest} = pinnedEvidence(root);
    const adopted = new Set(manifest.specs);
    if (!adopted.size || adopted.size !== manifest.specs.length) throw new Error('Missing or duplicate shared consumers.');
    const missing = (await listUnionSpecs()).filter(spec => !adopted.has(spec));
    if (missing.length) throw new Error(`Missing expected shared consumer(s): ${missing.join(', ')}. Run generation first.`);
    await assertCurrentEvidence(projectRoot, manifest);
    const specs = requested ?? manifest.specs;
    const datasets = annotationSnapshots(manifest, id, specs, true);
    const samples = requested
        ? withEvidencePartners(manifest, selectPhysicalEvidence(manifest, specs).samples)
        : manifest.samples;
    return {root, id, datasets, samples};
}

export function checkPhysicalSplits(evidence: NonNullable<Awaited<ReturnType<typeof repositoryEvidence>>>, output: Pick<Console, 'log'>) {
    const {root, id, datasets, samples} = evidence;
    const result = inspectPhysicalEvidence(root, samples);
    assertEvidencePin(root, id);
    for (const {samples, spec} of datasets) output.log(evidenceSummary(samples, spec));
    output.log(`Verified ${result.checked} physical samples once (${result.train} train / ${result.validation} validation) at ${id}.`);
    output.log(`No split conflicts. Image warnings: ${result.warnings}.`);
}
