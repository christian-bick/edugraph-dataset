import {chromium, type Browser} from 'playwright';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import {mkdirSync} from 'fs';
import { shortenLabel } from '../lib/utils.ts';
import {
    loadGeneratorCatalog,
    loadViewCatalog,
    buildRenderPayload,
    GeneratorCatalogEntry,
    MatchTuple,
    ViewCatalogEntry,
    SampleSplit,
    SPLIT_DIRS
} from '../lib/generation.ts';
import {generateModuleSamples, type RenderSample,
    type SampleFingerprintIndex} from '../lib/generation-orchestration.ts';
import {
    buildCompatibleModulePairIndex,
    generatorCapabilityInputHash,
    generatorCapabilityNodeId,
    matchingPolicyInputHash,
    matchTargetsDelta,
    restorePersistedMatchTuples,
    modulePairKey,
    subsetCompatibleModulePairIndex,
    viewCapabilityInputHash,
    viewCapabilityNodeId
} from '../lib/matching.ts';
import {createWorkCounters} from '../lib/work-counters.ts';
import {initializeRenderWork} from '../lib/render-work.ts';
import { normalizeAndValidateSpec } from '../lib/spec-validator.ts';
import {GENERATION_CLI_OPTIONS, getCliOption, parseCliArgs} from '../lib/cli.ts';
import { datasetDirForSpec, datasetOutDir } from '../lib/dataset-paths.ts';
import {
    finalizeDatasetMetadata,
    mergeModuleMetadata
} from '../lib/dataset-output.ts';
import {
    assertDatasetGenerationScope,
    affectedDatasetExecutionPairKeys,
    affectedDatasetPairKeys,
    buildDatasetManifest,
    createDatasetManifest,
    assertDatasetManifestUpgradeScope,
    DATASET_MANIFEST_SCHEMA_VERSION,
    datasetOntologyProvenanceHash,
    mergeObservedDatasetBuild,
    planObservedDatasetSourceDelta,
    resolveDatasetGenerationBaseline,
    type ManifestUpdateScope,
} from '../lib/dataset-manifest.ts';
import {
    digestIdentity,
    radixSortUtf8,
    SourceContentIndex
} from '../lib/content-identity.ts';
import {beginDatasetStoreTransaction, type StoredDatasetRow} from '../lib/dataset-store.ts';
import {CONTAINER_GENERATION_VARIABLE} from '../lib/render-environment.ts';
import {currentRendererEnvironment} from '../lib/render-environment.ts';
import {assertGraphRebuildIsFullOnly} from '../lib/container-generation.ts';
import {DatasetRenderPool, type DatasetRenderTask} from '../lib/dataset-render-pool.ts';
import {assertDevelopmentGraphReusable, inspectDevelopmentInputObservation} from '../lib/development-observation.ts';
import {DEPENDENCY_PLANNER_EPOCH, DEPENDENCY_GRAPH_SCHEMA_VERSION, TYPE_FILE_IMAGE_COUNTER,
    countImagesAffectedOnlyByTypeFiles} from '../lib/dependency-planner.ts';
import {resolveGraphExecutionMode} from '../lib/graph-execution-mode.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = resolve(__dirname, '..', '..');
const BASE_URL = process.env.RENDER_BASE_URL ?? 'http://localhost:5173';
const DEFAULT_CONCURRENCY = 8;

interface ModuleRenderBatch {
    moduleName: string;
    split: SampleSplit;
    samples: RenderSample[];
}

function generateModuleBatches(
    genEntry: GeneratorCatalogEntry,
    viewsById: ReadonlyMap<string, ViewCatalogEntry>,
    tuples: readonly MatchTuple[],
    trainingOnly: boolean
): ModuleRenderBatch[] {
    const moduleName = genEntry.generatorId;
    console.log(`\n--- Starting Pipeline for Module: ${moduleName} (${genEntry.module.relativePath}) ---`);

    // Train is generated first, into its own index, and val only ever *reads*
    // that index. This asymmetry is deliberate and must be preserved: train is
    // the primary artifact and may not depend on whether val was generated at
    // all, while val is derived and necessarily depends on train — disjointness
    // cannot be had otherwise. Verify with:
    //   generate --spec=ccss, then generate --spec=ccss --training-only
    //   → the train split must be byte-identical.
    const trainTaskFingerprints: SampleFingerprintIndex = new Map();
    const trainContentFingerprints: SampleFingerprintIndex = new Map();
    const trainSamples = generateModuleSamples(
        genEntry,
        viewsById,
        tuples,
        'train',
        trainTaskFingerprints,
        trainContentFingerprints
    );

    let valSamples: RenderSample[] = [];
    if (!trainingOnly) {
        const valTaskFingerprints: SampleFingerprintIndex = new Map();
        const valContentFingerprints: SampleFingerprintIndex = new Map();
        valSamples = generateModuleSamples(
            genEntry,
            viewsById,
            tuples,
            'val',
            valTaskFingerprints,
            valContentFingerprints,
            trainTaskFingerprints,
            trainContentFingerprints
        );
    }

    console.log(`[${moduleName}] Generated samples. Train (${trainSamples.length}), Validation (${valSamples.length})`);
    const batches: ModuleRenderBatch[] = [
        {moduleName, split: 'train', samples: trainSamples},
        {moduleName, split: 'val', samples: valSamples}
    ];
    return batches.filter(batch => batch.samples.length > 0);
}

function prepareRenderBatch(
    batch: ModuleRenderBatch,
    outputDir: string,
    viewsById: ReadonlyMap<string, ViewCatalogEntry>
) {
    const directory = resolve(outputDir, SPLIT_DIRS[batch.split], batch.moduleName);
    mkdirSync(directory, {recursive: true});
    const byFilename = new Map(batch.samples.map(sample => [
        `${sample.identity.viewId}\0${sample.fileName}`,
        sample
    ]));
    const samples = radixSortUtf8([...byFilename.keys()]).map(key => byFilename.get(key)!);
    const tasks: DatasetRenderTask[] = samples.map(sample => {
        const {viewId, mode} = sample.identity;
        return {
            sampleKey: sample.sampleKey,
            viewId,
            relativePath: viewsById.get(viewId)?.module.relativePath || viewId,
            outputPath: resolve(directory, sample.fileName),
            payload: buildRenderPayload({
                problem: sample.problem,
                viewId,
                targetLabels: sample.targetLabels,
                mode,
                seed: sample.seed,
                preparedView: sample.preparedView
            })
        };
    });
    return {directory, samples, tasks};
}

function renderMetadata(sample: RenderSample, specName: string): StoredDatasetRow {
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

async function main() {
    const args = parseCliArgs(process.argv.slice(2), GENERATION_CLI_OPTIONS);
    if (process.env[CONTAINER_GENERATION_VARIABLE] !== '1') {
        throw new Error(
            'Dataset generation is container-only. Run npm run generate:dataset -- --spec=<spec_module>.'
        );
    }
    const counters = createWorkCounters();

    const specName = getCliOption(args, 'spec');
    if (!specName) {
        console.error('Error: The --spec parameter is required.');
        console.error('Usage: npm run generate:dataset -- --spec=<spec_module> [--generator=<generator_name>] [--view=<view_id>] [--affected] [--rebuild-graph] [--reset-graph] [--training-only]');
        console.error('Example: npm run generate:dataset -- --spec=ccss');
        process.exit(1);
    }

    const outDir = datasetOutDir(PROJECT_ROOT, datasetDirForSpec(specName));
    const targetModule = getCliOption(args, 'generator');
    const targetView = getCliOption(args, 'view');
    const affectedOnly = args.flag('affected');
    const rebuildGraph = args.flag('rebuild-graph');
    const resetGraph = args.flag('reset-graph');
    const trainingOnly = process.env.npm_config_training_only === 'true' || process.env.npm_config_training_only === '' || args.flag('training-only');
    const replacesCompleteDataset = !targetModule && !targetView && !affectedOnly;
    const {previousManifest, datasetSnapshot} = resolveDatasetGenerationBaseline(
        outDir,
        replacesCompleteDataset
    );
    assertDatasetManifestUpgradeScope(previousManifest, replacesCompleteDataset && !trainingOnly);
    const graphMode = resolveGraphExecutionMode({
        previous: previousManifest,
        previousSupported: !previousManifest
            || (previousManifest.schema_version === DATASET_MANIFEST_SCHEMA_VERSION
                && previousManifest.planner_epoch === DEPENDENCY_PLANNER_EPOCH
                && previousManifest.dependency_graph?.schema_version === DEPENDENCY_GRAPH_SCHEMA_VERSION
                && previousManifest.dependency_graph.planner_epoch === DEPENDENCY_PLANNER_EPOCH
                && previousManifest.dependency_graph.complete === true
                && previousManifest.dependency_graph.matching_index?.generation_plans_by_target !== undefined
                && previousManifest.complete === true
                && previousManifest.spec === specName),
        previousExternalIdentity: previousManifest?.ontology_provenance_hash,
        rebuild: rebuildGraph,
        reset: resetGraph,
        currentExternalIdentity: datasetOntologyProvenanceHash(PROJECT_ROOT)
    });
    assertGraphRebuildIsFullOnly({
        rebuildGraph,
        resetGraph,
        affectedOnly,
        scoped: Boolean(targetModule || targetView),
        trainingOnly
    });
    const ontologyProvenanceChanged = graphMode.externalIdentityChanged;
    const authoritativeRebuild = graphMode.reconstruct;
    const comparisonManifest = graphMode.comparison;
    const trustedPreviousManifest = graphMode.incremental;
    let developmentObservation: ReturnType<typeof inspectDevelopmentInputObservation> | null = null;
    if (ontologyProvenanceChanged) {
        console.log('Ontology provenance changed; reconstructing the complete graph before delta execution.');
    }
    if (graphMode.baselineReset && !resetGraph) {
        console.log('Previous graph schema or planner epoch is unsupported; establishing a new full baseline.');
    }

    if (trustedPreviousManifest) {
        const observation = inspectDevelopmentInputObservation({
            projectRoot: PROJECT_ROOT,
            specName,
            previous: trustedPreviousManifest.development_observation,
            previousMachinery: trustedPreviousManifest.pipeline_machinery,
            rendererEnvironment: currentRendererEnvironment()
        });
        assertDevelopmentGraphReusable(observation);
        developmentObservation = observation;
        counters.add('dataset.development_candidate_files', observation.candidate_files);
        counters.add('dataset.development_relevant_files_checked', observation.relevant_files_checked);
        if (affectedOnly && !targetModule && !targetView && !trainingOnly && observation.clean) {
            counters.add(TYPE_FILE_IMAGE_COUNTER, 0);
            console.log(`Development delta: clean (${observation.reason}); catalog and graph rebuild skipped.`);
            console.log(`[Work counters] ${JSON.stringify(counters.snapshot())}`);
            return;
        }
        console.log(`Development delta requires graph planning: ${observation.reason}.`);
    }

    const validationResult = await normalizeAndValidateSpec(specName);
    if (validationResult.errors.length > 0) {
        console.error(`❌ Spec validation failed for "${specName}" with ${validationResult.errors.length} error(s):`);
        for (const err of validationResult.errors) {
            console.error(`- ${err}`);
        }
        throw new Error(`Spec validation failed for "${specName}". Aborting dataset generation.`);
    }

    const allTargets = validationResult.targets;
    const allTargetsById = new Map(allTargets.map(target => [target.id, target]));
    console.log(`Loaded ${allTargets.length} normalized & deduplicated targets for spec "${specName}" (${validationResult.stats.deduplicatedCount} deduplicated).`);

    const concurrencyOption = getCliOption(args, 'concurrency');
    const concurrency = concurrencyOption === undefined ? DEFAULT_CONCURRENCY : Number(concurrencyOption);
    if (!Number.isInteger(concurrency) || concurrency < 1) {
        throw new Error(`--concurrency must be a positive integer; received "${concurrencyOption}".`);
    }

    const sourceIndex = new SourceContentIndex(PROJECT_ROOT);
    const observedSourcePlan = affectedOnly
        && trustedPreviousManifest
        && developmentObservation
        && !targetModule
        && !targetView
        && !trainingOnly
        ? planObservedDatasetSourceDelta({
            projectRoot: PROJECT_ROOT,
            previous: trustedPreviousManifest,
            changedFiles: developmentObservation.changed_files,
            candidateNodes: developmentObservation.candidate_nodes
        })
        : null;

    let generatorCatalog: GeneratorCatalogEntry[] = [];
    let fullViewCatalog: ViewCatalogEntry[] = [];
    let pairIndex: ReturnType<typeof buildCompatibleModulePairIndex> | null = null;
    let allMatchedTuples: MatchTuple[] = [];
    let incrementalSourcePairs: string[] | null = null;
    let incrementalGraphPairs: string[] | null = null;
    const observedGraphPairs = observedSourcePlan && trustedPreviousManifest
        ? affectedDatasetExecutionPairKeys(observedSourcePlan.plan, trustedPreviousManifest)
        : [];

    if (observedSourcePlan
        && observedGraphPairs.length > 0
        && trustedPreviousManifest?.dependency_graph.matching_index
        && trustedPreviousManifest.development_observation?.entry_files_by_node) {
        const selectedPairs = new Set(observedGraphPairs);
        const generatorIds = new Set(observedGraphPairs.map(key => key.split('#')[0]));
        const viewIds = new Set(observedGraphPairs.map(key => key.split('#')[1]));
        const allCandidateModulesSelected = observedSourcePlan.candidateNodes.every(nodeId => {
            if (nodeId.startsWith('generator:')) {
                return generatorIds.has(nodeId.slice('generator:'.length));
            }
            if (nodeId.startsWith('view:')) {
                return viewIds.has(nodeId.slice('view:'.length));
            }
            return true;
        });
        const recordedEntries = trustedPreviousManifest.development_observation.entry_files_by_node;
        const generatorEntries = new Map([...generatorIds].flatMap(generatorId => {
            const path = recordedEntries[`generator:${generatorId}`];
            return path ? [[generatorId, resolve(PROJECT_ROOT, path)] as const] : [];
        }));
        const viewEntries = new Map([...viewIds].flatMap(viewId => {
            const path = recordedEntries[`view:${viewId}`];
            return path ? [[viewId, resolve(PROJECT_ROOT, path)] as const] : [];
        }));
        const [selectedGenerators, selectedViews] = await Promise.all([
            loadGeneratorCatalog(undefined, counters, generatorEntries),
            loadViewCatalog(undefined, counters, viewEntries)
        ]);
        const capabilitiesUnchanged = allCandidateModulesSelected
            && generatorEntries.size === generatorIds.size
            && viewEntries.size === viewIds.size
            && selectedGenerators.length === generatorIds.size
            && selectedViews.length === viewIds.size
            && selectedGenerators.every(generator =>
                trustedPreviousManifest.dependency_graph.nodes[
                    generatorCapabilityNodeId(generator.generatorId)
                ]?.input_hash === generatorCapabilityInputHash(generator))
            && selectedViews.every(view =>
                trustedPreviousManifest.dependency_graph.nodes[
                    viewCapabilityNodeId(view.viewId)
                ]?.input_hash === viewCapabilityInputHash(view));
        if (capabilitiesUnchanged) {
            const compatible = buildCompatibleModulePairIndex(selectedGenerators, selectedViews, counters);
            pairIndex = subsetCompatibleModulePairIndex(compatible, pair =>
                selectedPairs.has(modulePairKey(pair.generator.generatorId, pair.view.viewId)));
            generatorCatalog = selectedGenerators;
            fullViewCatalog = selectedViews;
            allMatchedTuples = restorePersistedMatchTuples(allTargets, pairIndex,
                trustedPreviousManifest.dependency_graph.matching_index);
            incrementalSourcePairs = observedSourcePlan.pairKeys;
            incrementalGraphPairs = observedGraphPairs;
            counters.add(TYPE_FILE_IMAGE_COUNTER, countImagesAffectedOnlyByTypeFiles(
                trustedPreviousManifest.dependency_graph, observedSourcePlan.graph, observedSourcePlan.plan));
            console.log(
                `Incremental source plan: reused persisted matching and loaded `
                + `${generatorCatalog.length} generator(s), ${fullViewCatalog.length} view(s); `
                + `${incrementalSourcePairs.length} render pair(s), `
                + `${incrementalGraphPairs.length} graph pair(s).`
            );
        } else {
            console.log('Incremental source plan reached a capability change; rebuilding the authored model graph.');
        }
    }

    if (!incrementalSourcePairs) {
        generatorCatalog = await loadGeneratorCatalog(undefined, counters);
        fullViewCatalog = await loadViewCatalog(undefined, counters);
        pairIndex = buildCompatibleModulePairIndex(generatorCatalog, fullViewCatalog, counters);
        const matchDelta = matchTargetsDelta({
            targets: allTargets,
            generatorCatalog,
            viewCatalog: fullViewCatalog,
            specName,
            policyHash: matchingPolicyInputHash(),
            previousGraph: trustedPreviousManifest?.dependency_graph ?? null,
            pairIndex,
            counters
        });
        allMatchedTuples = matchDelta.tuples;
        console.log(
            `Matching plan: ${matchDelta.reusedTuples} tuple(s) reused; `
            + `${matchDelta.evaluatedTargets} target scan(s), ${matchDelta.evaluatedPairs} changed pair(s).`
        );
    }
    if (!pairIndex) throw new Error('Could not construct the compatible generator/view pair index.');

    const requestedModules = targetModule
        ? generatorCatalog.filter(g =>
            g.generatorId === targetModule || g.module.relativePath === targetModule || g.module.category === targetModule)
        : generatorCatalog;

    const requestedViews = targetView
        ? fullViewCatalog.filter(v =>
            v.viewId === targetView || v.module.relativePath === targetView || v.module.category === targetView)
        : fullViewCatalog;

    if (requestedModules.length === 0) {
        throw new Error(`No generator modules matched --generator=${targetModule}.`);
    }
    if (requestedViews.length === 0) {
        throw new Error(`No views matched --view=${targetView}.`);
    }

    const requestedGeneratorIds = new Set(requestedModules.map(module => module.generatorId));
    const requestedViewIds = new Set(requestedViews.map(view => view.viewId));
    const requestedMatchedTuples = allMatchedTuples.filter(tuple =>
        requestedGeneratorIds.has(tuple.generatorId) && requestedViewIds.has(tuple.viewId));
    if (requestedMatchedTuples.length === 0) {
        throw new Error('The selected generation scope contains no matched generator-view tuples.');
    }

    const requestedScope: ManifestUpdateScope = {
        fullDataset: !targetModule && !targetView,
        generatorIds: requestedModules.map(module => module.generatorId),
        viewIds: targetView ? requestedViews.map(view => view.viewId) : undefined
    };
    let generationScope = requestedScope;
    let matchedTuples = requestedMatchedTuples;
    if (incrementalSourcePairs) {
        const renderPairs = new Set(incrementalSourcePairs);
        generationScope = {
            fullDataset: false,
            pairKeys: incrementalSourcePairs,
            generatorIds: radixSortUtf8([
                ...new Set(incrementalSourcePairs.map(key => key.split('#')[0]))
            ])
        };
        matchedTuples = allMatchedTuples.filter(tuple =>
            renderPairs.has(modulePairKey(tuple.generatorId, tuple.viewId)));
        if (incrementalSourcePairs.length > 0) {
            console.log(`Affected execution: ${incrementalSourcePairs.length} exact generator/view pair(s).`);
        }
    }
    let graphOnlyBuild: ReturnType<typeof buildDatasetManifest> | null = null;
    // The observed-source fast path intentionally holds only the selected
    // module subgraph. It is merged into the trusted complete baseline after
    // rendering and must never be compared as though it were a complete graph.
    if (!incrementalSourcePairs
        && (affectedOnly || !requestedScope.fullDataset || authoritativeRebuild)) {
        const planningBuild = buildDatasetManifest({
            projectRoot: PROJECT_ROOT,
            datasetDir: outDir,
            specName,
            targets: allTargets,
            generators: generatorCatalog,
            views: fullViewCatalog,
            tuples: allMatchedTuples,
            pairIndex,
            generatedSplits: trainingOnly ? ['train'] : ['train', 'val'],
            sourceIndex,
            datasetSnapshot,
            reuseImageIdentityFrom: comparisonManifest?.dependency_graph,
            previousObservation: comparisonManifest?.development_observation,
            counters
        });
        const plan = assertDatasetGenerationScope(comparisonManifest, planningBuild, requestedScope);
        if (!plan.clean) {
            counters.add(TYPE_FILE_IMAGE_COUNTER, countImagesAffectedOnlyByTypeFiles(
                comparisonManifest?.dependency_graph ?? null, planningBuild.dependency_graph, plan));
        }
        console.log(
            `Dependency plan: ${plan.changed_roots.length} changed root(s), `
            + `${plan.affected_nodes.length} affected node(s), ${plan.reuse_nodes.length} reusable node(s).`
        );
        if (affectedOnly || authoritativeRebuild) {
            if (plan.clean) {
                if (comparisonManifest) {
                    graphOnlyBuild = planningBuild;
                } else if (!requestedScope.fullDataset) {
                    throw new Error(
                        'Affected-only generation has no trusted prior dependency state. '
                        + 'Run one unfiltered full generation to establish the shard baseline.'
                    );
                } else {
                    console.log('Dependency baseline unavailable; performing the required full generation.');
                }
            } else {
                const pairKeys = affectedDatasetPairKeys(plan, planningBuild, comparisonManifest);
                if (pairKeys.length === 0) {
                    const ontologyMetadataChanged = comparisonManifest?.ontology_provenance_hash
                        !== planningBuild.ontology_semantics.provenance_hash;
                    const developmentObservationChanged = Boolean(
                        planningBuild.development_observation
                        && digestIdentity(comparisonManifest?.development_observation ?? null)
                            !== digestIdentity(planningBuild.development_observation)
                    ) || Boolean(
                        planningBuild.pipeline_machinery
                        && comparisonManifest?.pipeline_machinery?.sha256 !== planningBuild.pipeline_machinery.sha256
                    );
                    if (plan.affected_nodes.length > 0
                        || ontologyMetadataChanged
                        || developmentObservationChanged) {
                        graphOnlyBuild = planningBuild;
                    } else {
                        console.log('Dependency plan is unchanged; no dataset pairs require rendering or publication.');
                        console.log(`[Work counters] ${JSON.stringify(counters.snapshot())}`);
                        return;
                    }
                } else {
                    const selectedPairs = new Set(pairKeys);
                    generationScope = {
                        fullDataset: false,
                        pairKeys,
                        generatorIds: radixSortUtf8([...new Set(pairKeys.map(key => key.split('#')[0]))])
                    };
                    matchedTuples = allMatchedTuples.filter(tuple =>
                        selectedPairs.has(modulePairKey(tuple.generatorId, tuple.viewId)));
                    console.log(`Affected execution: ${pairKeys.length} exact generator/view pair(s).`);
                }
            }
        }
    }

    if (graphOnlyBuild) {
        const graphOnlyScope: ManifestUpdateScope = {
            fullDataset: false,
            pairKeys: [],
            generatorIds: []
        };
        const graphTransaction = beginDatasetStoreTransaction(outDir, graphOnlyScope);
        try {
            const {manifest, executionPlan} = createDatasetManifest({
                projectRoot: PROJECT_ROOT,
                specName,
                build: graphOnlyBuild,
                scope: graphOnlyScope,
                previous: comparisonManifest
            });
            graphTransaction.commit(manifest, executionPlan);
            const storeStats = graphTransaction.stats();
            counters.add('dataset.shards_written', storeStats.shards_written);
            counters.add('dataset.shards_reused', storeStats.shards_reused);
            counters.add('dataset.image_bytes_written', storeStats.image_bytes_written);
            console.log(
                `Published reconstructed graph with ${executionPlan.affected_nodes.length} `
                + 'affected non-render node(s) and no image rendering.'
            );
            console.log(`[Work counters] ${JSON.stringify(counters.snapshot())}`);
            return;
        } catch (error) {
            graphTransaction.rollback();
            throw error;
        }
    }

    if (incrementalSourcePairs
        && incrementalSourcePairs.length === 0
        && incrementalGraphPairs
        && trustedPreviousManifest
        && observedSourcePlan) {
        const manifestTargets = radixSortUtf8([...new Set(allMatchedTuples.map(tuple => tuple.target.id))])
            .map(targetId => allTargetsById.get(targetId)!);
        const partialManifestBuild = buildDatasetManifest({
            projectRoot: PROJECT_ROOT,
            datasetDir: outDir,
            specName,
            targets: manifestTargets,
            generators: generatorCatalog,
            views: fullViewCatalog,
            tuples: allMatchedTuples,
            pairIndex,
            generatedSplits: ['train', 'val'],
            sourceIndex,
            datasetSnapshot,
            reuseImageIdentityFrom: trustedPreviousManifest.dependency_graph,
            counters
        });
        const manifestBuild = mergeObservedDatasetBuild({
            projectRoot: PROJECT_ROOT,
            specName,
            previous: trustedPreviousManifest,
            observedGraph: observedSourcePlan.graph,
            partial: partialManifestBuild,
            pairKeys: incrementalGraphPairs,
            sourceIndex
        });
        counters.add('dataset.source_directories_read', manifestBuild.source_stats.directories_read);
        counters.add('dataset.source_files_read', manifestBuild.source_stats.files_read);
        counters.add('dataset.source_bytes_read', manifestBuild.source_stats.bytes_read);
        const graphOnlyScope: ManifestUpdateScope = {
            fullDataset: false,
            pairKeys: [],
            generatorIds: []
        };
        const graphTransaction = beginDatasetStoreTransaction(outDir, graphOnlyScope);
        try {
            const {manifest, executionPlan} = createDatasetManifest({
                projectRoot: PROJECT_ROOT,
                specName,
                build: manifestBuild,
                scope: graphOnlyScope,
                previous: comparisonManifest
            });
            graphTransaction.commit(manifest, executionPlan);
            const storeStats = graphTransaction.stats();
            counters.add('dataset.shards_written', storeStats.shards_written);
            counters.add('dataset.shards_reused', storeStats.shards_reused);
            counters.add('dataset.image_bytes_written', storeStats.image_bytes_written);
            console.log(
                `Published ${incrementalGraphPairs.length} affected validation-only pair subgraph(s) `
                + 'without image rendering.'
            );
            console.log(`[Work counters] ${JSON.stringify(counters.snapshot())}`);
            return;
        } catch (error) {
            graphTransaction.rollback();
            throw error;
        }
    }

    const selectedGeneratorIds = new Set(generationScope.fullDataset
        ? requestedModules.map(module => module.generatorId)
        : generationScope.generatorIds);
    const modulesToRun = requestedModules.filter(module => selectedGeneratorIds.has(module.generatorId));
    const selectedViewIds = new Set(matchedTuples.map(tuple => tuple.viewId));
    const viewCatalog = requestedViews.filter(view => selectedViewIds.has(view.viewId));
    const viewsById = new Map(viewCatalog.map(view => [view.viewId, view]));
    const tuplesByGenerator = new Map<string, MatchTuple[]>();
    for (const tuple of matchedTuples) {
        const group = tuplesByGenerator.get(tuple.generatorId);
        if (group) group.push(tuple);
        else tuplesByGenerator.set(tuple.generatorId, [tuple]);
    }

    initializeRenderWork(counters);
    let browser: Browser | undefined;
    let transaction: ReturnType<typeof beginDatasetStoreTransaction> | undefined;

    try {
        browser = await chromium.launch({ headless: true });
        const startTime = performance.now();
        const pool = new DatasetRenderPool(browser, {baseUrl: BASE_URL, concurrency, counters});
        let totalImages: number;
        try {
            if (viewCatalog.length > 0) {
                console.log(`Preflighting ${viewCatalog.length} renderer view(s) at ${BASE_URL}...`);
                await pool.preflight(viewCatalog.map(view => ({viewId: view.viewId, relativePath: view.module.relativePath})));
                console.log('Renderer preflight passed.');
            }

            transaction = beginDatasetStoreTransaction(outDir, generationScope);
            const stagingDir = transaction.stagingDir;
            const batches = modulesToRun.flatMap(module => generateModuleBatches(
                module, viewsById, tuplesByGenerator.get(module.generatorId) ?? [], trainingOnly
            )).map(batch => prepareRenderBatch(batch, stagingDir, viewsById));
            const tasks = batches.flatMap(batch => batch.tasks);
            console.log(`\n--- Rendering ${tasks.length} image(s) across ${batches.length} module/split batch(es) ---`);
            const progressInterval = Math.max(1, Math.ceil(tasks.length / 10));
            const result = await pool.render(tasks, completed => {
                if (completed % progressInterval === 0 || completed === tasks.length) {
                    console.log(`Render progress: ${completed}/${tasks.length}`);
                }
            });
            totalImages = result.renderedImages;
            if (result.failures.length > 0) {
                console.error(`\nFAILED! ${result.failures.length} render failure(s) after ${totalImages} successful image(s):`);
                for (const message of radixSortUtf8(result.failures.map(failure => failure.message))) {
                    console.error(`- ${message}`);
                }
                throw new AggregateError(result.failures, 'Dataset rendering completed with failures.');
            }
            for (const {directory, samples} of batches) {
                mergeModuleMetadata(directory, samples.map(sample => renderMetadata(sample, specName)));
            }
        } finally {
            await pool.close();
        }

        finalizeDatasetMetadata(transaction.stagingDir, SPLIT_DIRS.train);
        finalizeDatasetMetadata(transaction.stagingDir, SPLIT_DIRS.val);
        const candidate = transaction.prepare();
        const manifestTargets = incrementalSourcePairs
            ? radixSortUtf8([...new Set(allMatchedTuples.map(tuple => tuple.target.id))])
                .map(targetId => allTargetsById.get(targetId)!)
            : allTargets;
        const partialManifestBuild = buildDatasetManifest({
            projectRoot: PROJECT_ROOT,
            datasetDir: outDir,
            specName,
            targets: manifestTargets,
            generators: generatorCatalog,
            views: fullViewCatalog,
            tuples: allMatchedTuples,
            pairIndex,
            generatedSplits: trainingOnly ? ['train'] : ['train', 'val'],
            sourceIndex,
            datasetSnapshot: candidate,
            previousObservation: comparisonManifest?.development_observation,
            counters
        });
        const manifestBuild = incrementalSourcePairs
            && incrementalGraphPairs
            && trustedPreviousManifest
            && observedSourcePlan
            ? mergeObservedDatasetBuild({
                projectRoot: PROJECT_ROOT,
                specName,
                previous: trustedPreviousManifest,
                observedGraph: observedSourcePlan.graph,
                partial: partialManifestBuild,
                pairKeys: incrementalGraphPairs,
                sourceIndex
            })
            : partialManifestBuild;
        counters.add('dataset.source_directories_read', manifestBuild.source_stats.directories_read);
        counters.add('dataset.source_files_read', manifestBuild.source_stats.files_read);
        counters.add('dataset.source_bytes_read', manifestBuild.source_stats.bytes_read);
        const {manifest, executionPlan} = createDatasetManifest({
            projectRoot: PROJECT_ROOT,
            specName,
            build: manifestBuild,
            scope: generationScope,
            previous: comparisonManifest
        });
        transaction.commit(manifest, executionPlan);
        const storeStats = transaction.stats();
        counters.add('dataset.shards_written', storeStats.shards_written);
        counters.add('dataset.shards_reused', storeStats.shards_reused);
        counters.add('dataset.image_bytes_written', storeStats.image_bytes_written);

        const duration = ((performance.now() - startTime) / 1000).toFixed(2);
        console.log(`\nDONE! Generated ${totalImages} images in ${duration}s.`);
    } catch (error) {
        transaction?.rollback();
        throw error;
    } finally {
        console.log(`[Work counters] ${JSON.stringify(counters.snapshot())}`);
        await browser?.close();
    }
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
