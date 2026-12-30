import {mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Ability, Area} from 'edugraph-ts/generated';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {GENERATION_CLI_OPTIONS, parseCliArgs} from './cli.ts';
import {planCompatibility, sampleGenerationPlan} from './compatibility.ts';
import {digestIdentity} from './content-identity.ts';
import {loadEvidenceCatalog} from './evidence-catalog.ts';
import {generateSharedEvidence, generationSource, planSharedGeneration, routeEvidenceGeneration} from './evidence-generation.ts';
import {regenerateLockedEvidence} from './evidence-rebuild.ts';
import {type EvidenceJob, evidenceKey, planEvidenceJobs} from './evidence-graph.ts';
import type {EvidenceManifest} from './evidence-manifest.ts';
import {currentEvidence, evidenceRoot} from './evidence-pool.ts';
import {evidenceQaKeys} from './evidence-qa.ts';
import {renderMissingEvidence} from './evidence-render.ts';
import {publishEvidenceStore} from './evidence-store.ts';
import {computeSampleFilename, computeSampleKey, computeSampleSeed, type MatchTuple, type SampleMode, type SampleSplit} from './generation.ts';
import {CANONICAL_RENDERER_ID} from './render-environment.ts';

vi.mock('./spec-catalog.ts', () => ({
    listSpecModules: () => ['first', 'preview'], listUnionSpecs: async () => ['first']
}));
vi.mock('./evidence-catalog.ts', () => ({loadEvidenceCatalog: vi.fn()}));
vi.mock('./evidence-graph.ts', async importOriginal => ({
    ...await importOriginal<typeof import('./evidence-graph.ts')>(), planEvidenceJobs: vi.fn()
}));
vi.mock('./evidence-qa.ts', () => ({evidenceQaKeys: vi.fn()}));
vi.mock('./evidence-render.ts', () => ({renderMissingEvidence: vi.fn()}));
vi.mock('./evidence-rebuild.ts', () => ({regenerateLockedEvidence: vi.fn()}));

const args = (...flags: string[]) => parseCliArgs(flags, GENERATION_CLI_OPTIONS);
const render = vi.mocked(renderMissingEvidence);
const rootDir = fileURLToPath(new URL('../../temp/evidence-generation/', import.meta.url));
let root: string;
let jobs: EvidenceJob[];

function job(id: string, viewId = 'solve', consumers = ['first']): EvidenceJob {
    const labels = [Ability.ProcedureExecution, Area.Addition];
    const generatorId = 'add';
    const result = planCompatibility({
        identity: {targetId: id, generatorId, viewId}, targetLabels: labels,
        generatorLabels: [Area.Addition], viewLabels: [Ability.ProcedureExecution], fields: []
    });
    if (!result.supported) throw new Error(result.reason);
    const path = {
        generator: generatorId, view: viewId, labels,
        consumers: consumers.map(spec => ({
            spec, plan: result.plan, targetIds: [id], isolated: spec === 'preview'
        }))
    };
    return {
        pin: {key: evidenceKey(path), spec: 'first', targetId: id, isolated: false, renderHash: id, validationAttempted: false},
        path, tuple: {generatorId, viewId, target: {id, labels}, plan: result.plan}
    };
}

function stagePair(stagingDir: string, {plan, generatorId, viewId, target}: MatchTuple, split: SampleSplit) {
    return (['question', 'solution'] as SampleMode[]).map(mode => {
        const identity = {targetId: target.id, generatorId, viewId, split, mode, instanceIdx: 0};
        const key = computeSampleKey(identity);
        const file = computeSampleFilename(identity);
        const imagePath = resolve(stagingDir, split + '-' + file);
        writeFileSync(imagePath, key);
        const selection = sampleGenerationPlan(plan, () => 0);
        return {
            imagePath, split, row: {
                spec: 'shared', target_id: target.id, generator: generatorId, view: viewId, mode, instance: 0,
                file_name: generatorId + '/' + file, sample_key: key, content_fingerprint: key, task_fingerprint: key,
                labels: ['Addition', 'ProcedureExecution'], generation_plan: plan, generation_plan_hash: plan.hash,
                generation_replay: {version: 1 as const, sampleKey: key, attempt: 1, seed: computeSampleSeed(key, 1), selection},
                target_associations: mode === 'question' ? [{
                    spec: 'shared', target_id: target.id, generation_plan: plan, generation_plan_hash: plan.hash, selection
                }] : undefined
            }
        };
    });
}

function bootstrap() {
    const manifest: EvidenceManifest = {
        schema: 1, renderer: CANONICAL_RENDERER_ID, specs: ['first', 'retired'], samples: [],
        sources: {}, historical: [], paths: []
    };
    return publishEvidenceStore(evidenceRoot(root), null, manifest);
}

beforeEach(() => {
    mkdirSync(rootDir, {recursive: true});
    root = mkdtempSync(resolve(rootDir, 'generation-'));
    for (const folder of ['generators/math/add', 'generators/math/subtract', 'visuals/views/math/solve', 'visuals/views/math/reflect']) {
        const directory = resolve(root, 'src', folder);
        mkdirSync(directory, {recursive: true});
        writeFileSync(resolve(directory, 'spec.ts'), '');
    }
    vi.spyOn(console, 'log').mockImplementation(() => {});
    jobs = [job('existing')];
    vi.mocked(loadEvidenceCatalog).mockImplementation(async names => names!.map(spec => ({
        spec, isolated: spec === 'preview', unionOrder: 100, targets: [], tuples: []
    })));
    vi.mocked(planEvidenceJobs).mockImplementation(async (_, __, previous) => jobs.map(next => {
        const prior = previous.find(pin => pin.key === next.pin.key);
        return {...next, pin: {...next.pin, validationAttempted: prior?.validationAttempted ?? false}};
    }));
    vi.mocked(evidenceQaKeys).mockImplementation(async (_, rows) => rows.map(s => digestIdentity(s.image)));
    render.mockImplementation(async ({tuples, stagingDir, retained, trainingOnly}) => tuples.flatMap(tuple => {
        const train = retained.some(s => s.row.target_id === tuple.target.id && s.split === 'train');
        return [
            ...train ? [] : stagePair(stagingDir, tuple, 'train'),
            ...trainingOnly ? [] : stagePair(stagingDir, tuple, 'val')
        ];
    }));
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.resetAllMocks();
    rmSync(root, {recursive: true, force: true});
});

describe('shared generation', () => {
    it('sends locked reconstruction only to the canonical renderer with the verified host pin', async () => {
        await expect(routeEvidenceGeneration(root, args(), 'first')).rejects.toThrow('--from-lock');
        const release = resolve(root, 'data/release');
        mkdirSync(release, {recursive: true});
        writeFileSync(resolve(release, 'draw-lock.json'), '{}');
        const id = 'a'.repeat(64);
        writeFileSync(resolve(release, 'shared-evidence.sha256'), id);
        const cold = args('--from-lock');
        const pin = 'from-lock:' + id;
        expect(await routeEvidenceGeneration(root, cold, 'first')).toEqual({kind: 'render', pin});
        expect(regenerateLockedEvidence).not.toHaveBeenCalled();
        await expect(routeEvidenceGeneration(root, cold, 'first', 'stale')).rejects.toThrow('changed since host');
        expect(await routeEvidenceGeneration(root, cold, 'first', pin)).toEqual({kind: 'complete'});
        expect(regenerateLockedEvidence).toHaveBeenCalledExactlyOnceWith(root, cold, 'first', id);
    });

    it('routes every invocation through one plan and preserves another consumer’s training draws on resume', async () => {
        const {id} = bootstrap();
        const train = args('--training-only', '--generator=add');
        jobs = [job('existing-2', 'solve', ['first', 'preview'])];
        expect(await routeEvidenceGeneration(root, train, 'preview')).toEqual({kind: 'render', pin: id});
        expect(await routeEvidenceGeneration(root, train, 'preview', id)).toEqual({kind: 'complete'});
        const before = currentEvidence(root);
        const full = args('--view=solve', '--affected');
        expect(await routeEvidenceGeneration(root, full, 'first')).toEqual({kind: 'render', pin: before.id});
        await routeEvidenceGeneration(root, full, 'first', before.id);
        expect(render.mock.calls[1][0].retained).toEqual(before.manifest.samples);
        expect(render.mock.calls[1][0].validationOnlyPlans).toEqual(new Set([jobs[0].tuple.plan.hash]));
        const after = currentEvidence(root);
        for (const flags of [args(), args('--affected'), args('--rebuild-graph'), train]) {
            expect(await routeEvidenceGeneration(root, flags, 'preview')).toEqual({kind: 'complete'});
        }
        expect(currentEvidence(root)).toEqual(after);
        expect(render).toHaveBeenCalledTimes(2);
    });

    it('keeps initial construction opt-in and binds the host and renderer to the same mode and pin', () => {
        const release = resolve(root, 'data/release');
        expect(() => generationSource(root, args())).toThrow('--action=restore');
        mkdirSync(release, {recursive: true});
        const lock = resolve(release, 'draw-lock.json');
        const pin = resolve(release, 'shared-evidence.sha256');
        writeFileSync(lock, '{}');
        expect(() => generationSource(root, args('--rebuild-graph'))).toThrow('--action=restore');
        const cold = args('--from-lock');
        expect(() => generationSource(root, cold)).toThrow('ENOENT');
        writeFileSync(pin, 'invalid');
        expect(() => generationSource(root, cold)).toThrow('valid pin');
        const id = 'a'.repeat(64);
        writeFileSync(pin, id);
        const host = generationSource(root, cold);
        expect(host).toEqual({kind: 'reconstruct', pin: 'from-lock:' + id, releasePin: id});
        expect(generationSource(root, cold, host.pin)).toEqual(host);
        writeFileSync(pin, 'b'.repeat(64));
        expect(() => generationSource(root, cold, host.pin)).toThrow('changed since host');
        rmSync(lock);
        expect(() => generationSource(root, args())).toThrow('--from-lock');
        expect(() => generationSource(root, cold)).toThrow('draw lock');
        const previous = bootstrap();
        expect(() => generationSource(root, cold, host.pin)).toThrow('without an active snapshot');
        expect(() => generationSource(root, args(), 'stale')).toThrow('changed since host');
        expect(generationSource(root, args(), previous.id).kind).toBe('shared');
    });

    it.each(['--generator=add', '--view=solve', '--affected', '--training-only'])(
        'rejects incomplete --from-lock %s before starting the renderer', flag => {
            expect(() => generationSource(root, args('--from-lock', flag))).toThrow('full generation');
        });

    it('requires a new plan if a writer supersedes even a no-op selection', async () => {
        bootstrap();
        await generateSharedEvidence(root, args(), 'first', true);
        const host = generationSource(root, args());
        if (host.kind !== 'shared') throw new Error('Expected adopted store');
        const updated = publishEvidenceStore(evidenceRoot(root), host.pin, {...host.snapshot.manifest, sources: {first: 'new'}});
        expect(() => generationSource(root, args(), host.pin)).toThrow('changed since host');
        await expect(generateSharedEvidence(root, args(), 'first', false, host.snapshot)).rejects.toThrow('Replan');
        expect(currentEvidence(root)).toEqual(updated);
        expect(render).toHaveBeenCalledOnce();
    });

    it('schedules missing work on the host and stages only those tuples inside the canonical renderer', async () => {
        const previous = bootstrap();
        const flags = args('--concurrency=2', '--generator=math', '--view=math/solve');
        expect(await generateSharedEvidence(root, flags, 'first', false)).toBe(false);
        expect(currentEvidence(root).id).toBe(previous.id);
        expect(render).not.toHaveBeenCalled();
        vi.mocked(evidenceQaKeys).mockImplementationOnce(async (_, rows) => {
            expect(readdirSync(evidenceRoot(root)).some(path => path.startsWith('render-'))).toBe(true);
            return rows.map(s => digestIdentity(s.image));
        });
        expect(await generateSharedEvidence(root, flags, 'first', true)).toBe(true);
        expect(readdirSync(evidenceRoot(root)).some(path => path.startsWith('render-'))).toBe(false);
        expect(render).toHaveBeenCalledWith(expect.objectContaining({tuples: [jobs[0].tuple], concurrency: 2, retained: []}));
        const current = currentEvidence(root);
        expect(current.manifest.specs).toEqual(['first']);
        expect(current.manifest.samples).toHaveLength(4);
        expect(current.manifest.samples[0].row).toMatchObject({spec: 'first', target_associations: [{spec: 'first'}]});
        expect(await generateSharedEvidence(root, args('--affected'), 'first', false)).toBe(true);
        expect(currentEvidence(root)).toEqual(current);
        expect(render).toHaveBeenCalledOnce();
    });

    it('binds distinct authored IDs to their own compatible plans without drawing or replacing reviews', async () => {
        bootstrap();
        await generateSharedEvidence(root, args(), 'first', true);
        const before = currentEvidence(root).manifest;
        const later = job('another-definition', 'solve', ['preview']);
        jobs[0].path.consumers.push(later.path.consumers[0]);

        expect((await planSharedGeneration(root, args(), 'preview')).work).toEqual([]);
        expect(await generateSharedEvidence(root, args(), 'preview', false)).toBe(true);
        const after = currentEvidence(root).manifest;
        expect(after.paths).toHaveLength(1);
        const [path] = after.paths;
        expect(path.consumers).toMatchObject([
            {spec: 'first', ids: ['existing'], plan: jobs[0].tuple.plan.hash},
            {spec: 'preview', ids: ['another-definition'], plan: later.tuple.plan.hash}
        ]);
        expect(path.consumers[0].plan).not.toBe(path.consumers[1].plan);
        expect(path.bindings.map(ref => ref.index)).toEqual(before.paths[0].bindings.map(ref => ref.index));
        expect(path.bindings.every(ref => ref.selections.length === 2)).toBe(true);
        expect(after.samples).toEqual(before.samples);
        expect(after.historical).toEqual(before.historical);
        expect(render).toHaveBeenCalledOnce();
    });

    it('adds an alias and refreshes changed QA context without drawing', async () => {
        bootstrap();
        await generateSharedEvidence(root, args(), 'first', true);
        const before = currentEvidence(root);
        jobs = [job('existing', 'solve', ['first', 'preview'])];
        expect(await generateSharedEvidence(root, args(), 'preview', false)).toBe(true);
        const after = currentEvidence(root);
        expect(after.id).not.toBe(before.id);
        expect(after.manifest.paths[0].consumers.map(c => c.spec)).toEqual(['first', 'preview']);
        expect(after.manifest.samples).toEqual(before.manifest.samples);
        const cache = resolve(root, 'cache/vqa-validation/dataset-first');
        mkdirSync(cache, {recursive: true});
        const record = (pass: boolean) => JSON.stringify({validation_cache_key: before.manifest.samples[0].qaKey, evaluation: {pass}}) + '\n';
        writeFileSync(resolve(cache, 'add.jsonl'), record(false));
        vi.mocked(evidenceQaKeys).mockImplementation(async (_, rows) => rows.map(s => digestIdentity(['review', s.image])));
        await expect(generateSharedEvidence(root, args(), 'first', false)).rejects.toThrow('Cannot archive');
        expect(currentEvidence(root)).toEqual(after);
        writeFileSync(resolve(cache, 'add.jsonl'), record(true));
        await generateSharedEvidence(root, args('--rebuild-graph'), 'first', false);
        const refreshed = currentEvidence(root);
        expect(refreshed.manifest.samples.map(s => s.image)).toEqual(before.manifest.samples.map(s => s.image));
        expect(refreshed.manifest.samples[0].qaKey).not.toBe(before.manifest.samples[0].qaKey);
        expect(refreshed.manifest.historical).toMatchObject([{validationCacheKey: before.manifest.samples[0].qaKey}]);
        expect(render).toHaveBeenCalledOnce();
        expect(await generateSharedEvidence(root, args(), 'preview', false)).toBe(true);
        expect(currentEvidence(root)).toEqual(refreshed);
    });

    it('retains the first path when inserting a view and replaces only the stale path on a render change', async () => {
        bootstrap();
        await generateSharedEvidence(root, args(), 'first', true);
        const before = currentEvidence(root);
        jobs.push(job('new', 'reflect'));
        await generateSharedEvidence(root, args('--view=reflect'), 'first', true);
        expect(render.mock.calls[1][0]).toMatchObject({tuples: [jobs[1].tuple], retained: before.manifest.samples});
        jobs[0].pin.renderHash = 'new-implementation';
        await generateSharedEvidence(root, args('--affected'), 'first', true);
        const last = render.mock.calls[2][0];
        expect(last.tuples).toEqual([jobs[0].tuple]);
        expect(last.retained).toHaveLength(4);
        expect(last.retained.every(sample => sample.row.view === 'reflect')).toBe(true);
        expect(currentEvidence(root).manifest.samples).toHaveLength(8);
    });

    it('resumes a training-only baseline and records validation completion', async () => {
        bootstrap();
        jobs = [job('existing-2')];
        await generateSharedEvidence(root, args('--training-only'), 'first', true);
        const train = currentEvidence(root).manifest;
        expect(train.samples).toHaveLength(2);
        expect(train.paths[0].validationAttempted).toBe(false);
        expect(await generateSharedEvidence(root, args('--training-only'), 'first', false)).toBe(true);
        expect(await generateSharedEvidence(root, args(), 'first', false)).toBe(false);
        await generateSharedEvidence(root, args(), 'first', true);
        const full = currentEvidence(root).manifest;
        expect(full.paths[0].validationAttempted).toBe(true);
        expect(full.samples.slice(0, 2)).toEqual(train.samples);
        expect(full.samples).toHaveLength(4);
        expect(render.mock.calls[1][0].validationOnlyPlans).toEqual(new Set([jobs[0].tuple.plan.hash]));
        expect(render).toHaveBeenCalledTimes(2);
    });

    it('finishes training-only paths with no validation allocation on the host', async () => {
        bootstrap();
        await generateSharedEvidence(root, args('--training-only'), 'first', true);
        const train = currentEvidence(root).manifest;
        expect(train.paths[0].validationAttempted).toBe(false);
        expect(await generateSharedEvidence(root, args(), 'first', false)).toBe(true);
        const full = currentEvidence(root);
        expect(full.manifest.samples).toEqual(train.samples);
        expect(full.manifest.paths[0].validationAttempted).toBe(true);
        expect(await generateSharedEvidence(root, args(), 'first', false)).toBe(true);
        expect(currentEvidence(root).id).toBe(full.id);
        expect(render).toHaveBeenCalledOnce();
    });

    it('rejects unknown modules, incomplete scopes and invalid options before rendering', async () => {
        await expect(planSharedGeneration(root, args(), 'first')).rejects.toThrow('Missing shared evidence pointer');
        bootstrap();
        const plan = (...flags: string[]) => planSharedGeneration(root, args(...flags), 'first');
        await expect(plan('--concurrency=0')).rejects.toThrow('positive integer');
        await expect(plan('--generator=unknown')).rejects.toThrow('Unknown generator');
        await expect(plan('--view=reflect')).rejects.toThrow('outside --view');
        await expect(planSharedGeneration(root, args('--generator=add'), 'preview')).rejects.toThrow('Out-of-scope');
        expect(render).not.toHaveBeenCalled();
    });

    it('leaves the previous pin and no staging directory after a failed render or incomplete result', async () => {
        const before = bootstrap();
        render.mockRejectedValueOnce(new Error('renderer unavailable'));
        await expect(generateSharedEvidence(root, args(), 'first', true)).rejects.toThrow('renderer unavailable');
        render.mockResolvedValueOnce([]);
        await expect(generateSharedEvidence(root, args(), 'first', true)).rejects.toThrow('Missing training evidence');
        expect(currentEvidence(root)).toEqual(before);
        expect(readdirSync(evidenceRoot(root)).some(path => path.startsWith('render-'))).toBe(false);
    });
});
