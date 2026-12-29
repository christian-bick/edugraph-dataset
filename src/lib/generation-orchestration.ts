import {AbstractProblem} from '../types/ml-engine.ts';
import {assertResolvedTargetCoverage} from './label-contracts.ts';
import {assertLabelDependencyCoverage} from './label-dependency-coverage.ts';
import {radixSortUtf8} from './content-identity.ts';
import type {MetadataRow} from './dataset-metadata.ts';
import {shortenLabel} from './utils.ts';
import {
    computeSampleKey, computeSampleFilename, computeContentFingerprint,
    computeTaskFingerprint, generatePlannedSampleWithRetry, isValTuple,
    DEFAULT_VAL_RATIO, buildProblem, type GeneratorCatalogEntry, type MatchTuple,
    type ViewCatalogEntry, type SampleIdentity, type SampleMode, type SampleSplit
} from './generation.ts';
import {createCapabilityHashCache, restorePersistedMatchTuple} from './matching.ts';
import {selectionAdmittedByPlan, type PlannedGenerationDraw} from './planned-generation.ts';
import type {GenerationPlan, GenerationSelectionReceipt} from '../types/compatibility.ts';
import type {GenerationReplay, PreparedViewConfiguration} from '../types/generation-plan.ts';

const MAX_ATTEMPTS = 50;

/**
 * One fully specified image to render: the sample identity plus everything
 * derived from it. All fields are pure functions of (identity, attempt), so
 * the same tuple always produces the same image regardless of what else is
 * in the dataset.
 */
export interface RenderSample {
    identity: SampleIdentity;
    /** Target claims that selected the resolved view configuration. */
    targetLabels: string[];
    sampleKey: string;
    fileName: string;
    seed: number;
    attempt: number;
    contentFingerprint: string;
    taskFingerprint: string;
    problem: AbstractProblem;
    associatedTargetIds: Set<string>;
    associatedSelections: Map<string, GenerationSelectionReceipt>;
    associatedPlans: Map<string, GenerationPlan>;
    plan: GenerationPlan;
    replay: GenerationReplay;
    preparedView: PreparedViewConfiguration;
    /** Internal context only; public annotations and replay receipts keep their existing shape. */
    resolvedAreas: string[];
}

export type SampleFingerprintIndex = Map<string, Map<string, RenderSample[]>>;

/** Reused by per-spec and shared batches before adding the generator directory to file_name. */
export function renderMetadata(sample: RenderSample, specName: string): MetadataRow {
    const {identity} = sample;
    return {
        file_name: sample.fileName,
        sample_key: sample.sampleKey,
        spec: specName,
        target_id: identity.targetId,
        generator: identity.generatorId,
        view: identity.viewId,
        mode: identity.mode,
        instance: identity.instanceIdx,
        attempt: sample.attempt,
        generation_plan_hash: sample.plan.hash,
        generation_plan: sample.plan,
        generation_replay: sample.replay,
        prepared_view: sample.preparedView,
        seed: sample.seed,
        content_fingerprint: sample.contentFingerprint,
        task_fingerprint: sample.taskFingerprint,
        labels: radixSortUtf8(sample.problem.labels.map(shortenLabel)),
        resolved_areas: [...sample.resolvedAreas],
        target_associations: radixSortUtf8([...sample.associatedTargetIds])
            .map(targetId => ({spec: specName, target_id: targetId,
                generation_plan_hash: sample.associatedSelections.get(targetId)!.planHash,
                generation_plan: sample.associatedPlans.get(targetId)!,
                selection: sample.associatedSelections.get(targetId)!}))
    };
}

function samplesForFingerprint(
    index: SampleFingerprintIndex | undefined,
    viewId: string,
    fingerprint: string
): RenderSample[] {
    return index?.get(viewId)?.get(fingerprint) ?? [];
}

function claimSample(index: SampleFingerprintIndex, sample: RenderSample, fingerprint: string): void {
    const byFingerprint = index.get(sample.identity.viewId) ?? new Map<string, RenderSample[]>();
    const samples = byFingerprint.get(fingerprint) ?? [];
    samples.push(sample);
    byFingerprint.set(fingerprint, samples);
    index.set(sample.identity.viewId, byFingerprint);
}

/**
 * Generates all samples of one module (generator) for one split.
 *
 * Dedup is scoped per (module, split, view) via task fingerprints (problem
 * data plus resolved view configuration), and covers both modes. The val
 * split separately rejects mathematical content already claimed by train,
 * even when the view configuration differs.
 *
 * The module scope is deliberate — it keeps `--generator=X` reproducing exactly
 * what a full run produces for that module. It costs nothing in practice
 * because no view is rendered by more than one generator, so cross-module
 * collisions within a view cannot occur.
 */
export function generateModuleSamples(
    genEntry: GeneratorCatalogEntry,
    viewsById: ReadonlyMap<string, ViewCatalogEntry>,
    tuples: readonly MatchTuple[],
    split: SampleSplit,
    taskFingerprintsByView: SampleFingerprintIndex,
    contentFingerprintsByView: SampleFingerprintIndex,
    trainTaskFingerprintsByView?: SampleFingerprintIndex,
    trainContentFingerprintsByView?: SampleFingerprintIndex,
    /** Retained rows reserve draws without mutating their immutable metadata. */
    reserved?: (viewId: string, taskFingerprint: string, contentFingerprint: string) => boolean
): RenderSample[] {
    const moduleName = genEntry.generatorId;
    const samples: RenderSample[] = [];
    const hashes = createCapabilityHashCache();

    for (const tuple of tuples) {
        const target = tuple.target;
        if (split === 'val' && !isValTuple(target.id, moduleName, tuple.viewId, DEFAULT_VAL_RATIO)) continue;

        const targetLabels = [...target.labels];
        const instanceIdx = 0;
        const viewEntry = viewsById.get(tuple.viewId);
        if (!viewEntry) throw new Error(`View catalog entry not found: ${tuple.viewId}`);
        restorePersistedMatchTuple(target, genEntry, viewEntry, tuple.plan, hashes);

        const makeIdentity = (mode: SampleMode): SampleIdentity => ({
            targetId: target.id,
            generatorId: moduleName,
            viewId: tuple.viewId,
            split,
            mode,
            instanceIdx
        });

        const fingerprintDraw = (draw: PlannedGenerationDraw) => {
            assertLabelDependencyCoverage({generatorId: moduleName, viewId: tuple.viewId,
                labels: draw.labels, resolvedAreas: draw.resolvedAreas}, draw.replay.sampleKey);
            assertResolvedTargetCoverage(draw.labels, targetLabels, `${target.id}/${moduleName}/${tuple.viewId}`);
            const problem = buildProblem({
                stub: draw.stub!,
                type: genEntry.generator.type,
                labels: draw.labels
            });
            const contentFingerprint = computeContentFingerprint(problem.data);
            return {
                problem,
                contentFingerprint,
                taskFingerprint: computeTaskFingerprint(problem.data, draw.view.config)
            };
        };

        // A task-identical sample may represent another target. A train sample
        // with only the same mathematical payload cannot: it merely excludes
        // that payload from validation to protect the split boundary.
        const representingSamples: RenderSample[] = [];
        const associationReceipts = new Map<RenderSample, GenerationSelectionReceipt>();
        const isDuplicate = (draw: PlannedGenerationDraw) => {
            const {contentFingerprint, taskFingerprint} = fingerprintDraw(draw);
            const taskMatches = [
                ...samplesForFingerprint(taskFingerprintsByView, tuple.viewId, taskFingerprint),
                ...samplesForFingerprint(trainTaskFingerprintsByView, tuple.viewId, taskFingerprint)
            ];
            for (const sample of taskMatches) {
                const receipt = selectionAdmittedByPlan(tuple.plan, sample.plan, sample.replay.selection);
                if (!receipt) continue;
                associationReceipts.set(sample, receipt);
                if (!representingSamples.includes(sample)) representingSamples.push(sample);
            }
            const trainContentMatches = samplesForFingerprint(
                trainContentFingerprintsByView,
                tuple.viewId,
                contentFingerprint
            );
            return taskMatches.length > 0 || trainContentMatches.length > 0
                || Boolean(reserved?.(tuple.viewId, taskFingerprint, contentFingerprint));
        };

        const questionIdentity = makeIdentity('question');
        const questionKey = computeSampleKey(questionIdentity);

        const question = generatePlannedSampleWithRetry({
                generator: genEntry.generator,
                generatorSpec: genEntry.spec,
                viewSchema: viewEntry.schema,
                viewSpec: viewEntry.spec,
                plan: tuple.plan,
                sampleKey: questionKey,
                maxAttempts: MAX_ATTEMPTS,
                isDuplicate
            });
        if (!question.stub) {
            const representedBy = representingSamples[0];
            if (representedBy) {
                assertLabelDependencyCoverage({generatorId: representedBy.identity.generatorId,
                    viewId: representedBy.identity.viewId, labels: representedBy.problem.labels,
                    resolvedAreas: representedBy.resolvedAreas}, representedBy.sampleKey);
                assertResolvedTargetCoverage(representedBy.problem.labels, targetLabels, representedBy.sampleKey);
                representedBy.associatedTargetIds.add(target.id);
                representedBy.associatedSelections.set(target.id, associationReceipts.get(representedBy)!);
                representedBy.associatedPlans.set(target.id, tuple.plan);
                console.warn(`[${moduleName}] Linked ${questionKey} to existing sample ${representedBy.sampleKey} after ${MAX_ATTEMPTS} duplicate attempts`);
                continue;
            }
            console.warn(`[${moduleName}] Skipping ${questionKey}: no unique stub after ${MAX_ATTEMPTS} attempts`);
            continue;
        }

        const questionResult = fingerprintDraw(question);
        const questionSample: RenderSample = {
            identity: questionIdentity,
            targetLabels,
            sampleKey: questionKey,
            fileName: computeSampleFilename(questionIdentity),
            seed: question.seed,
            attempt: question.attempt,
            contentFingerprint: questionResult.contentFingerprint,
            taskFingerprint: questionResult.taskFingerprint,
            problem: questionResult.problem,
            associatedTargetIds: new Set(),
            associatedSelections: new Map(),
            associatedPlans: new Map(),
            plan: tuple.plan,
            replay: question.replay,
            preparedView: question.view,
            resolvedAreas: question.resolvedAreas
        };
        samples.push(questionSample);
        claimSample(taskFingerprintsByView, questionSample, questionSample.taskFingerprint);
        claimSample(contentFingerprintsByView, questionSample, questionSample.contentFingerprint);

        const solutionIdentity = makeIdentity('solution');
        const solutionKey = computeSampleKey(solutionIdentity);
        const solution = generatePlannedSampleWithRetry({
                generator: genEntry.generator,
                generatorSpec: genEntry.spec,
                viewSchema: viewEntry.schema,
                viewSpec: viewEntry.spec,
                plan: tuple.plan,
                sampleKey: solutionKey,
                maxAttempts: MAX_ATTEMPTS,
                isDuplicate
            });
        // A view whose content space is too small to offer a second distinct
        // problem falls back to showing the question's content solved. That is
        // the same exercise in the same split — never a cross-split leak.
        const solutionDraw = solution.stub ? solution : question;
        const solutionResult = fingerprintDraw(solutionDraw);
        const solutionSample: RenderSample = {
            identity: solutionIdentity,
            targetLabels,
            sampleKey: solutionKey,
            fileName: computeSampleFilename(solutionIdentity),
            seed: solutionDraw.seed,
            attempt: solutionDraw.attempt,
            contentFingerprint: solutionResult.contentFingerprint,
            taskFingerprint: solutionResult.taskFingerprint,
            problem: solutionResult.problem,
            associatedTargetIds: new Set(),
            associatedSelections: new Map(),
            associatedPlans: new Map(),
            plan: tuple.plan,
            replay: solutionDraw.replay,
            preparedView: solutionDraw.view,
            resolvedAreas: solutionDraw.resolvedAreas
        };
        samples.push(solutionSample);
        claimSample(taskFingerprintsByView, solutionSample, solutionSample.taskFingerprint);
        claimSample(contentFingerprintsByView, solutionSample, solutionSample.contentFingerprint);
    }

    return samples;
}
