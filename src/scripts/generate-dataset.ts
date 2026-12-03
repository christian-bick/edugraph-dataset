import { Browser, Page, chromium } from 'playwright';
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
import {createWorkCounters, type WorkCounters} from '../lib/work-counters.ts';
import {initializeRenderWork, measureRenderNavigation, measureRenderSample, recordRenderResource} from '../lib/render-work.ts';
import { normalizeAndValidateSpec } from '../lib/spec-validator.ts';
import {GENERATION_CLI_OPTIONS, getCliOption, parseCliArgs} from '../lib/cli.ts';
import { datasetDirForSpec, datasetOutDir } from '../lib/dataset-paths.ts';
import {
    DatasetRow,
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
import {beginDatasetStoreTransaction} from '../lib/dataset-store.ts';
import { CONTAINER_GENERATION_VARIABLE, RENDER_CONTEXT_OPTIONS } from '../lib/render-environment.ts';
import {currentRendererEnvironment} from '../lib/render-environment.ts';
import {assertGraphRebuildIsFullOnly} from '../lib/container-generation.ts';
import {captureViewScreenshot} from '../lib/capture-view.ts';
import {assertDevelopmentGraphReusable, inspectDevelopmentInputObservation} from '../lib/development-observation.ts';
import {DEPENDENCY_PLANNER_EPOCH, DEPENDENCY_GRAPH_SCHEMA_VERSION, TYPE_FILE_IMAGE_COUNTER,
    countImagesAffectedOnlyByTypeFiles} from '../lib/dependency-planner.ts';
import {resolveGraphExecutionMode} from '../lib/graph-execution-mode.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = resolve(__dirname, '..', '..');
const BASE_URL = process.env.RENDER_BASE_URL ?? 'http://localhost:5173';
const DEFAULT_CONCURRENCY = 8;
const DEFAULT_PREFLIGHT_CONCURRENCY = 4;

interface PageDiagnostics {
    pageErrors: string[];
    consoleErrors: string[];
    failedRequests: string[];
}

interface RenderBatchResult {
    renderedImages: number;
    failures: Error[];
}

function attachPageDiagnostics(page: Page, baseUrl: string): PageDiagnostics {
    const diagnostics: PageDiagnostics = { pageErrors: [], consoleErrors: [], failedRequests: [] };
    page.on('pageerror', error => diagnostics.pageErrors.push(error.message || String(error)));
    page.on('console', message => {
        if (message.type() === 'error') diagnostics.consoleErrors.push(message.text());
    });
    page.on('requestfailed', request => {
        const errorText = request.failure()?.errorText ?? 'failed';
        // Vite/Chromium can abort a superseded optimized-dependency request
        // while navigation still completes normally. Missing local resources
        // use other failure codes and remain renderer-gating diagnostics.
        if (request.url().startsWith(baseUrl) && errorText !== 'net::ERR_ABORTED') {
            diagnostics.failedRequests.push(`${request.url()} (${errorText})`);
        }
    });
    return diagnostics;
}

function formatDiagnostics(diagnostics: PageDiagnostics): string {
    return [
        ...diagnostics.pageErrors.map(error => `page error: ${error}`),
        ...diagnostics.consoleErrors.map(error => `console error: ${error}`),
        ...diagnostics.failedRequests.map(error => `request failed: ${error}`)
    ].join('; ');
}

function resetDiagnostics(diagnostics: PageDiagnostics): void {
    diagnostics.pageErrors.length = 0;
    diagnostics.consoleErrors.length = 0;
    diagnostics.failedRequests.length = 0;
}

function renderViewUrl(baseUrl: string, relativePath: string): string {
    return `${baseUrl.replace(/\/$/, '')}/visuals/views/${relativePath}/view.html`;
}

async function preflightViews(
    browser: Browser,
    views: ViewCatalogEntry[],
    baseUrl: string,
    concurrency: number,
    counters: WorkCounters
): Promise<void> {
    if (views.length === 0) return;
    console.log(`Preflighting ${views.length} renderer view(s) at ${baseUrl}...`);
    const viewsById = new Map(views.map(view => [view.viewId, view]));
    const queue = radixSortUtf8([...viewsById.keys()]).map(id => viewsById.get(id)!);
    let queueIndex = 0;
    const failures: Error[] = [];
    let failed = false;

    const worker = async () => {
        const context = await browser.newContext(RENDER_CONTEXT_OPTIONS);
        recordRenderResource(counters, 'preflight', 'contexts');
        try {
            while (!failed) {
                const view = queue[queueIndex++];
                if (!view) break;
                const page = await context.newPage();
                recordRenderResource(counters, 'preflight', 'pages');
                const diagnostics = attachPageDiagnostics(page, baseUrl);
                const url = renderViewUrl(baseUrl, view.module.relativePath);
                try {
                    await measureRenderNavigation(counters, 'preflight', async () => {
                        const response = await page.goto(url, { waitUntil: 'networkidle' });
                        if (!response || !response.ok()) {
                            throw new Error(`HTTP ${response?.status() ?? 'no response'}`);
                        }
                        await page.waitForFunction(() => typeof window.renderView === 'function');
                    });
                    if (diagnostics.pageErrors.length > 0 || diagnostics.failedRequests.length > 0) {
                        throw new Error(formatDiagnostics(diagnostics));
                    }
                } catch (error) {
                    failed = true;
                    const detail = formatDiagnostics(diagnostics);
                    failures.push(new Error(
                        `Renderer preflight failed for ${view.viewId} (${url}): ${error instanceof Error ? error.message : error}` +
                        (detail ? `; ${detail}` : '')
                    ));
                } finally {
                    await page.close();
                }
            }
        } finally {
            await context.close();
        }
    };

    await Promise.all(Array.from(
        { length: Math.min(concurrency, queue.length) },
        () => worker()
    ));
    if (failures.length > 0) throw new AggregateError(failures, 'Renderer preflight failed.');
    console.log('Renderer preflight passed.');
}

async function renderSamples(
    browser: Browser,
    outputDir: string,
    specName: string,
    baseUrl: string,
    split: SampleSplit,
    moduleName: string,
    samples: RenderSample[],
    concurrency: number,
    viewPathMap: Record<string, string>,
    counters: WorkCounters
): Promise<RenderBatchResult> {
    if (samples.length === 0) return { renderedImages: 0, failures: [] };

    const splitDirName = SPLIT_DIRS[split];
    console.log(`\n--- Rendering [${moduleName}] Split: ${splitDirName} (${samples.length} samples) ---`);
    const splitOutputDir = resolve(outputDir, splitDirName, moduleName);
    mkdirSync(splitOutputDir, { recursive: true });

    // Order by view to minimize page navigations; workers pull from a shared
    // queue, which is safe because every render is fully self-seeded.
    const samplesByOrder = new Map(samples.map(sample => [
        `${sample.identity.viewId}\0${sample.fileName}`,
        sample
    ]));
    const taskQueue = radixSortUtf8([...samplesByOrder.keys()]).map(key => samplesByOrder.get(key)!);
    const totalTasks = taskQueue.length;
    let taskIndex = 0;
    let attemptedTasks = 0;
    let completedTasks = 0;
    const metadata: DatasetRow[] = [];
    const failures: Error[] = [];

    const processQueue = async () => {
        const context = await browser.newContext(RENDER_CONTEXT_OPTIONS);
        recordRenderResource(counters, 'render', 'contexts');
        let page = await context.newPage();
        recordRenderResource(counters, 'render', 'pages');
        let diagnostics = attachPageDiagnostics(page, baseUrl);
        let currentViewUrl = '';

        try {
            while (true) {
                const sample = taskQueue[taskIndex++];
                if (!sample) break;
                counters.add('render.samples_attempted');
                resetDiagnostics(diagnostics);

                try {
                    const { identity } = sample;
                    const viewPath = viewPathMap[identity.viewId] || identity.viewId;
                    const url = renderViewUrl(baseUrl, viewPath);

                    if (currentViewUrl !== url) {
                        await measureRenderNavigation(counters, 'render', async () => {
                            const response = await page.goto(url, { waitUntil: 'networkidle' });
                            if (!response || !response.ok()) {
                                throw new Error(`View returned HTTP ${response?.status() ?? 'no response'}: ${url}`);
                            }
                            await page.waitForFunction(() => typeof window.renderView === 'function');
                            // CSS transitions/animations make pixels depend on screenshot
                            // timing and on the previous render of the reused page —
                            // disable them so every render settles instantly.
                            await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });
                        });
                        currentViewUrl = url;
                    }

                    await measureRenderSample(counters, async () => {
                        const payload = buildRenderPayload({
                            problem: sample.problem,
                            viewId: identity.viewId,
                            targetLabels: sample.targetLabels,
                            mode: identity.mode,
                            seed: sample.seed,
                            preparedView: sample.preparedView
                        });

                        await page.evaluate((p) => window.renderView!(p), payload);
                        // Wait for fonts and images to be fully loaded so pixel output
                        // does not depend on cache warmth of the reused page.
                        await page.waitForFunction(() =>
                            document.fonts.status === 'loaded'
                            && Array.from(document.images).every(img => img.complete && img.naturalWidth > 0)
                        );
                        await page.waitForTimeout(60);
                        if (diagnostics.pageErrors.length > 0) {
                            throw new Error(formatDiagnostics(diagnostics));
                        }
                        const viewErrorLocator = page.locator('[data-view-error="true"]');
                        const viewError = await viewErrorLocator.count() > 0
                            ? await viewErrorLocator.first().textContent()
                            : null;
                        if (viewError) throw new Error(viewError.trim());

                        const outPath = resolve(splitOutputDir, sample.fileName);
                        await captureViewScreenshot(page, outPath);
                    });

                    metadata.push({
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
                    });

                    completedTasks++;
                    counters.add('render.samples_rendered');
                } catch (error) {
                    counters.add('render.samples_failed');
                    const message = error instanceof Error ? error.message : String(error);
                    const detail = message.startsWith('Invalid problem data:')
                        ? ''
                        : formatDiagnostics(diagnostics);
                    failures.push(new Error(
                        `Failed to render ${sample.sampleKey}: ${message}` +
                        (detail ? `; ${detail}` : '')
                    ));

                    // An ErrorBoundary remains tripped for the lifetime of its
                    // React tree. Recreate the page so one invalid sample cannot
                    // contaminate the next render assigned to this worker.
                    await page.close().catch(() => undefined);
                    page = await context.newPage();
                    recordRenderResource(counters, 'render', 'pages');
                    diagnostics = attachPageDiagnostics(page, baseUrl);
                    currentViewUrl = '';
                } finally {
                    attemptedTasks++;
                    if (attemptedTasks % Math.max(1, Math.floor(totalTasks / 10)) === 0) {
                        console.log(`[${moduleName}:${splitDirName}] Progress: ${Math.floor((attemptedTasks / totalTasks) * 100)}%`);
                    }
                }
            }
        } catch (error) {
            const detail = formatDiagnostics(diagnostics);
            failures.push(new Error(
                `Render worker failed for ${moduleName}:${splitDirName}: ${error instanceof Error ? error.message : error}` +
                (detail ? `; ${detail}` : '')
            ));
        } finally {
            await context.close();
        }
    };

    await Promise.all(Array.from(
        { length: Math.min(concurrency, taskQueue.length) },
        () => processQueue()
    ));

    if (attemptedTasks !== totalTasks) {
        failures.push(new Error(`Attempted ${attemptedTasks}/${totalTasks} expected renders.`));
    }

    if (failures.length === 0) {
        mergeModuleMetadata(splitOutputDir, metadata);
        console.log(`[${moduleName}:${splitDirName}] Wrote modular metadata to .metadata.jsonl`);
    } else {
        console.error(`[${moduleName}:${splitDirName}] ${failures.length} render failure(s); successful artifacts remain staged only.`);
    }

    return { renderedImages: completedTasks, failures };
}

async function runModulePipeline(
    browser: Browser,
    outputDir: string,
    specName: string,
    baseUrl: string,
    genEntry: GeneratorCatalogEntry,
    viewCatalog: ViewCatalogEntry[],
    tuples: readonly MatchTuple[],
    trainingOnly: boolean,
    concurrency: number,
    counters: WorkCounters
): Promise<RenderBatchResult> {
    const moduleName = genEntry.generatorId;
    console.log(`\n--- Starting Pipeline for Module: ${moduleName} (${genEntry.module.relativePath}) ---`);

    const viewPathMap: Record<string, string> = {};
    const viewsById = new Map<string, ViewCatalogEntry>();
    for (const view of viewCatalog) {
        viewPathMap[view.viewId] = view.module.relativePath;
        viewsById.set(view.viewId, view);
    }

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

    const trainResult = await renderSamples(
        browser,
        outputDir,
        specName,
        baseUrl,
        'train',
        moduleName,
        trainSamples,
        concurrency,
        viewPathMap,
        counters
    );
    let valResult: RenderBatchResult = { renderedImages: 0, failures: [] };
    if (valSamples.length > 0) {
        valResult = await renderSamples(
            browser,
            outputDir,
            specName,
            baseUrl,
            'val',
            moduleName,
            valSamples,
            concurrency,
            viewPathMap,
            counters
        );
    }
    return {
        renderedImages: trainResult.renderedImages + valResult.renderedImages,
        failures: [...trainResult.failures, ...valResult.failures]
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
    const viewsToPreflight = viewCatalog;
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
        await preflightViews(
            browser,
            viewsToPreflight,
            BASE_URL,
            Math.min(DEFAULT_PREFLIGHT_CONCURRENCY, concurrency),
            counters
        );

        transaction = beginDatasetStoreTransaction(outDir, generationScope);

        let totalImages = 0;
        const renderFailures: Error[] = [];
        for (const genEntry of modulesToRun) {
            const result = await runModulePipeline(
                browser,
                transaction.stagingDir,
                specName,
                BASE_URL,
                genEntry,
                viewCatalog,
                tuplesByGenerator.get(genEntry.generatorId) ?? [],
                trainingOnly,
                concurrency,
                counters
            );
            totalImages += result.renderedImages;
            renderFailures.push(...result.failures);
        }

        if (renderFailures.length > 0) {
            console.error(`\nFAILED! ${renderFailures.length} render(s) failed after ${totalImages} successful image(s):`);
            for (const message of radixSortUtf8(renderFailures.map(failure => failure.message))) {
                console.error(`- ${message}`);
            }
            throw new AggregateError(renderFailures, 'Dataset rendering completed with failures.');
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
