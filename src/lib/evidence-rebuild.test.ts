import {existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Ability, Area, Scope} from 'edugraph-ts';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {GENERATION_CLI_OPTIONS, parseCliArgs} from './cli.ts';
import {digestContent, digestIdentity} from './content-identity.ts';
import {loadEvidenceCatalog} from './evidence-catalog.ts';
import {createDrawLock, drawLockPath, serializeDrawLock} from './evidence-draw-lock.ts';
import {replayEvidenceDraws} from './evidence-draws.ts';
import {type EvidenceJob, evidenceKey, planEvidenceJobs} from './evidence-graph.ts';
import {bindEvidence, type EvidenceManifest} from './evidence-manifest.ts';
import {currentEvidence, evidenceRoot} from './evidence-pool.ts';
import {evidenceQaKeys} from './evidence-qa.ts';
import {planLockedEvidence, regenerateLockedEvidence} from './evidence-rebuild.ts';
import * as renderer from './evidence-render.ts';
import {evidenceImagePath, readEvidenceId} from './evidence-store.ts';
import {type GeneratorCatalogEntry, loadGeneratorCatalog, loadViewCatalog, matchTargets, type ViewCatalogEntry} from './generation.ts';
import {renderMetadata} from './generation-orchestration.ts';
import {CANONICAL_RENDERER_ID, CONTAINER_GENERATION_VARIABLE} from './render-environment.ts';
import {listUnionSpecs} from './spec-catalog.ts';

vi.mock('./generation.ts', async original => ({
    ...await original<typeof import('./generation.ts')>(), loadGeneratorCatalog: vi.fn(), loadViewCatalog: vi.fn()
}));
vi.mock('./spec-catalog.ts', () => ({listUnionSpecs: vi.fn()}));
vi.mock('./evidence-catalog.ts', () => ({loadEvidenceCatalog: vi.fn()}));
vi.mock('./evidence-graph.ts', async original => ({
    ...await original<typeof import('./evidence-graph.ts')>(), planEvidenceJobs: vi.fn()
}));
vi.mock('./evidence-qa.ts', () => ({evidenceQaKeys: vi.fn()}));

const scratch = fileURLToPath(new URL('../../temp/iqb-phase-4c/rebuild-test/', import.meta.url));
const args = (...flags: string[]) => parseCliArgs(flags, GENERATION_CLI_OPTIONS);
let root: string;

beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    root = mkdtempSync(resolve(scratch, 'project-'));
    vi.stubEnv(CONTAINER_GENERATION_VARIABLE, undefined);
    vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.resetAllMocks();
    rmSync(root, {recursive: true, force: true});
});

// One physical pair, with a second curriculum owning an association on the question.
async function fixture() {
    const labels = [Area.Addition, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero,
        Scope.TwoOperands, Scope.SingleDigitLargestOperand];
    const generator = {
        generatorId: 'demo', labels, generalLabels: labels, schema: {}, problemType: 'ArithmeticPairProblem',
        generator: {type: 'arithmetic', schema: {}, generate: () => ({data: {value: 3}})},
        module: {id: 'demo', relativePath: 'demo', absolutePath: '', category: null},
        spec: {generatorId: 'demo', generalLabels: labels}
    } as GeneratorCatalogEntry;
    const view = {
        viewId: 'solve', supportedLabels: [Ability.ProcedureExecution], schema: {}, problemType: 'ArithmeticPairProblem',
        generalLabels: [Ability.ProcedureExecution], spec: {viewId: 'solve', generalLabels: [Ability.ProcedureExecution]},
        module: {id: 'solve', relativePath: 'solve', absolutePath: '', category: null}
    } as ViewCatalogEntry;
    vi.mocked(loadGeneratorCatalog).mockResolvedValue([generator]);
    vi.mocked(loadViewCatalog).mockResolvedValue([view]);
    const specs = ['ccss', 'kmk'];
    const targets = [
        {id: 'owner', labels: [Area.Addition, Ability.ProcedureExecution]},
        {id: 'linked', labels: [Area.Addition, Ability.ProcedureExecution, Scope.IntegerNumbers]}
    ];
    const {tuples} = matchTargets(targets, [generator], [view]);
    const jobs: EvidenceJob[] = tuples.map((tuple, i) => {
        const {target: {id, labels}, generatorId, viewId, plan} = tuple;
        const spec = specs[i];
        const path = {labels, generator: generatorId, view: viewId, samples: [], links: [], rejected: [], issues: [],
            status: 'missing' as const, consumers: [{spec, targetIds: [id], plan, isolated: false}]};
        return {tuple, path, pin: {key: evidenceKey(path), spec, targetId: id, isolated: false, renderHash: id, validationAttempted: true}};
    });
    vi.mocked(listUnionSpecs).mockResolvedValue(specs);
    vi.mocked(loadEvidenceCatalog).mockResolvedValue(specs.map((spec, i) => ({
        spec, isolated: false, unionOrder: i, targets: [targets[i]], tuples: [tuples[i]]
    })));
    vi.mocked(planEvidenceJobs).mockResolvedValue(jobs);
    vi.mocked(evidenceQaKeys).mockImplementation(async (_, inputs) => inputs.map(s => digestIdentity(s.image)));
    const draws = await replayEvidenceDraws(jobs, [
        {job: 0, split: 'train', mode: 'question', attempt: 2, fromQuestion: false, associations: [1]},
        {job: 0, split: 'train', mode: 'solution', attempt: 2, fromQuestion: true, associations: []}
    ], root);
    const samples = draws.map(draw => {
        const row = renderMetadata(draw, 'ccss');
        row.file_name = 'demo/' + draw.fileName;
        if (row.mode === 'question') row.target_associations![0].spec = 'kmk';
        const image = digestContent(draw.sampleKey);
        return {row, split: draw.identity.split, image, qaKey: digestIdentity(image)};
    });
    const manifest: EvidenceManifest = {schema: 1, renderer: CANONICAL_RENDERER_ID, specs, sources: {ccss: 'old'},
        paths: bindEvidence(jobs, samples), samples,
        historical: [{spec: 'kmk', moduleName: 'demo', sampleKey: 'old', validationCacheKey: 'old-key'}]};
    return {jobs, manifest};
}

function install(project: string, manifest: EvidenceManifest) {
    mkdirSync(resolve(project, 'data/release'), {recursive: true});
    writeFileSync(drawLockPath(project), serializeDrawLock(createDrawLock(manifest)));
    writeFileSync(resolve(project, 'data/release/shared-evidence.sha256'), digestIdentity(manifest));
}

// Replace only the browser work for a cold rebuild. A populated cache uses the real staging path.
async function render({stagingDir, samples}: renderer.RenderEvidenceSamplesOptions) {
    return samples.map(draw => {
        const imagePath = resolve(stagingDir, draw.fileName);
        writeFileSync(imagePath, draw.sampleKey);
        return {imagePath, split: draw.identity.split, row: renderMetadata(draw, 'shared')};
    });
}

function expectCleanStaging(project: string) {
    expect(readdirSync(evidenceRoot(project)).filter(name => name.startsWith('render-') || name === 'writer.lock')).toEqual([]);
}

describe('rebuilding shared evidence from a release lock', () => {
    it('reconstructs the exact pin, associations and QA history with or without a separate PNG cache', async () => {
        const {manifest} = await fixture();
        const warm = resolve(root, 'warm');
        install(root, manifest);
        install(warm, manifest);
        const cache = resolve(warm, 'out/.render-cache');
        mkdirSync(resolve(cache, 'images'), {recursive: true});
        for (const {row, image} of manifest.samples) writeFileSync(evidenceImagePath(cache, image.sha256), row.sample_key);
        const stage = vi.spyOn(renderer, 'renderEvidenceSamples').mockImplementationOnce(render);
        await regenerateLockedEvidence(root, args('--concurrency=2'), 'ccss');
        await regenerateLockedEvidence(warm, args(), 'kmk');
        expect(stage.mock.calls.map(([options]) => options.concurrency)).toEqual([2, 8]);
        for (const project of [root, warm]) {
            expect(currentEvidence(project)).toEqual({id: digestIdentity(manifest), manifest});
            for (const {row, image} of manifest.samples) {
                expect(readFileSync(evidenceImagePath(evidenceRoot(project), image.sha256), 'utf8')).toBe(row.sample_key);
            }
            expectCleanStaging(project);
        }
    });

    it('rejects missing locks, incomplete selection, changed paths and stale QA inputs before staging', async () => {
        const {manifest, jobs} = await fixture();
        await expect(planLockedEvidence(root, 'ccss')).rejects.toThrow('Missing release draw lock');
        install(root, manifest);
        await expect(planLockedEvidence(root, 'other')).rejects.toThrow('release selection');
        vi.mocked(listUnionSpecs).mockResolvedValueOnce(['ccss', 'other']);
        await expect(planLockedEvidence(root, 'ccss')).rejects.toThrow('release selection');
        vi.mocked(planEvidenceJobs).mockResolvedValueOnce(jobs.slice(1));
        await expect(planLockedEvidence(root, 'ccss')).rejects.toThrow('render inputs have changed');
        vi.mocked(evidenceQaKeys).mockResolvedValueOnce(['changed', 'changed']);
        await expect(regenerateLockedEvidence(root, args(), 'ccss')).rejects.toThrow('differs from release pin');
        expect(existsSync(evidenceRoot(root))).toBe(false);
    });

    it.each(['--training-only', '--generator=demo', '--view=solve', '--reset-graph'])(
        'requires a full initial generation before %s', async flag => {
            await expect(regenerateLockedEvidence(root, args(flag), 'ccss')).rejects.toThrow('complete generation');
        }
    );

    it.each(['0', '1.5', 'many'])('rejects invalid concurrency %s', async value => {
        await expect(regenerateLockedEvidence(root, args('--concurrency=' + value), 'ccss')).rejects.toThrow('positive integer');
    });

    it('rejects identical question and solution bytes even when both match their locked digests', async () => {
        const {manifest} = await fixture();
        const [question, solution] = manifest.samples;
        solution.image = question.image;
        solution.qaKey = question.qaKey;
        install(root, manifest);
        vi.spyOn(renderer, 'renderEvidenceSamples').mockImplementationOnce(async options => {
            const outputs = await render(options);
            writeFileSync(outputs[1].imagePath, question.row.sample_key);
            return outputs;
        });
        await expect(regenerateLockedEvidence(root, args(), 'ccss')).rejects.toThrow('conflicting question/solution');
        expect(readEvidenceId(evidenceRoot(root))).toBeNull();
        expectCleanStaging(root);
    });

    it('stops before rendering if the verified host pin has changed', async () => {
        const {manifest} = await fixture();
        install(root, manifest);
        const paint = vi.spyOn(renderer, 'renderEvidenceSamples').mockImplementation(render);
        await expect(regenerateLockedEvidence(root, args('--from-lock'), 'ccss', 'other')).rejects.toThrow('Release pin changed');
        expect(paint).not.toHaveBeenCalled();
        expect(readEvidenceId(evidenceRoot(root))).toBeNull();
    });

    it('preserves a previously published snapshot if the initial publication loses a race', async () => {
        const {manifest} = await fixture();
        install(root, manifest);
        vi.spyOn(renderer, 'renderEvidenceSamples').mockImplementation(render);
        await regenerateLockedEvidence(root, args(), 'ccss');
        const previous = currentEvidence(root);
        install(root, {...manifest, sources: {ccss: 'changed'}});
        await expect(regenerateLockedEvidence(root, args(), 'ccss')).rejects.toThrow('snapshot changed');
        expect(currentEvidence(root)).toEqual(previous);
        expectCleanStaging(root);
    });

    it.each([
        ['missing', 'Incomplete clean generation'],
        ['reordered', 'Unexpected physical sample order'],
        ['corrupt', 'image integrity mismatch'],
        ['interrupted', 'renderer failed']
    ])('discards staging without publishing when the renderer is %s', async (failure, message) => {
        const {manifest} = await fixture();
        install(root, manifest);
        vi.spyOn(renderer, 'renderEvidenceSamples').mockImplementationOnce(async options => {
            const outputs = await render(options);
            if (failure === 'missing') return outputs.slice(1);
            if (failure === 'reordered') return outputs.reverse();
            if (failure === 'interrupted') throw new Error('renderer failed');
            writeFileSync(outputs[1].imagePath, Buffer.alloc(manifest.samples[1].image.bytes));
            return outputs;
        });
        await expect(regenerateLockedEvidence(root, args(), 'kmk')).rejects.toThrow(message);
        expect(readEvidenceId(evidenceRoot(root))).toBeNull();
        expect(existsSync(resolve(evidenceRoot(root), 'manifests'))).toBe(false);
        expectCleanStaging(root);
    });
});
