import {loadEvidenceCatalog} from './evidence-catalog.ts';
import {evidenceKey} from './evidence-graph.ts';
import {checkManifest} from './evidence-manifest.ts';
import {currentEvidence} from './evidence-pool.ts';
import {computeSampleKey, parseSampleKey} from './generation.ts';
import {selectionAdmittedByPlan} from './planned-generation.ts';
import {readSampleReplayRecord} from './sample-replay.ts';
import {planSharedEvidence} from './shared-evidence.ts';

/**
 * Replay the physical draw, even when the caller supplied a curriculum alias.
 * Recheck the selected consumer's match without requiring unchanged render code.
 * This lets an author reproduce a failure while working on a generator or view.
 */
export async function resolveEvidenceReplay(projectRoot: string, spec: string, requestedKey: string) {
    const snapshot = currentEvidence(projectRoot);
    if (!snapshot) return null;
    const {manifest} = snapshot;
    checkManifest(manifest);
    if (!manifest.specs.includes(spec)) throw new Error(`No shared snapshot for ${spec}. Run generation first.`);
    const request = parseSampleKey(requestedKey);
    const catalog = await loadEvidenceCatalog([spec]);
    const current = new Map(planSharedEvidence(catalog, []).paths
        .filter(path => path.generator === request.generatorId && path.view === request.viewId)
        .map(path => [evidenceKey(path), path.consumers[0]]));
    const candidates = new Map<number, string[]>();
    for (const path of manifest.paths) {
        const consumer = current.get(path.key);
        const position = path.consumers.findIndex(c => c.spec === spec);
        const stored = path.consumers[position];
        if (!consumer || !stored || stored.plan !== consumer.plan.hash) continue;
        const alias = stored.ids.includes(request.targetId) && consumer.targetIds.includes(request.targetId);
        for (const {index, selections} of path.bindings) {
            const {row} = manifest.samples[index];
            if (row.sample_key !== requestedKey && !alias) continue;
            if (computeSampleKey({...request, targetId: row.target_id}) !== row.sample_key) continue;
            const {recordedPlan, replay} = readSampleReplayRecord(row.sample_key, row);
            const admitted = selectionAdmittedByPlan(consumer.plan, recordedPlan, replay.selection);
            if (!admitted || admitted.variantHash !== selections[position]?.variantHash) {
                throw new Error(`Invalid shared replay binding for ${spec}:${requestedKey}.`);
            }
            candidates.set(index, [...recordedPlan.targetLabels]);
        }
    }
    const matches = [...candidates].map(([index, labels]) => {
        const sample = manifest.samples[index];
        return {sample, physicalTarget: {id: sample.row.target_id, labels}};
    });
    const physical = matches.filter(({sample}) => sample.row.sample_key === requestedKey);
    const choices = physical.length ? physical : matches;
    if (!choices.length) throw new Error(`No current shared binding for ${spec}:${requestedKey}.`);
    if (choices.length > 1) throw new Error(`Ambiguous shared binding for ${requestedKey}. Use the physical sample key.`);
    return choices[0];
}
