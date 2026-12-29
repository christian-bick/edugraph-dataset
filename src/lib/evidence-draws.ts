import {resolve} from 'node:path';
import type {EvidenceJob} from './evidence-graph.ts';
import {
    buildProblem, computeContentFingerprint, computeSampleFilename, computeSampleKey, computeSampleSeed,
    computeTaskFingerprint, loadGeneratorCatalog, loadViewCatalog, type SampleMode, type SampleSplit
} from './generation.ts';
import type {RenderSample} from './generation-orchestration.ts';
import {assertResolvedTargetCoverage} from './label-contracts.ts';
import {assertLabelDependencyCoverage} from './label-dependency-coverage.ts';
import {createCapabilityHashCache, restorePersistedMatchTuple} from './matching.ts';
import {generatePlannedDraw, selectionAdmittedByPlan} from './planned-generation.ts';

/** References are indexes into the same ordered set of physical jobs. */
export interface LockedDraw {
    job: number;
    split: SampleSplit;
    mode: SampleMode;
    attempt: number;
    fromQuestion: boolean;
    associations: number[];
}

/** Rebuild the selected attempts from current modules without consulting any previous render or QA record. */
export async function replayEvidenceDraws(
    jobs: readonly EvidenceJob[], draws: readonly LockedDraw[], projectRoot: string
): Promise<RenderSample[]> {
    if (!draws.length) return [];
    const [generators, views] = await Promise.all([
        loadGeneratorCatalog(resolve(projectRoot, 'src/generators')),
        loadViewCatalog(resolve(projectRoot, 'src/visuals/views'))
    ]);
    const byGenerator = new Map(generators.map(entry => [entry.generatorId, entry]));
    const byView = new Map(views.map(entry => [entry.viewId, entry]));
    const hashes = createCapabilityHashCache();
    const checked = new Set<number>();
    function runtime(index: number) {
        const job = jobs[index];
        if (!job) throw new Error(`Unknown replay job: ${index}`);
        const {target, generatorId, viewId, plan} = job.tuple;
        const generator = byGenerator.get(generatorId);
        const view = byView.get(viewId);
        if (!generator || !view) throw new Error(`Missing replay implementation: ${generatorId}/${viewId}`);
        if (!checked.has(index)) {
            restorePersistedMatchTuple(target, generator, view, plan, hashes);
            checked.add(index);
        }
        return {tuple: job.tuple, generator, view};
    }

    return draws.map(({job, split, mode, attempt, fromQuestion, associations}) => {
        const {tuple, generator, view} = runtime(job);
        const {target, generatorId, viewId, plan} = tuple;
        const identity = {targetId: target.id, generatorId, viewId, split, mode, instanceIdx: 0};
        const sampleKey = computeSampleKey(identity);
        // A fallback solution has its own output slot but uses the question's draw and seed.
        const origin = fromQuestion ? computeSampleKey({...identity, mode: 'question'}) : sampleKey;
        const seed = computeSampleSeed(origin, attempt);
        const draw = generatePlannedDraw({
            generator: generator.generator, generatorSpec: generator.spec, viewSchema: view.schema, viewSpec: view.spec,
            plan, sampleKey: origin, attempt, seed
        });
        if (!draw.stub) throw new Error(`Locked attempt ${attempt} no longer produces ${sampleKey}.`);
        const {labels, resolvedAreas, replay} = draw;
        assertLabelDependencyCoverage({generatorId, viewId, labels, resolvedAreas}, sampleKey);
        assertResolvedTargetCoverage(labels, target.labels, sampleKey);
        const problem = buildProblem({stub: draw.stub, type: generator.generator.type, labels});
        const sample: RenderSample = {
            identity, sampleKey, fileName: computeSampleFilename(identity), targetLabels: [...target.labels],
            seed, attempt, plan, replay, preparedView: draw.view, resolvedAreas, problem,
            contentFingerprint: computeContentFingerprint(problem.data),
            taskFingerprint: computeTaskFingerprint(problem.data, draw.view.config),
            associatedTargetIds: new Set(), associatedSelections: new Map(), associatedPlans: new Map()
        };
        for (const index of associations) {
            const {tuple: linked} = runtime(index);
            const id = linked.target.id;
            const selection = selectionAdmittedByPlan(linked.plan, plan, replay.selection);
            if (!selection || sample.associatedTargetIds.has(id)) {
                throw new Error(`Invalid replay association from ${sampleKey} to ${id}.`);
            }
            assertResolvedTargetCoverage(labels, linked.target.labels, sampleKey);
            sample.associatedTargetIds.add(id);
            sample.associatedPlans.set(id, linked.plan);
            sample.associatedSelections.set(id, selection);
        }
        return sample;
    });
}
