import {lstatSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {chromium} from 'playwright';
import {type ContentDigest, digestContent, radixSortUtf8} from './content-identity.ts';
import {DatasetRenderPool, type DatasetRenderTask} from './dataset-render-pool.ts';
import {
    buildRenderPayload, computeSampleKey, DEFAULT_VAL_RATIO, isValTuple, loadGeneratorCatalog, loadViewCatalog,
    type MatchTuple, SPLIT_DIRS, type ViewCatalogEntry
} from './generation.ts';
import {generateModuleSamples, renderMetadata, type RenderSample, type SampleFingerprintIndex} from './generation-orchestration.ts';
import {findLeafModules} from './module-resolver.ts';
import {CANONICAL_RENDERER_ID, CONTAINER_GENERATION_VARIABLE, currentRendererEnvironment} from './render-environment.ts';
import {initializeRenderWork} from './render-work.ts';
import type {EvidenceSample} from './shared-evidence.ts';
import {indexContent, indexTasks} from './split-report.ts';
import {createWorkCounters} from './work-counters.ts';

interface EvidenceRenderOptions {
    tuples: MatchTuple[];
    retained: EvidenceSample[];
    /** Continuing an existing training binding may have no directly owned training pair. */
    validationOnlyPlans?: ReadonlySet<string>;
    trainingOnly: boolean;
    concurrency: number;
    stagingDir: string;
    projectRoot: string;
}

export type RenderedEvidence = EvidenceSample & {imagePath: string};

interface CachedImage {
    path: string;
    image: ContentDigest;
}

export interface RenderEvidenceSamplesOptions extends Pick<EvidenceRenderOptions, 'concurrency' | 'stagingDir' | 'projectRoot'> {
    samples: readonly RenderSample[];
    /** The caller selects the expected digest for each locked physical sample key. */
    cached?: ReadonlyMap<string, CachedImage>;
}

export class EvidenceRenderRequired extends Error {
    constructor() {
        super('Shared evidence rendering requires the canonical generation container.');
    }
}

function requireCanonicalRenderer() {
    if (process.env[CONTAINER_GENERATION_VARIABLE] !== '1' || currentRendererEnvironment() !== CANONICAL_RENDERER_ID) {
        throw new EvidenceRenderRequired();
    }
}

function verifiedImage({path, image}: CachedImage) {
    const stat = lstatSync(path, {throwIfNoEntry: false});
    if (!stat?.isFile() || stat.size !== image.bytes) return;
    const bytes = readFileSync(path);
    const actual = digestContent(bytes);
    if (actual.bytes === image.bytes && actual.sha256 === image.sha256) return bytes;
}

function selectedEntries(root: string, ids: Set<string>) {
    return new Map(findLeafModules(root).filter(module => ids.has(module.id))
        .map(module => [module.id, resolve(module.absolutePath, 'spec.ts')]));
}

function pendingDraws({tuples, retained, validationOnlyPlans, trainingOnly}: EvidenceRenderOptions) {
    const saved = new Set(retained.map(sample => sample.row.sample_key));
    const ordered = new Map<string, MatchTuple>();
    for (const tuple of tuples) {
        const key = JSON.stringify([tuple.generatorId, tuple.viewId, tuple.target.id]);
        if (ordered.has(key)) throw new Error(`Duplicate physical generation request: ${key}`);
        ordered.set(key, tuple);
    }
    const pending = {train: new Map<string, MatchTuple[]>(), val: new Map<string, MatchTuple[]>()};
    const views = new Set<string>();
    for (const key of radixSortUtf8([...ordered.keys()])) {
        const tuple = ordered.get(key)!;
        const {target: {id: targetId}, generatorId, viewId} = tuple;
        for (const split of ['train', 'val'] as const) {
            if (split === 'val' && (trainingOnly || !isValTuple(targetId, generatorId, viewId, DEFAULT_VAL_RATIO))) continue;
            const identity = {targetId, generatorId, viewId, split, instanceIdx: 0};
            const question = saved.has(computeSampleKey({...identity, mode: 'question'}));
            const solution = saved.has(computeSampleKey({...identity, mode: 'solution'}));
            if (question !== solution) throw new Error(`Incomplete retained pair: ${key} (${split}).`);
            if (question || (split === 'train' && validationOnlyPlans?.has(tuple.plan.hash))) continue;
            const group = pending[split].get(generatorId) ?? [];
            group.push(tuple);
            pending[split].set(generatorId, group);
            views.add(viewId);
        }
    }
    return {pending, views};
}

function retainedReservations(retained: EvidenceSample[]) {
    const train = retained.filter(sample => sample.split === 'train').map(sample => sample.row);
    const val = retained.filter(sample => sample.split === 'val').map(sample => sample.row);
    const trainTasks = indexTasks(train);
    const trainContent = indexContent(train);
    const valTasks = indexTasks(val);
    const valContent = indexContent(val);
    return {
        train: (view: string, task: string) => Boolean(trainTasks.get(view)?.has(task)),
        val: (view: string, task: string, content: string) =>
            Boolean(valTasks.get(view)?.has(task) || trainContent.get(view)?.has(content)),
        // A pinned validation image cannot change the training draw. Report the conflict after drawing.
        checkTraining(samples: RenderSample[]) {
            for (const sample of samples) {
                if (valContent.get(sample.identity.viewId)?.has(sample.contentFingerprint)) {
                    throw new Error(`Training draw conflicts with retained validation content: ${sample.sampleKey}`);
                }
            }
        }
    };
}

/** Draw and stage just the missing physical pairs. The caller owns verification and publication. */
export async function renderMissingEvidence(options: EvidenceRenderOptions): Promise<RenderedEvidence[]> {
    const {pending, views} = pendingDraws(options);
    if (!views.size) return [];
    requireCanonicalRenderer();
    const counters = createWorkCounters();
    const generatorsRoot = resolve(options.projectRoot, 'src/generators');
    const viewsRoot = resolve(options.projectRoot, 'src/visuals/views');
    const generators = new Set([...pending.train.keys(), ...pending.val.keys()]);
    const [generatorCatalog, viewCatalog] = await Promise.all([
        loadGeneratorCatalog(generatorsRoot, counters, selectedEntries(generatorsRoot, generators)),
        loadViewCatalog(viewsRoot, counters, selectedEntries(viewsRoot, views))
    ]);
    const generatorsById = new Map(generatorCatalog.map(entry => [entry.generatorId, entry]));
    const viewsById = new Map(viewCatalog.map(view => [view.viewId, view]));
    const reservations = retainedReservations(options.retained);
    const trainTasks: SampleFingerprintIndex = new Map();
    const trainContent: SampleFingerprintIndex = new Map();
    const samples: RenderSample[] = [];
    for (const split of ['train', 'val'] as const) {
        const tasks = split === 'train' ? trainTasks : new Map();
        const content = split === 'train' ? trainContent : new Map();
        for (const [generatorId, tuples] of pending[split]) {
            const generator = generatorsById.get(generatorId);
            if (!generator) throw new Error(`Missing generator implementation for shared evidence: ${generatorId}`);
            // Train content excludes every matching validation payload. Passing the train
            // tasks as association candidates would also mutate train on exhausted draws.
            const draws = generateModuleSamples(generator, viewsById, tuples, split, tasks, content,
                undefined, split === 'val' ? trainContent : undefined, reservations[split]);
            if (split === 'train') {
                reservations.checkTraining(draws);
                const represented = new Set(draws.flatMap(s => [s.identity.targetId, ...s.associatedTargetIds]
                    .map(id => JSON.stringify([id, s.identity.viewId]))));
                for (const tuple of tuples) {
                    if (!represented.has(JSON.stringify([tuple.target.id, tuple.viewId]))) {
                        throw new Error(`No admissible training evidence for ${tuple.target.id}/${generatorId}/${tuple.viewId}.`);
                    }
                }
            }
            samples.push(...draws);
        }
    }

    return renderEvidenceSamples({...options, samples}, viewCatalog, counters);
}

/** Stage in draw order. Only unverified images require view loading and a browser. */
export async function renderEvidenceSamples(
    options: RenderEvidenceSamplesOptions, views?: readonly ViewCatalogEntry[], counters = createWorkCounters()
): Promise<RenderedEvidence[]> {
    const paths = new Set<string>();
    const pending: {sample: RenderSample; outputPath: string}[] = [];
    const staged = options.samples.map(sample => {
        const {generatorId, split} = sample.identity;
        const row = renderMetadata(sample, 'shared');
        row.file_name = `${generatorId}/${row.file_name}`;
        const imagePath = resolve(options.stagingDir, SPLIT_DIRS[split], row.file_name);
        if (paths.has(imagePath)) throw new Error(`Conflicting shared image path: ${imagePath}`);
        paths.add(imagePath);
        mkdirSync(dirname(imagePath), {recursive: true});
        const cached = options.cached?.get(sample.sampleKey);
        const bytes = cached && verifiedImage(cached);
        if (bytes) writeFileSync(imagePath, bytes, {flag: 'wx'});
        else pending.push({sample, outputPath: imagePath});
        return {split, row, imagePath};
    });
    if (!pending.length) return staged;
    requireCanonicalRenderer();
    initializeRenderWork(counters);
    const active = new Set(pending.map(({sample}) => sample.identity.viewId));
    const root = resolve(options.projectRoot, 'src/visuals/views');
    const viewCatalog = views ?? await loadViewCatalog(root, counters, selectedEntries(root, active));
    const viewsById = new Map(viewCatalog.map(view => [view.viewId, view]));
    const tasks: DatasetRenderTask[] = pending.map(({sample, outputPath}) => {
        const {viewId, mode} = sample.identity;
        const view = viewsById.get(viewId);
        if (!view) throw new Error(`Missing view implementation for shared evidence: ${viewId}`);
        return {
            sampleKey: sample.sampleKey, viewId, relativePath: view.module.relativePath, outputPath,
            payload: buildRenderPayload({problem: sample.problem, viewId, targetLabels: sample.targetLabels, mode,
                seed: sample.seed, preparedView: sample.preparedView})
        };
    });
    const browser = await chromium.launch({headless: true});
    try {
        const pool = new DatasetRenderPool(browser, {
            baseUrl: process.env.RENDER_BASE_URL ?? 'http://localhost:5173', concurrency: options.concurrency, counters
        });
        try {
            await pool.preflight(viewCatalog.filter(view => active.has(view.viewId))
                .map(view => ({viewId: view.viewId, relativePath: view.module.relativePath})));
            const {failures, renderedImages} = await pool.render(tasks);
            if (failures.length || renderedImages !== tasks.length) {
                throw new AggregateError(failures, `Shared rendering incomplete: ${renderedImages}/${tasks.length} images.`);
            }
            return staged;
        } finally {
            await pool.close();
        }
    } finally {
        await browser.close();
        console.log(`[Work counters] ${JSON.stringify(counters.snapshot())}`);
    }
}
