import type {GenerationSelectionReceipt} from '../types/compatibility.ts';
import {publishedLabelsCoverRequested, targetLookupKey} from './asset-index.ts';
import {validateGenerationPlan, validateGenerationSelectionReceipt} from './compatibility.ts';
import {digestIdentity} from './content-identity.ts';
import type {MetadataRow, TargetAssociation} from './dataset-metadata.ts';
import type {EvidenceJob, EvidencePin} from './evidence-graph.ts';
import type {EvidenceQaInput, EvidenceQaReference} from './evidence-qa.ts';
import {computeSampleFilename, DEFAULT_VAL_RATIO, isValTuple, parseSampleKey} from './generation.ts';
import {selectionAdmittedByPlan} from './planned-generation.ts';
import {CANONICAL_RENDERER_ID} from './render-environment.ts';
import {readSampleReplayRecord} from './sample-replay.ts';

export interface PoolSample extends EvidenceQaInput {qaKey: string}
interface Binding {
    index: number;
    selections: GenerationSelectionReceipt[];
}
interface EvidencePath extends EvidencePin {
    consumers: Array<{spec: string; dimension: string; ids: string[]; plan: string}>;
    bindings: Binding[];
}
export interface EvidenceManifest {
    schema: 1;
    renderer: string;
    specs: string[];
    sources: Record<string, string>;
    paths: EvidencePath[];
    samples: PoolSample[];
    historical: EvidenceQaReference[];
}

export function evidenceQaReference({row, qaKey}: PoolSample): EvidenceQaReference {
    return {spec: row.spec, moduleName: row.generator, sampleKey: row.sample_key, validationCacheKey: qaKey};
}

const sampleId = (s: PoolSample) => JSON.stringify([s.row.spec, s.row.sample_key]);
const ownerKey = (spec: string, id: string, generator: string, view: string) => JSON.stringify([spec, id, generator, view]);

export function checkManifest(manifest: EvidenceManifest) {
    if (manifest.schema !== 1 || manifest.renderer !== CANONICAL_RENDERER_ID) {
        throw new Error('Unsupported evidence schema or renderer. Restore a compatible snapshot.');
    }
    if (new Set(manifest.paths.map(p => p.key)).size !== manifest.paths.length) throw new Error('Duplicate ownership pin.');
    if (new Set(manifest.samples.map(sampleId)).size !== manifest.samples.length) throw new Error('Duplicate physical sample.');
}

function verifyIdentity({row, split}: PoolSample) {
    const identity = parseSampleKey(row.sample_key);
    if (row.spec.includes('/') || row.spec.includes('\\') || identity.targetId !== row.target_id ||
        identity.generatorId !== row.generator || identity.viewId !== row.view || identity.mode !== row.mode ||
        identity.split !== split || identity.instanceIdx !== row.instance ||
        row.file_name !== row.generator + '/' + computeSampleFilename(identity)) {
        throw new Error(`Invalid physical identity: ${row.sample_key}`);
    }
    return readSampleReplayRecord(row.sample_key, row);
}

/** Rebuild all references from current plans, including historical single-mode links. */
export function bindEvidence(jobs: EvidenceJob[], samples: PoolSample[]): EvidencePath[] {
    const bindings = new Map<string, Array<{index: number; link?: TargetAssociation}>>();
    const slots = new Map<string, Set<string>>();
    const replay = samples.map((sample, index) => {
        const {row, split} = sample;
        const key = ownerKey(row.spec, row.target_id, row.generator, row.view);
        const slot = JSON.stringify([key, split, row.instance]);
        const modes = slots.get(slot) ?? new Set<string>();
        modes.add(row.mode);
        slots.set(slot, modes);
        const add = (id: string, link?: TargetAssociation) => {
            const slotKey = ownerKey(link?.spec ?? row.spec, id, row.generator, row.view);
            const group = bindings.get(slotKey) ?? [];
            group.push({index, link});
            bindings.set(slotKey, group);
        };
        add(row.target_id);
        for (const link of row.target_associations ?? []) {
            if (link.spec !== row.spec || link.target_id !== row.target_id) add(link.target_id, link);
        }
        return verifyIdentity(sample);
    });
    if ([...slots.values()].some(modes => modes.size !== 2)) throw new Error('Incomplete physical exercise.');
    const used = new Set<number>();
    const paths = jobs.map(({pin, tuple, path}) => {
        const rows = bindings.get(ownerKey(pin.spec, pin.targetId, tuple.generatorId, tuple.viewId));
        if (!rows?.some(ref => samples[ref.index].split === 'train')) {
            throw new Error(`Missing training evidence for ${pin.key}.`);
        }
        const references = rows.map(({index, link}) => {
            const {row} = samples[index];
            const {recordedPlan, replay: draw} = replay[index];
            const stored = link ? validateGenerationPlan(link.generation_plan) : recordedPlan;
            if (stored.hash !== tuple.plan.hash || stored.inputHash !== tuple.plan.inputHash ||
                !publishedLabelsCoverRequested(row.labels ?? [], tuple.target.labels)) {
                throw new Error(`Incompatible plan or annotations for ${row.sample_key}.`);
            }
            if (link) {
                const expected = selectionAdmittedByPlan(stored, recordedPlan, draw.selection);
                if (link.generation_plan_hash !== stored.hash || !expected ||
                    validateGenerationSelectionReceipt(stored, link.selection).variantHash !== expected.variantHash) {
                    throw new Error(`Invalid historical association for ${row.sample_key}.`);
                }
            }
            const selections = path.consumers.map(({spec, plan}) => {
                const receipt = selectionAdmittedByPlan(plan, recordedPlan, draw.selection);
                if (!receipt) throw new Error(`${spec}:${plan.identity.targetId} rejects ${row.sample_key}.`);
                return receipt;
            });
            used.add(index);
            return {index, selections};
        });
        return {...pin, consumers: path.consumers.map(c => ({
            spec: c.spec, dimension: 'content', ids: c.targetIds, plan: c.plan.hash
        })), bindings: references};
    });
    // If a primary request retired, its linked evidence still retains the complete physical pair.
    const exercises = new Set([...used].map(i => exerciseIdentity(samples[i])));
    if (samples.some(s => !exercises.has(exerciseIdentity(s)))) throw new Error('Orphaned physical exercise.');
    return paths;
}

function exerciseIdentity({row, split}: PoolSample) {
    return JSON.stringify([row.spec, row.target_id, row.generator, row.view, row.instance, split]);
}

/** A draw linked to several requests is retained once, along with its other mode. */
export function planEvidenceDelta(jobs: EvidenceJob[], before: EvidenceManifest, trainingOnly: boolean) {
    const previous = new Map(before.paths.map(p => [p.key, p]));
    const retained = new Set<string>();
    const work: EvidenceJob[] = [];
    const validationOnlyPlans = new Set<string>();
    for (const job of jobs) {
        const prior = previous.get(job.pin.key);
        if (!prior || prior.renderHash !== job.pin.renderHash || prior.spec !== job.pin.spec ||
            prior.targetId !== job.pin.targetId) {
            job.pin.validationAttempted = !trainingOnly;
            work.push(job);
            continue;
        }
        for (const {index} of prior.bindings) retained.add(exerciseIdentity(before.samples[index]));
        if (!trainingOnly && !prior.validationAttempted) {
            job.pin.validationAttempted = true;
            const {target, generatorId, viewId, plan} = job.tuple;
            if (isValTuple(target.id, generatorId, viewId, DEFAULT_VAL_RATIO)) {
                // Training is already bound, including exhausted draws linked to another pair.
                validationOnlyPlans.add(plan.hash);
                work.push(job);
            }
        }
    }
    return {work, validationOnlyPlans, retained: before.samples.filter(sample => retained.has(exerciseIdentity(sample)))};
}

/** Consumer-only projection. Suppress stale/foreign physical links, including retired curricula. */
export function projectEvidence(manifest: EvidenceManifest, specs: readonly string[]) {
    for (const spec of specs) {
        if (!manifest.specs.includes(spec)) throw new Error(`No shared snapshot for ${spec}. Run generation first.`);
    }
    const selected = new Map<number, Array<{spec: string; target_id: string}>>();
    const targetLabels = new Map<string, readonly string[]>();
    const projection = manifest.paths.flatMap(path => {
        const [key] = JSON.parse(path.key) as string[];
        const labels = JSON.parse(key) as string[];
        const consumers = path.consumers.filter(c => specs.includes(c.spec));
        if (!consumers.length) return [];
        for (const {spec, ids} of consumers) for (const target of ids) {
            targetLabels.set(targetLookupKey(spec, target), labels);
        }
        for (const {index} of path.bindings) {
            const links = selected.get(index) ?? [];
            links.push(...consumers.map(c => ({spec: c.spec, target_id: c.ids[0]})));
            selected.set(index, links);
        }
        return [{...path, consumers, bindings: path.bindings.map(ref => ({
            ...ref, selections: ref.selections.filter((_, i) => specs.includes(path.consumers[i].spec))
        }))}];
    });
    const samples = manifest.samples.flatMap((sample, index) => {
        const links = selected.get(index);
        if (!links) return [];
        // Never feed these logical rows back into generation, replay or QA.
        const row: MetadataRow = {...sample.row, ...links[0], target_associations: links.slice(1)};
        return [{...sample, row}];
    });
    return {samples, targetLabels, paths: projection};
}

export function historicalReviews(previous: readonly EvidenceQaReference[], samples: PoolSample[]) {
    const active = new Set(samples.map(s => digestIdentity(evidenceQaReference(s))));
    return [...new Map(previous.map(ref => [digestIdentity(ref), ref])).entries()]
        .filter(([id]) => !active.has(id)).map(([, ref]) => ref);
}
