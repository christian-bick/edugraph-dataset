import type {GenerationPlan} from '../types/compatibility.ts';
import type {MetadataRow} from './dataset-metadata.ts';
import type {EvidenceSpec} from './evidence-catalog.ts';
import type {SampleSplit} from './generation.ts';
import {labelSetKey} from './label-set-identity.ts';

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

export interface EvidenceDecision {
    labels: string[];
    generator: string;
    view: string;
    consumers: Consumer[];
}

function append<K, V>(index: Map<K, V[]>, key: K, value: V) {
    const group = index.get(key);
    if (group) group.push(value);
    else index.set(key, [value]);
}

/** A local representative owns the match. All the source IDs remain consumers of it. */
export function planSharedEvidence(specs: readonly EvidenceSpec[]) {
    const unmatched: Request[] = [];
    const work = new Map<string, EvidenceDecision>();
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
            if (!matched.has(key)) unmatched.push({spec, targetIds});
        }
    }
    return {unmatched, paths: [...work.values()]};
}
