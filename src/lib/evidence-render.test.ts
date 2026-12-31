import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Ability, Area, Scope} from 'edugraph-ts';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {digestContent} from './content-identity.ts';
import type {DatasetRenderTask} from './dataset-render-pool.ts';
import {EvidenceRenderRequired, renderEvidenceSamples, renderMissingEvidence} from './evidence-render.ts';
import {generateModuleSamples} from './generation-orchestration.ts';
import {
    computeTaskFingerprint, DEFAULT_VAL_RATIO, type GeneratorCatalogEntry, isValTuple, loadGeneratorCatalog, loadViewCatalog, matchTargets,
    type ViewCatalogEntry
} from './generation.ts';
import {CANONICAL_RENDERER_ID, CONTAINER_GENERATION_VARIABLE, RENDERER_ENVIRONMENT_VARIABLE} from './render-environment.ts';
import {readSampleReplayRecord} from './sample-replay.ts';

const mock = vi.hoisted(() => ({
    launch: vi.fn(), browserClose: vi.fn(), poolClose: vi.fn(), preflight: vi.fn(), render: vi.fn()
}));
vi.mock('playwright', () => ({chromium: {launch: mock.launch}}));
vi.mock('./generation.ts', async importOriginal => ({
    ...await importOriginal<typeof import('./generation.ts')>(), loadGeneratorCatalog: vi.fn(), loadViewCatalog: vi.fn()
}));
vi.mock('./module-resolver.ts', () => ({
    findLeafModules: (root: string) => ['demo', 'demo-view', 'unrelated'].map(id => ({
        id, absolutePath: `${root}/${id}`
    }))
}));
vi.mock('./dataset-render-pool.ts', () => ({
    DatasetRenderPool: class {
        preflight = mock.preflight;
        render = mock.render;
        close = mock.poolClose;
    }
}));

let stagingDir: string;
beforeEach(() => {
    vi.stubEnv(CONTAINER_GENERATION_VARIABLE, '1');
    vi.stubEnv(RENDERER_ENVIRONMENT_VARIABLE, CANONICAL_RENDERER_ID);
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    mock.launch.mockResolvedValue({close: mock.browserClose});
    mock.render.mockImplementation(async (tasks: DatasetRenderTask[]) => ({failures: [], renderedImages: tasks.length}));
    const root = fileURLToPath(new URL('../../temp/iqb-phase-4c/renderer-review/', import.meta.url));
    mkdirSync(root, {recursive: true});
    stagingDir = mkdtempSync(resolve(root, 'render-test-'));
});
afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.resetAllMocks();
    rmSync(stagingDir, {recursive: true, force: true});
});

function targetId(validation: boolean, prefix = 'physical') {
    for (let i = 1; ; i++) {
        const id = `${prefix}-${i}`;
        if (isValTuple(id, 'demo', 'demo-view', DEFAULT_VAL_RATIO) === validation) return id;
    }
}

function setup(ids: string[] = [targetId(true)], values?: number[]) {
    let count = 0;
    const generate = vi.fn(() => {
        const value = values?.[count] ?? count + 1;
        count++;
        return {data: {value}};
    });
    const labels = [Area.Addition, Scope.IntegerNumbers, Scope.VisualNumbers, Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero, Scope.NumbersSmaller10, Scope.TwoOperands, Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand];
    const generator = {
        generatorId: 'demo', labels, generalLabels: labels, schema: {},
        generator: {type: 'arithmetic', schema: {}, generate},
        module: {id: 'demo', relativePath: 'demo', absolutePath: '', category: null},
        problemType: 'ArithmeticPairProblem', spec: {generatorId: 'demo', generalLabels: labels}
    } as GeneratorCatalogEntry;
    const view = {
        viewId: 'demo-view', supportedLabels: [Ability.ProcedureExecution],
        generalLabels: [Ability.ProcedureExecution], schema: {}, problemType: 'ArithmeticPairProblem',
        module: {id: 'demo-view', relativePath: 'operations/demo-view', absolutePath: '', category: 'operations'},
        spec: {viewId: 'demo-view', generalLabels: [Ability.ProcedureExecution]}
    } as ViewCatalogEntry;
    vi.mocked(loadGeneratorCatalog).mockResolvedValue([generator]);
    vi.mocked(loadViewCatalog).mockResolvedValue([view]);
    const tuples = matchTargets(ids.map(id => ({id, labels: [Area.Addition, Ability.ProcedureExecution]})),
        [generator], [view]).tuples;
    return {
        options: {tuples, retained: [], trainingOnly: false, projectRoot: stagingDir, stagingDir, concurrency: 2},
        generate, generator, view
    };
}

function preparedPair() {
    // Both modes use the question draw, but each has its own sample key and image.
    const {options, generator, view} = setup([targetId(false)], Array(60).fill(1));
    const samples = generateModuleSamples(generator, new Map([[view.viewId, view]]), options.tuples, 'train', new Map(), new Map());
    const cached = new Map(samples.map(({sampleKey, identity: {mode}}) => {
        const path = resolve(stagingDir, mode + '.png');
        writeFileSync(path, mode);
        return [sampleKey, {path, image: digestContent(mode)}];
    }));
    return {...options, samples, cached};
}

describe('rendering prepared evidence', () => {
    it('stages verified bytes in input order on the host without loading views or starting Chromium', async () => {
        const options = preparedPair();
        vi.stubEnv(CONTAINER_GENERATION_VARIABLE, undefined);
        vi.stubEnv(RENDERER_ENVIRONMENT_VARIABLE, 'native');
        const staged = await renderEvidenceSamples(options);
        expect(staged.map(s => s.row.sample_key)).toEqual(options.samples.map(s => s.sampleKey));
        expect(staged[1].row.generation_replay?.sampleKey).toBe(staged[0].row.sample_key);
        for (const {imagePath, row} of staged) {
            expect(imagePath).toBe(resolve(stagingDir, 'train', row.file_name));
            expect(readFileSync(imagePath, 'utf8')).toBe(row.mode);
        }
        expect(loadViewCatalog).not.toHaveBeenCalled();
        expect(mock.launch).not.toHaveBeenCalled();
    });

    it.each(['missing entry', 'missing file', 'wrong length', 'wrong digest', 'directory'])(
        'renders only the uncached solution on a %s', async reason => {
            const options = preparedPair();
            const solution = options.samples[1];
            const entry = options.cached.get(solution.sampleKey)!;
            if (reason === 'missing entry') options.cached.delete(solution.sampleKey);
            if (reason === 'missing file') rmSync(entry.path);
            if (reason === 'wrong length') entry.image.bytes++;
            if (reason === 'wrong digest') writeFileSync(entry.path, 'question');
            if (reason === 'directory') entry.path = stagingDir;
            const staged = await renderEvidenceSamples(options);
            expect(vi.mocked(loadViewCatalog).mock.calls[0][2]?.size).toBe(1);
            expect(readFileSync(staged[0].imagePath, 'utf8')).toBe('question');
            expect(mock.render.mock.calls[0][0]).toMatchObject([{
                sampleKey: solution.sampleKey, outputPath: staged[1].imagePath,
                payload: {isSolutionView: true, seed: solution.seed, preparedView: solution.preparedView}
            }]);
        }
    );

    it('requests a canonical retry for corrupt bytes on the host and fails before launch on a missing view', async () => {
        const options = preparedPair();
        writeFileSync(options.cached.get(options.samples[0].sampleKey)!.path, 'solution');
        vi.stubEnv(CONTAINER_GENERATION_VARIABLE, undefined);
        await expect(renderEvidenceSamples(options)).rejects.toBeInstanceOf(EvidenceRenderRequired);
        vi.stubEnv(CONTAINER_GENERATION_VARIABLE, '1');
        await expect(renderEvidenceSamples({...options, cached: undefined}, [])).rejects.toThrow('Missing view');
        expect(loadViewCatalog).not.toHaveBeenCalled();
        expect(mock.launch).not.toHaveBeenCalled();
    });
});

describe('incremental physical rendering', () => {
    it('stages canonical pairs for both splits with stable paths and no repeat work', async () => {
        const {options, generate} = setup();
        const staged = await renderMissingEvidence(options);
        expect(staged.map(s => [s.split, s.row.mode])).toEqual([
            ['train', 'question'], ['train', 'solution'], ['val', 'question'], ['val', 'solution']
        ]);
        expect(mock.preflight).toHaveBeenCalledWith([{viewId: 'demo-view', relativePath: 'operations/demo-view'}]);
        expect([...vi.mocked(loadGeneratorCatalog).mock.calls[0][2]!.keys()]).toEqual(['demo']);
        const tasks: DatasetRenderTask[] = mock.render.mock.calls[0][0];
        for (const [i, {row, split, imagePath}] of staged.entries()) {
            expect(row.spec).toBe('shared');
            expect(row.file_name).toMatch(/^demo\/[^/]+\.png$/);
            expect(imagePath).toBe(resolve(stagingDir, split === 'train' ? 'train' : 'validation', row.file_name));
            expect(row.labels).toContain('ProcedureExecution');
            expect(readSampleReplayRecord(row.sample_key, row).replay).toEqual(row.generation_replay);
            expect(tasks[i]).toMatchObject({outputPath: imagePath, sampleKey: row.sample_key,
                payload: {seed: row.seed, isSolutionView: row.mode === 'solution'}});
        }
        vi.stubEnv(CONTAINER_GENERATION_VARIABLE, undefined);
        expect(await renderMissingEvidence({...options, retained: staged})).toEqual([]);
        expect(await renderMissingEvidence({...options, tuples: []})).toEqual([]);
        expect(mock.launch).toHaveBeenCalledOnce();
        expect(mock.poolClose).toHaveBeenCalledOnce();
        expect(mock.browserClose).toHaveBeenCalledOnce();
        expect(generate).toHaveBeenCalledTimes(4);
    });

    it('resumes training-only via validation draws and reserves both saved train modes', async () => {
        const first = setup().options;
        const train = await renderMissingEvidence({...first, trainingOnly: true});
        expect(train).toHaveLength(2);
        const second = setup();
        const validation = await renderMissingEvidence({...second.options, retained: train});
        expect(validation.map(s => [s.split, s.row.attempt])).toEqual([['val', 3], ['val', 1]]);
        expect(second.generate).toHaveBeenCalledTimes(4);
        // Replay the same validation candidate stream after the two train draws.
        const full = await renderMissingEvidence(setup(undefined, [1, 2, 1, 2, 3, 4]).options);
        expect([...train, ...validation]).toEqual(full);
    });

    it('resumes an exhausted training link without attempting a new train pair', async () => {
        const linked = targetId(true, 'z');
        const first = setup([targetId(false, 'a'), linked], Array(150).fill(1));
        const retained = await renderMissingEvidence({...first.options, trainingOnly: true});
        expect(retained).toHaveLength(2);
        expect(retained[0].row.target_associations).toMatchObject([{target_id: linked}]);
        const {options, generate} = setup([linked], [2, 3]);
        const validationOnlyPlans = new Set([options.tuples[0].plan.hash]);
        const validation = await renderMissingEvidence({...options, retained, validationOnlyPlans});
        expect(validation.map(s => [s.split, s.row.target_id])).toEqual([['val', linked], ['val', linked]]);
        expect(generate).toHaveBeenCalledTimes(2);
    });

    it('reserves same-split tasks and leaves completed historical pairs unchanged', async () => {
        const first = await renderMissingEvidence(setup([targetId(false)]).options);
        const before = structuredClone(first);
        const second = await renderMissingEvidence({...setup().options, retained: first});
        expect(second[0].row.attempt).toBe(3);
        expect(first).toEqual(before);
        const existing = await renderMissingEvidence(setup().options);
        const val = existing.filter(sample => sample.split === 'val');
        const next = setup([targetId(true, 'other')]);
        const retry = await renderMissingEvidence({...next.options, retained: val});
        expect(retry[2].row.attempt).toBe(3);
    });

    it('does not let retained validation content influence a new training draw', async () => {
        const retained = await renderMissingEvidence(setup().options);
        const second = setup([targetId(false)], [4, 5]);
        await expect(renderMissingEvidence({...second.options, retained})).rejects.toThrow('retained validation');
        expect(second.generate).toHaveBeenCalledTimes(2);
        expect(mock.launch).toHaveBeenCalledOnce();
    });

    it.each([['question', 3], ['solution', 4]] as const)(
        'blocks an independent training solution that reuses the payload of a pinned validation %s', async (mode, value) => {
            const retained = await renderMissingEvidence(setup(undefined, [1, 2, 3, 4]).options);
            const pinned = retained.find(s => s.split === 'val' && s.row.mode === mode)!;
            pinned.row.task_fingerprint = computeTaskFingerprint({value}, {prompt: 'different'});
            const before = structuredClone(retained);
            const {options, generate} = setup([targetId(false)], [5, value]);
            await expect(renderMissingEvidence({...options, retained})).rejects.toThrow(/retained validation.*#train#solution#/);
            expect(generate).toHaveBeenCalledTimes(2);
            expect(retained).toEqual(before);
            expect(mock.launch).toHaveBeenCalledOnce();
        }
    );

    it('retries only the independent validation solution on a retained training solution collision', async () => {
        const train = await renderMissingEvidence({...setup().options, trainingOnly: true});
        const before = structuredClone(train);
        const {options} = setup(undefined, [3, 2, 4]);
        const validation = await renderMissingEvidence({...options, retained: train});
        expect(validation.map(s => [s.split, s.row.mode, s.row.attempt])).toEqual([
            ['val', 'question', 1], ['val', 'solution', 2]
        ]);
        expect(validation[1].row.content_fingerprint).not.toBe(train[1].row.content_fingerprint);
        expect(train).toEqual(before);
    });

    it('fails closed on exhausted training draws and permits exhausted validation without preflight', async () => {
        const train = await renderMissingEvidence({...setup().options, trainingOnly: true});
        const held = await renderMissingEvidence({...setup(undefined, Array(50).fill(1)).options, retained: train});
        expect(held).toEqual([]);
        const failed = setup([targetId(false)], Array(50).fill(2));
        await expect(renderMissingEvidence({...failed.options, retained: train})).rejects.toThrow('No admissible training');
        expect(mock.launch).toHaveBeenCalledOnce();
    });

    it('never adds a link to training rows when validation exhausts the same task', async () => {
        const values = Array(110).fill(1);
        const train = await renderMissingEvidence({...setup(undefined, values).options, trainingOnly: true});
        const full = await renderMissingEvidence(setup(undefined, values).options);
        expect(full).toEqual(train);
    });

    it('keeps within-batch links and question fallback, independent of input order', async () => {
        const options = setup(['z', 'a'], Array(150).fill(1)).options;
        const result = await renderMissingEvidence({...options, trainingOnly: true});
        expect(result).toHaveLength(2);
        expect(result[0].row.target_id).toBe('a');
        expect(result[0].row.target_associations).toMatchObject([{target_id: 'z'}]);
        expect(result[1].row.generation_replay?.sampleKey).toBe(result[0].row.sample_key);
    });

    it('links an exhausted task only to the earlier solution that actually shows it', async () => {
        const {options, generator, view} = setup(['a'], [1, ...Array(51).fill(2)]);
        const target = {id: 'z', labels: [Area.Addition, Ability.ProcedureExecution, Scope.IntegerNumbers]};
        const [linked] = matchTargets([target], [generator], [view]).tuples;
        const result = await renderMissingEvidence({...options, trainingOnly: true, tuples: [linked, ...options.tuples]});
        expect(result.map(s => [s.row.target_id, s.row.mode])).toEqual([['a', 'question'], ['a', 'solution']]);
        expect(result[0].row.task_fingerprint).not.toBe(result[1].row.task_fingerprint);
        expect(result[0].row.target_associations).toEqual([]);
        expect(result[1].row.target_associations).toMatchObject([{
            target_id: 'z', generation_plan_hash: linked.plan.hash, selection: {planHash: linked.plan.hash}
        }]);
        expect(result[1].row.labels).toContain('IntegerNumbers');
    });

    it('rejects duplicate physical work, colliding filenames, broken pairs and missing generators', async () => {
        await expect(renderMissingEvidence(setup(['a', 'a']).options)).rejects.toThrow('Duplicate physical');
        await expect(renderMissingEvidence(setup(['x@y', 'x-y']).options)).rejects.toThrow('Conflicting shared');
        const options = setup().options;
        const retained = await renderMissingEvidence(options);
        await expect(renderMissingEvidence({...options, retained: retained.slice(1)})).rejects.toThrow('Incomplete retained');
        vi.mocked(loadGeneratorCatalog).mockResolvedValue([]);
        await expect(renderMissingEvidence(options)).rejects.toThrow('Missing generator');
    });

    it('requires a canonical container before loading implementations', async () => {
        const {options} = setup();
        vi.stubEnv(RENDERER_ENVIRONMENT_VARIABLE, 'native');
        await expect(renderMissingEvidence(options)).rejects.toThrow('canonical generation container');
        vi.stubEnv(CONTAINER_GENERATION_VARIABLE, undefined);
        await expect(renderMissingEvidence(options)).rejects.toThrow('canonical generation container');
        expect(loadGeneratorCatalog).not.toHaveBeenCalled();
    });

    it('closes resources on preflight and rendering failures', async () => {
        vi.stubEnv('RENDER_BASE_URL', 'http://127.0.0.1:4173');
        mock.preflight.mockRejectedValueOnce(new Error('preflight failed'));
        await expect(renderMissingEvidence(setup().options)).rejects.toThrow('preflight failed');
        mock.render.mockResolvedValueOnce({renderedImages: 1, failures: [new Error('renderer failed')]});
        await expect(renderMissingEvidence(setup().options)).rejects.toThrow('Shared rendering incomplete');
        mock.render.mockResolvedValueOnce({renderedImages: 1, failures: []});
        await expect(renderMissingEvidence(setup().options)).rejects.toThrow('Shared rendering incomplete');
        expect(mock.poolClose).toHaveBeenCalledTimes(3);
        expect(mock.browserClose).toHaveBeenCalledTimes(3);
    });
});
