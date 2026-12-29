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
    if (!Array.isArray(manifest.specs) || !Array.isArray(manifest.paths) || !Array.isArray(manifest.samples)
        || !Array.isArray(manifest.historical) || !manifest.sources || typeof manifest.sources !== 'object') {
        throw new Error('Incomplete shared evidence manifest.');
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

/** Keep receipts aligned with their consumers. Binding indices always refer to the full
 * manifest, even when a historical association points at a different physical owner. */
export function selectPhysicalEvidence(manifest: EvidenceManifest, specs: readonly string[]) {
    for (const spec of specs) {
        if (!manifest.specs.includes(spec)) throw new Error(`No shared snapshot for ${spec}. Run generation first.`);
    }
    const indices = new Set<number>();
    const paths = manifest.paths.flatMap(path => {
        const included = (_: unknown, i: number) => specs.includes(path.consumers[i].spec);
        const consumers = path.consumers.filter(included);
        if (!consumers.length) return [];
        const bindings = path.bindings.map(({index, selections}) => {
            indices.add(index);
            return {index, selections: selections.filter(included)};
        });
        return [{...path, consumers, bindings}];
    });
    const samples = manifest.samples.filter((_, index) => indices.has(index));
    if (samples.length !== indices.size) throw new Error('Invalid shared sample selection.');
    function physical({index}: Binding) {
        if (!indices.has(index)) throw new Error('Sample outside the selected evidence.');
        return manifest.samples[index];
    }
    return {paths, samples, physical};
}

/** Review both modes of each selected exercise without giving its consumer extra credit. */
export function withEvidencePartners(manifest: EvidenceManifest, references: readonly PoolSample[]) {
    const selected = new Set(references.map(exerciseIdentity));
    return manifest.samples.filter(sample => selected.has(exerciseIdentity(sample)));
}

/** Logical rows use the current representatives. Preserve every alias in the lookup and
 * omit the owner's QA key so these rows cannot serve as physical review candidates. */
export function projectEvidence(manifest: EvidenceManifest, specs: readonly string[]) {
    const {paths, samples, physical} = selectPhysicalEvidence(manifest, specs);
    const associations = new Map<PoolSample, TargetAssociation[]>();
    const targetLabels = new Map<string, readonly string[]>();
    for (const path of paths) {
        const [key] = JSON.parse(path.key) as string[];
        const labels = JSON.parse(key) as string[];
        for (const {spec, ids} of path.consumers) for (const target of ids) {
            targetLabels.set(targetLookupKey(spec, target), labels);
        }
        for (const binding of path.bindings) {
            const sample = physical(binding);
            const links = associations.get(sample) ?? [];
            for (const {spec, ids} of path.consumers) links.push({spec, target_id: ids[0]});
            associations.set(sample, links);
        }
    }
    const projected = samples.map(sample => {
        const [primary, ...target_associations] = associations.get(sample)!;
        const row: MetadataRow = {...sample.row, ...primary, target_associations};
        return {row, split: sample.split, image: sample.image};
    });
    return {samples: projected, targetLabels, paths};
}

/** A shared path can include isolated consumers. Select from the current release catalog,
 * never from the owner namespace or the list of specs present in the snapshot. */
export function projectReleaseEvidence(manifest: EvidenceManifest, eligibleSpecs: readonly string[],
    requestedSpecs: readonly string[] = eligibleSpecs) {
    for (const spec of requestedSpecs) {
        if (!eligibleSpecs.includes(spec)) throw new Error(`Spec ${spec} is not eligible for release.`);
    }
    const projection = projectEvidence(manifest, requestedSpecs);
    if (projection.paths.some(path => path.isolated)) throw new Error('Isolated evidence path in release selection.');
    return projection;
}

export function historicalReviews(previous: readonly EvidenceQaReference[], samples: PoolSample[]) {
    const active = new Set(samples.map(s => digestIdentity(evidenceQaReference(s))));
    return [...new Map(previous.map(ref => [digestIdentity(ref), ref])).entries()]
        .filter(([id]) => !active.has(id)).map(([, ref]) => ref);
}
