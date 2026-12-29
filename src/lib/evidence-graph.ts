import {resolve} from 'node:path';
import {digestIdentity} from './content-identity.ts';
import {buildDatasetManifest} from './dataset-manifest.ts';
import {emptyDatasetSnapshot} from './dataset-store.ts';
import type {DependencyGraphSnapshot} from './dependency-planner.ts';
import type {EvidenceSpec} from './evidence-catalog.ts';
import {labelSetKey} from './label-set-identity.ts';
import {matchTarget, type MatchTuple, modulePairKey} from './matching.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from './model-catalog.ts';
import {CANONICAL_RENDERER_ID} from './render-environment.ts';
import {type EvidenceDecision, planSharedEvidence} from './shared-evidence.ts';

export interface EvidencePin {
    key: string;
    spec: string;
    targetId: string;
    isolated: boolean;
    renderHash: string;
    validationAttempted: boolean;
}

export interface EvidenceJob {
    pin: EvidencePin;
    tuple: MatchTuple;
    path: EvidenceDecision;
}

export function evidenceKey(path: Pick<EvidenceDecision, 'labels' | 'generator' | 'view'>): string {
    return JSON.stringify([labelSetKey(path.labels), path.generator, path.view]);
}

/** A sibling request changes the pair's match edges, never this draw's render inputs. */
export function renderDependencies(graph: DependencyGraphSnapshot) {
    const memo = new Map<string, string>();
    function visit(id: string): string {
        const hit = memo.get(id);
        if (hit) return hit;
        const node = graph.nodes[id];
        const inputs = node.dependencies.filter(dep => graph.nodes[dep].kind !== 'match-tuple').map(visit);
        const hash = digestIdentity([id, node.input_hash, inputs]);
        memo.set(id, hash);
        return hash;
    }
    return (tuple: MatchTuple) => digestIdentity([
        visit('pair:' + modulePairKey(tuple.generatorId, tuple.viewId)),
        tuple.plan.hash, tuple.plan.inputHash
    ]);
}

/** Re-evaluate the physical identity even after the curriculum that introduced it retires. */
export async function planEvidenceJobs(
    projectRoot: string, specs: EvidenceSpec[], previous: readonly EvidencePin[],
    bootstrap?: EvidenceDecision[]
): Promise<EvidenceJob[]> {
    const {paths, unmatched} = planSharedEvidence(specs, []);
    if (unmatched.length) throw new Error(`Unmatched active requests: ${JSON.stringify(unmatched)}`);
    const owners = new Map(previous.map(pin => [pin.key, pin]));
    const adopting = new Map(bootstrap?.map(path => [evidenceKey(path), path]));
    const [generators, views] = await Promise.all([loadGeneratorModelCatalog(), loadViewModelCatalog()]);
    const byGenerator = new Map(generators.map(g => [g.generatorId, g]));
    const byView = new Map(views.map(v => [v.viewId, v]));
    const jobs = paths.map(path => {
        const key = evidenceKey(path);
        const isolated = path.consumers.every(c => c.isolated);
        const prior = owners.get(key);
        // A newly eligible curriculum can keep its own draws. An unrelated isolated
        // curriculum must never supply a release owner while it remains isolated.
        const eligibleOwner = prior && (prior.spec === 'shared' || path.consumers.some(c => !c.isolated && c.spec === prior.spec));
        const existing = prior && (isolated || !prior.isolated || eligibleOwner) ? prior : undefined;
        const migration = adopting.get(key);
        const origin = migration?.samples[0] ?? migration?.links[0];
        const historical = path.consumers.find(c => c.spec === origin?.row.spec);
        const spec = existing?.spec ?? historical?.spec ?? 'shared';
        const targetId = existing?.targetId ?? historical?.plan.identity.targetId ?? 'permutation-' + digestIdentity(labelSetKey(path.labels));
        const target = {id: targetId, labels: path.labels};
        const generatorId = path.generator;
        const viewId = path.view;
        const owner = path.consumers.find(c => c.spec === spec && c.plan.identity.targetId === targetId);
        const match = owner ?? matchTarget(target, byGenerator.get(generatorId)!, byView.get(viewId)!);
        if (!('plan' in match)) throw new Error(`Physical target no longer matches: ${key}`);
        const tuple = {target, generatorId, viewId, plan: match.plan};
        const pin = {key, spec, targetId, isolated, renderHash: '', validationAttempted: Boolean(existing?.validationAttempted || historical)};
        return {pin, tuple, path};
    });
    // The existing graph owns renderer, problem identity, source closures and ontology edges.
    // Use a single logical target per request to avoid collisions between curriculum IDs.
    const targets = new Map<string, MatchTuple['target']>();
    const tuples = jobs.map(({tuple}) => {
        const id = digestIdentity(labelSetKey(tuple.target.labels));
        const target = {id, labels: tuple.target.labels};
        targets.set(id, target);
        const match = matchTarget(target, byGenerator.get(tuple.generatorId)!, byView.get(tuple.viewId)!);
        if (!match.matched) throw new Error(`Cannot resolve generation dependencies for ${id}.`);
        return {...tuple, target, plan: match.plan};
    });
    const datasetDir = resolve(projectRoot, 'out', '.shared-evidence');
    const graph = buildDatasetManifest({
        projectRoot, datasetDir, specName: 'shared', generators, views, targets: [...targets.values()], tuples,
        rendererEnvironment: CANONICAL_RENDERER_ID, generatedSplits: ['train', 'val'],
        datasetSnapshot: emptyDatasetSnapshot(datasetDir)
    });
    const hash = renderDependencies(graph.dependency_graph);
    for (const {tuple, pin} of jobs) pin.renderHash = hash(tuple);
    return jobs;
}
