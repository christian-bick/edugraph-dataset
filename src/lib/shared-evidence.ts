import type {GenerationPlan} from '../types/compatibility.ts';
import {publishedLabelsCoverRequested} from './asset-index.ts';
import {validateGenerationPlan, validateGenerationSelectionReceipt} from './compatibility.ts';
import type {MetadataRow, TargetAssociation} from './dataset-metadata.ts';
import {addRowTargetAssociations} from './dataset-merge.ts';
import type {EvidenceSpec} from './evidence-catalog.ts';
import {computeSampleKey, type SampleSplit} from './generation.ts';
import {labelSetKey} from './label-set-identity.ts';
import {selectionAdmittedByPlan} from './planned-generation.ts';
import {readSampleReplayRecord} from './sample-replay.ts';

export interface EvidenceSample {
    split: SampleSplit;
    row: MetadataRow;
}

interface Request {
    spec: string;
    targetIds: string[];
}

interface Consumer extends Request {
    plan: GenerationPlan;
    isolated: boolean;
}

interface Work {
    labels: string[];
    generator: string;
    view: string;
    consumers: Consumer[];
}

export interface EvidenceDecision extends Work {
    status: 'adopt' | 'linked' | 'missing' | 'incompatible';
    /** Complete exercises drawn under this request. */
    samples: EvidenceSample[];
    /** Historical mode-level references, including self-references after exhausted draws. */
    links: EvidenceSample[];
    /** A consumer can reject a draw without invalidating the physical owner's evidence. */
    rejected: string[];
    issues: string[];
}

export interface SharedEvidencePlan {
    requests: Map<string, Request[]>;
    unmatched: Request[];
    paths: EvidenceDecision[];
    samples: EvidenceSample[];
}

function append<K, V>(index: Map<K, V[]>, key: K, value: V) {
    const group = index.get(key);
    if (group) group.push(value);
    else index.set(key, [value]);
}

/** A local representative owns the match. All the source IDs remain consumers of it. */
function collectRequests(specs: readonly EvidenceSpec[]) {
    const requests = new Map<string, Request[]>();
    const unmatched: Request[] = [];
    const work = new Map<string, Work>();
    for (const {spec, targets, tuples, isolated} of specs) {
        const ids = new Map<string, string[]>();
        for (const target of targets) append(ids, labelSetKey(target.labels), target.id);
        const matched = new Set<string>();
        for (const {target, plan, generatorId: generator, viewId: view} of tuples) {
            const key = labelSetKey(target.labels);
            const targetIds = ids.get(key);
            if (!targetIds || targetIds[0] !== target.id || labelSetKey(plan.targetLabels) !== key ||
                plan.identity.targetId !== target.id || plan.identity.generatorId !== generator || plan.identity.viewId !== view) {
                throw new Error(`Invalid representative for ${spec}:${target.id}.`);
            }
            matched.add(key);
            const path = JSON.stringify([key, generator, view]);
            const consumer = {spec, targetIds, plan, isolated};
            const existing = work.get(path);
            if (existing) existing.consumers.push(consumer);
            else work.set(path, {labels: target.labels, generator, view, consumers: [consumer]});
        }
        for (const [key, targetIds] of ids) {
            const request = {spec, targetIds};
            append(requests, key, request);
            if (!matched.has(key)) unmatched.push(request);
        }
    }
    return {requests, unmatched, work};
}

const tupleKey = (spec: string, id: string, generator: string, view: string) =>
    JSON.stringify([spec, id, generator, view]);

function checkReplay({split, row}: EvidenceSample, owner: Consumer, link?: TargetAssociation) {
    const {recordedPlan, replay} = readSampleReplayRecord(row.sample_key, row);
    if ((row.mode !== 'question' && row.mode !== 'solution') || row.sample_key !== computeSampleKey({
        targetId: row.target_id, generatorId: row.generator, viewId: row.view, split, mode: row.mode, instanceIdx: row.instance
    })) throw new Error('Stored metadata disagrees with sample identity.');
    const stored = link ? validateGenerationPlan(link.generation_plan) : recordedPlan;
    if (stored.hash !== owner.plan.hash || stored.inputHash !== owner.plan.inputHash) {
        throw new Error('Stored plan differs from the current source plan.');
    }
    if (!publishedLabelsCoverRequested(row.labels ?? [], owner.plan.targetLabels)) {
        throw new Error('Published labels do not cover the request.');
    }
    if (link) {
        const selection = selectionAdmittedByPlan(owner.plan, recordedPlan, replay.selection);
        if (!selection || link.generation_plan_hash !== owner.plan.hash ||
            validateGenerationSelectionReceipt(owner.plan, link.selection).variantHash !== selection.variantHash) {
            throw new Error('Stored association disagrees with the admitted selection.');
        }
    }
    return {recordedPlan, replay};
}

interface HistoricalLink {
    sample: EvidenceSample;
    association: TargetAssociation;
}

function inspectCandidate(work: Work, owner: Consumer, samples: EvidenceSample[], links: HistoricalLink[]): EvidenceDecision {
    const issues: string[] = [];
    const rejected = new Set<string>();
    const inspect = (sample: EvidenceSample, association?: TargetAssociation) => {
        try {
            const {recordedPlan, replay} = checkReplay(sample, owner, association);
            for (const consumer of work.consumers) {
                if (consumer !== owner && !selectionAdmittedByPlan(consumer.plan, recordedPlan, replay.selection)) {
                    rejected.add(consumer.spec);
                }
            }
        } catch (error) {
            issues.push(`${sample.row.spec}:${sample.row.sample_key} ${String(error)}`);
        }
    };
    const modes = new Map<string, Set<string>>();
    for (const sample of samples) {
        const {row, split} = sample;
        const slot = JSON.stringify([split, row.instance]);
        const seen = modes.get(slot) ?? new Set<string>();
        if (seen.has(row.mode)) issues.push(`Duplicate sample slot ${row.sample_key}.`);
        seen.add(row.mode);
        modes.set(slot, seen);
        inspect(sample);
    }
    // A linked question may coexist with a direct draw in the same split and mode.
    for (const {sample, association} of links) inspect(sample, association);
    const associated = links.map(link => link.sample);
    if (![...samples, ...associated].some(sample => sample.split === 'train')) issues.push('Missing training evidence.');
    if ([...modes.values()].some(seen => seen.size !== 2)) issues.push('Incomplete question/solution pair.');
    const status = issues.length ? 'incompatible' : samples.length ? 'adopt' : 'linked';
    for (const spec of rejected) issues.push(`Selection rejected by ${spec}.`);
    return {...work, status, samples, links: associated, issues, rejected: [...rejected]};
}

/**
 * Bootstrap in catalog order. A historical association created after exhausted draws
 * supplies only its recorded mode. It never brings a second physical image into the pool.
 */
export function planSharedEvidence(specs: readonly EvidenceSpec[], available: readonly EvidenceSample[]): SharedEvidencePlan {
    const {requests, unmatched, work} = collectRequests(specs);
    const primary = new Map<string, EvidenceSample[]>();
    const linked = new Map<string, HistoricalLink[]>();
    for (const sample of available) {
        const {row} = sample;
        append(primary, tupleKey(row.spec, row.target_id, row.generator, row.view), sample);
        for (const association of row.target_associations ?? []) {
            if (row.spec !== association.spec) continue;
            const key = tupleKey(association.spec, association.target_id, row.generator, row.view);
            append(linked, key, {sample, association});
        }
    }

    const selected = new Set<EvidenceSample>();
    const paths: EvidenceDecision[] = [];
    for (const path of work.values()) {
        let decision: EvidenceDecision | undefined;
        for (const owner of path.consumers) {
            if (owner.isolated && path.consumers.some(c => !c.isolated)) continue;
            const key = tupleKey(owner.spec, owner.plan.identity.targetId, path.generator, path.view);
            const direct = primary.get(key);
            const links = linked.get(key);
            if (!direct && !links) continue;
            decision = inspectCandidate(path, owner, direct ?? [], links ?? []);
            if (decision.status === 'adopt') for (const sample of decision.samples) selected.add(sample);
            break;
        }
        paths.push(decision ?? {...path, status: 'missing', samples: [], links: [], issues: [], rejected: []});
    }
    for (const path of paths) {
        if (path.links.some(sample => !selected.has(sample))) {
            path.status = 'incompatible';
            path.issues.push('Associated sample has no retained physical owner.');
        }
    }
    return {requests, unmatched, paths, samples: available.filter(sample => selected.has(sample))};
}

/** Build an in-memory association overlay. Never write foreign plans to a source snapshot. */
export function projectSharedEvidence(plan: SharedEvidencePlan): EvidenceSample[] {
    const projected = new Map(plan.samples.map(sample => [sample, {...sample.row, target_associations: [] as TargetAssociation[]}]));
    for (const path of plan.paths) {
        if (path.status !== 'adopt' && path.status !== 'linked') continue;
        const additions = path.consumers.filter(c => !path.rejected.includes(c.spec)).map(({spec, plan}) => ({
            spec, target_id: plan.identity.targetId, generation_plan: plan
        }));
        for (const sample of new Set([...path.samples, ...path.links])) {
            const row = projected.get(sample)!;
            addRowTargetAssociations(row, additions);
        }
    }
    return plan.samples.map(sample => ({split: sample.split, row: projected.get(sample)!}));
}
