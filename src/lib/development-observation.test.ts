import {execFileSync} from 'node:child_process';
import {appendFileSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {afterEach, describe, expect, it} from 'vitest';
import {SourceContentIndex} from './content-identity.ts';
import {createDependencyGraphSnapshot, type DependencyGraphSnapshot} from './dependency-planner.ts';
import {PROBLEM_TYPES_PATH} from './type-parser.ts';
import {
    assertDevelopmentGraphReusable,
    captureDevelopmentInputObservation,
    capturePipelineMachinery,
    inspectDevelopmentInputObservation,
    inspectPipelineMachinery,
    observedRuntimeInertFiles,
    REBUILD_HINT,
    type DevelopmentInputObservation,
    type PipelineMachineryBaseline
} from './development-observation.ts';

const temporaryRoots: string[] = [];

function git(projectRoot: string, args: string[]): void {
    execFileSync('git', args, {
        cwd: projectRoot,
        encoding: 'utf-8',
        stdio: ['ignore', 'pipe', 'pipe']
    });
}

const commit = (projectRoot: string, message: string, ...extra: string[]) => git(projectRoot, [
    '-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', ...extra, '-m', message
]);

/** What a published manifest records: the Git observation and, beside it, the machinery baseline. */
function captureBaseline(projectRoot: string, graph: DependencyGraphSnapshot = createDependencyGraphSnapshot([]),
    runtimeInertSourcePaths: readonly string[] = []) {
    const sourceIndex = new SourceContentIndex(projectRoot);
    return {
        observation: captureDevelopmentInputObservation({
            projectRoot, specName: 'ccss', graph, sourceIndex, rendererEnvironment: 'canonical',
            entryFilesByNode: {'generator:demo': 'src/generators/demo/generator.ts'}, runtimeInertSourcePaths
        }),
        machinery: capturePipelineMachinery({projectRoot, specName: 'ccss', graph, sourceIndex})
    };
}

function inspectWith(
    projectRoot: string,
    previous: DevelopmentInputObservation | null | undefined,
    previousMachinery: PipelineMachineryBaseline | null | undefined
) {
    return inspectDevelopmentInputObservation({
        projectRoot, specName: 'ccss', previous, previousMachinery, rendererEnvironment: 'canonical'
    });
}

function fixture() {
    const projectRoot = mkdtempSync(resolve(tmpdir(), 'edugraph-development-observation-'));
    temporaryRoots.push(projectRoot);
    const files: Record<string, string> = {
        'src/scripts/generate-dataset-container.ts': "import './generate-dataset.ts';\n",
        'src/scripts/generate-dataset.ts': "import '../lib/matching.ts'; import '../generators/demo/generator.ts';\n",
        'src/scripts/validate-dataset.ts': "import '../lib/evaluator.ts';\n",
        'src/lib/evaluator.ts': 'export const evaluator = 1;\n',
        'src/lib/unrelated.ts': 'export const unrelated = 1;\n',
        'src/lib/matching.ts': 'export const matching = 1;\n',
        'src/generators/demo/generator.ts': 'export const generator = 1;\n',
        [PROBLEM_TYPES_PATH]: 'interface A {}\ninterface B {}\ntype Payload = A;\ninterface ViewTypeMap { "demo-view": Payload }\n',
        'src/spec/ccss/targets.ts': 'export const targets = [];\n',
        'docs/note.md': 'unrelated\n',
        'package.json': '{"dependencies":{"edugraph-ts":"https://example.test/ontology-v1.tgz"}}\n',
        'package-lock.json': '{"lockfileVersion":3,"packages":{"node_modules/edugraph-ts":{"version":"1.0.0","resolved":"https://example.test/ontology-v1.tgz","integrity":"sha512-v1"}}}\n',
        '.gitignore': 'src/visuals/views/**/checklist.md\n'
    };
    for (const [path, content] of Object.entries(files)) {
        mkdirSync(resolve(projectRoot, path, '..'), {recursive: true});
        writeFileSync(resolve(projectRoot, path), content, 'utf-8');
    }
    git(projectRoot, ['init']);
    git(projectRoot, ['add', '.']);
    commit(projectRoot, 'baseline');

    const sourceIndex = new SourceContentIndex(projectRoot);
    const source = sourceIndex.identities([resolve(projectRoot, 'src', 'generators', 'demo', 'generator.ts')])[0];
    const sourceId = `source:${source.path}`;
    const graph = createDependencyGraphSnapshot([
        {
            id: sourceId,
            kind: 'source-file',
            input_hash: source.sha256,
            dependencies: [],
            output: {content_hash: source.sha256, bytes: source.bytes}
        },
        {
            id: 'generator:demo',
            kind: 'generator-module',
            input_hash: 'demo',
            dependencies: [sourceId]
        }
    ]);
    const {observation, machinery} = captureBaseline(projectRoot, graph);
    expect(observation).not.toBeNull();
    const inspect = () => inspectWith(projectRoot, observation, machinery);
    return {projectRoot, inspect, observation: observation!, machinery, graph};
}

const appendTo = (projectRoot: string, path: string, text: string) =>
    appendFileSync(resolve(projectRoot, path), text);

function writeIgnoredChecklist(projectRoot: string): void {
    const ignoredPath = resolve(projectRoot, 'src', 'visuals', 'views', 'demo', 'checklist.md');
    mkdirSync(resolve(ignoredPath, '..'), {recursive: true});
    writeFileSync(ignoredPath, 'ignored checklist\n', 'utf-8');
}

afterEach(() => {
    for (const path of temporaryRoots.splice(0)) rmSync(path, {recursive: true, force: true});
});

describe('development input observation', () => {
    it('proves clean and unrelated working-tree changes without rebuilding the graph', () => {
        const {projectRoot, inspect, observation} = fixture();
        expect(observation.entry_files_by_node).toEqual({
            'generator:demo': 'src/generators/demo/generator.ts'
        });
        expect(inspect()).toMatchObject({clean: true, relevant_files_checked: 0});

        writeFileSync(resolve(projectRoot, 'docs', 'note.md'), 'changed but unrelated\n', 'utf-8');
        expect(inspect()).toMatchObject({clean: true, candidate_files: 1, relevant_files_checked: 0});
    });

    it('detects relevant dirty and committed byte changes', () => {
        const {projectRoot, inspect} = fixture();
        const generatorPath = resolve(projectRoot, 'src', 'generators', 'demo', 'generator.ts');
        writeFileSync(generatorPath, 'export const generator = 2;\n', 'utf-8');
        expect(inspect()).toMatchObject({
            clean: false,
            reason: 'graph input changed: src/generators/demo/generator.ts',
            candidate_nodes: ['generator:demo']
        });

        git(projectRoot, ['add', 'src/generators/demo/generator.ts']);
        commit(projectRoot, 'change');
        expect(inspect()).toMatchObject({
            clean: false,
            reason: 'graph input changed: src/generators/demo/generator.ts'
        });
    });

    it('records machinery beside the observation without changing graph inputs or node ownership', () => {
        const {observation, machinery} = fixture();
        expect(Object.keys(machinery.input_files)).toEqual([
            'src/lib/evaluator.ts',
            'src/lib/matching.ts',
            'src/scripts/generate-dataset-container.ts',
            'src/scripts/generate-dataset.ts',
            'src/scripts/validate-dataset.ts'
        ]);
        expect(observation).not.toHaveProperty('pipeline_machinery');
        expect(Object.keys(observation.input_files)).toEqual([
            'src/generators/demo/generator.ts', 'src/spec/ccss/targets.ts', PROBLEM_TYPES_PATH
        ]);
        expect(observation.node_ids_by_file).toEqual({
            'src/generators/demo/generator.ts': ['generator:demo']
        });
    });

    it('observes payload membership when problems.ts is absent from the source graph', () => {
        const {projectRoot, inspect} = fixture();
        appendTo(projectRoot, PROBLEM_TYPES_PATH, '// harmless comment\n');
        expect(inspect()).toMatchObject({clean: true, relevant_files_checked: 1});

        writeFileSync(resolve(projectRoot, PROBLEM_TYPES_PATH),
            'interface A {}\ninterface B {}\ntype Payload = A | B;\ninterface ViewTypeMap { "demo-view": Payload }\n');
        expect(inspect()).toMatchObject({clean: false, changed_files: [PROBLEM_TYPES_PATH], candidate_nodes: []});
        expect(() => assertDevelopmentGraphReusable(inspect())).not.toThrow();
    });

    it('records the problems.ts bytes that matching used, not a later read', () => {
        const {projectRoot, graph} = fixture();
        const path = resolve(projectRoot, PROBLEM_TYPES_PATH);
        const matched = readFileSync(path);
        // An edit lands after matching parsed the file but before the run records its observation.
        writeFileSync(path, 'interface A {}\ninterface B {}\ntype Payload = A | B;\ninterface ViewTypeMap { "demo-view": Payload }\n');
        const capture = (problemTypesSource: Buffer | null) => captureDevelopmentInputObservation({
            projectRoot, specName: 'ccss', graph, sourceIndex: new SourceContentIndex(projectRoot),
            rendererEnvironment: 'canonical', problemTypesSource
        });
        const {machinery} = captureBaseline(projectRoot, graph);

        expect(inspectWith(projectRoot, capture(matched), machinery))
            .toMatchObject({clean: false, changed_files: [PROBLEM_TYPES_PATH]});
        expect(inspectWith(projectRoot, capture(readFileSync(path)), machinery)).toMatchObject({clean: true});
        expect(inspectWith(projectRoot, capture(null), machinery))
            .toMatchObject({clean: false, changed_files: [PROBLEM_TYPES_PATH]});
    });

    it('notices when an excluded model dependency gains runtime code', () => {
        const {projectRoot, graph} = fixture();
        const path = 'src/lib/authored-types.ts';
        const absolute = resolve(projectRoot, path);
        writeFileSync(absolute, 'export interface Payload { initial: string }\n');
        const {observation, machinery} = captureBaseline(projectRoot, graph, [absolute]);
        expect(observation?.input_files[path]).toBeDefined();

        writeFileSync(absolute, 'export interface Payload { revised: number }\n');
        expect(inspectWith(projectRoot, observation, machinery)).toMatchObject({clean: true});
        appendTo(projectRoot, path, 'export const runtime = 1;\n');
        expect(inspectWith(projectRoot, observation, machinery)).toMatchObject({clean: false, changed_files: [path]});
    });

    it('can keep watching a deleted excluded dependency across reconstruction', () => {
        const {projectRoot, graph} = fixture();
        const path = 'src/lib/authored-types.ts';
        const absolute = resolve(projectRoot, path);
        writeFileSync(absolute, 'export interface Payload {}\n');
        const {observation, machinery} = captureBaseline(projectRoot, graph, [absolute]);

        rmSync(absolute);
        expect(inspectWith(projectRoot, observation, machinery)).toMatchObject({clean: false, changed_files: [path]});
        const missing = captureBaseline(projectRoot, graph, observedRuntimeInertFiles(observation ?? undefined));
        expect(inspectWith(projectRoot, missing.observation, missing.machinery)).toMatchObject({clean: true});

        writeFileSync(absolute, 'export const runtime = 1;\n');
        expect(inspectWith(projectRoot, missing.observation, missing.machinery))
            .toMatchObject({clean: false, changed_files: [path]});
    });

    it('ignores edits to inert machinery dependencies until they gain runtime code', () => {
        const {projectRoot, graph} = fixture();
        const path = 'src/lib/machinery-types.ts';
        const absolute = resolve(projectRoot, path);
        writeFileSync(absolute, 'export interface Payload { initial: string }\n');
        appendTo(projectRoot, 'src/scripts/generate-dataset.ts', "import {Payload} from '../lib/machinery-types.ts';\n");
        const {observation, machinery} = captureBaseline(projectRoot, graph);
        expect(machinery.input_files[path]).toBeDefined();

        writeFileSync(absolute, 'export interface Payload { revised: number }\n');
        expect(inspectWith(projectRoot, observation, machinery)).toMatchObject({clean: true});
        appendTo(projectRoot, path, 'export const runtime = 1;\n');
        expect(inspectWith(projectRoot, observation, machinery))
            .toMatchObject({clean: false, rebuild_required: true, changed_files: [path]});
    });

    it.each(['src/lib/matching.ts', 'src/lib/evaluator.ts', 'src/scripts/generate-dataset.ts'])(
        'requires an explicit rebuild after dirty or committed machinery changes: %s', path => {
            const {projectRoot, inspect} = fixture();
            appendTo(projectRoot, path, '// changed\n');
            const expected = {
                clean: false,
                reason: `pipeline machinery changed: ${path}; ${REBUILD_HINT}`,
                changed_files: [path],
                candidate_nodes: [],
                rebuild_required: true
            };
            const dirty = inspect();
            expect(dirty).toMatchObject(expected);
            expect(() => assertDevelopmentGraphReusable(dirty)).toThrow('--rebuild-graph');
            git(projectRoot, ['add', path]);
            commit(projectRoot, 'machinery');
            expect(inspect()).toMatchObject(expected);
        }, 15_000
    );

    it('ignores files outside the pipeline closure and byte-identical machinery commits', () => {
        const {projectRoot, inspect} = fixture();
        writeFileSync(resolve(projectRoot, 'src/lib/unrelated.ts'), 'export const unrelated = 2;\n');
        commit(projectRoot, 'no-op', '--allow-empty');
        expect(inspect()).toMatchObject({
            clean: true,
            relevant_files_checked: 0
        });
        expect(() => assertDevelopmentGraphReusable(inspect())).not.toThrow();
    });

    it('detects removed dependencies and changed imports without trusting partial source planning', () => {
        const {projectRoot, inspect} = fixture();
        rmSync(resolve(projectRoot, 'src/lib/matching.ts'));
        appendTo(projectRoot, 'src/scripts/validate-dataset.ts', "import '../lib/unrelated.ts';\n");
        appendTo(projectRoot, 'src/generators/demo/generator.ts', '// authored change\n');
        expect(inspect()).toMatchObject({
            clean: false,
            changed_files: ['src/lib/matching.ts', 'src/scripts/validate-dataset.ts'],
            candidate_nodes: [],
            rebuild_required: true
        });
        expect(inspect().reason).toContain('src/lib/matching.ts, src/scripts/validate-dataset.ts');
    });

    it('requires a one-time rebuild for a missing or corrupt machinery baseline', () => {
        const {projectRoot, observation, machinery} = fixture();
        const expected = {
            clean: false,
            reason: `pipeline machinery baseline is missing or invalid; ${REBUILD_HINT}`,
            rebuild_required: true
        };
        expect(inspectWith(projectRoot, observation, {...machinery, sha256: 'corrupt'})).toMatchObject(expected);
        expect(inspectWith(projectRoot, observation, undefined)).toMatchObject(expected);
    });

    it('does not hide machinery changes behind a renderer change', () => {
        const {projectRoot, inspect, observation} = fixture();
        observation.renderer_environment = 'previous-renderer';
        appendTo(projectRoot, 'src/lib/matching.ts', '// changed\n');
        expect(inspect()).toMatchObject({clean: false, rebuild_required: true});
        expect(inspect().reason).toContain('pipeline machinery changed: src/lib/matching.ts');
    });

    it('falls back to normal planning when no observation exists or Git history is unavailable', () => {
        const {projectRoot, inspect, observation, machinery} = fixture();
        // A run that could not record an observation (for example in a linked worktree)
        // must not demand a rebuild that would again record none.
        const missing = inspectWith(projectRoot, null, machinery);
        expect(missing).toMatchObject({clean: false, reason: 'development observation is missing or unsupported'});
        expect(missing.rebuild_required).toBeUndefined();
        expect(() => assertDevelopmentGraphReusable(missing)).not.toThrow();

        observation.git_head = 'nonexistent-history';
        const unavailable = inspect();
        expect(unavailable.clean).toBe(false);
        expect(unavailable.rebuild_required).toBeUndefined();
        expect(unavailable.reason).toContain('Git delta observation unavailable');
        expect(() => assertDevelopmentGraphReusable(unavailable)).not.toThrow();

        observation.schema_version = -1;
        expect(inspect().rebuild_required).toBeUndefined();
    });

    it('detects machinery changes conclusively without an observation or Git history', () => {
        const {projectRoot, observation, machinery} = fixture();
        appendTo(projectRoot, 'src/lib/matching.ts', '// changed\n');
        // Without the observation, normal planning would reuse matching and record the change as accepted.
        expect(inspectWith(projectRoot, null, machinery)).toMatchObject({
            clean: false, changed_files: ['src/lib/matching.ts'], rebuild_required: true
        });
        observation.git_head = 'nonexistent-history';
        expect(inspectWith(projectRoot, observation, machinery)).toMatchObject({rebuild_required: true});
        rmSync(resolve(projectRoot, '.git'), {recursive: true, force: true});
        expect(inspectPipelineMachinery(projectRoot, machinery)).toEqual({
            status: 'changed', changed_files: ['src/lib/matching.ts']
        });
    });

    it('records a machinery baseline even when Git cannot record an observation', () => {
        const {projectRoot, machinery, graph} = fixture();
        rmSync(resolve(projectRoot, '.git'), {recursive: true, force: true});
        const captured = captureBaseline(projectRoot, graph);
        expect(captured.observation).toBeNull();
        expect(captured.machinery).toEqual(machinery);
        expect(inspectPipelineMachinery(projectRoot, captured.machinery)).toEqual({
            status: 'unchanged', changed_files: []
        });
    });

    it('accepts a rebuilt baseline and detects a later edit to a newly imported dependency', () => {
        const {projectRoot, machinery} = fixture();
        appendTo(projectRoot, 'src/scripts/validate-dataset.ts', "import '../lib/unrelated.ts';\n");
        const rebuilt = captureBaseline(projectRoot);
        expect(rebuilt.machinery.sha256).not.toBe(machinery.sha256);
        const inspect = () => inspectWith(projectRoot, rebuilt.observation, rebuilt.machinery);
        expect(inspect().clean).toBe(true);
        appendTo(projectRoot, 'src/lib/unrelated.ts', '// now machinery\n');
        expect(inspect()).toMatchObject({
            clean: false, rebuild_required: true, changed_files: ['src/lib/unrelated.ts']
        });
    });

    it('requires authoritative reconstruction when locked ontology provenance changes', () => {
        const {projectRoot, inspect} = fixture();
        const dependency = 'https://example.test/ontology-v2.tgz';
        writeFileSync(resolve(projectRoot, 'package.json'), JSON.stringify({
            dependencies: {'edugraph-ts': dependency}
        }));
        writeFileSync(resolve(projectRoot, 'package-lock.json'), JSON.stringify({
            lockfileVersion: 3,
            packages: {
                'node_modules/edugraph-ts': {
                    version: '2.0.0',
                    resolved: dependency,
                    integrity: 'sha512-v2'
                }
            }
        }));
        expect(inspect()).toMatchObject({
            clean: false,
            reason: 'ontology provenance changed; authoritative graph reconstruction required'
        });
    });

    it('fails closed for new and ignored discovery inputs', () => {
        const {projectRoot, inspect} = fixture();
        const generatorPath = resolve(projectRoot, 'src', 'generators', 'new', 'generator.ts');
        mkdirSync(resolve(generatorPath, '..'), {recursive: true});
        writeFileSync(generatorPath, 'export const generator = {};\n', 'utf-8');
        expect(inspect()).toMatchObject({
            clean: false,
            reason: 'graph input changed: src/generators/new/generator.ts'
        });

        rmSync(resolve(projectRoot, 'src', 'generators'), {recursive: true, force: true});
        writeIgnoredChecklist(projectRoot);
        const ignored = inspect();
        expect(ignored).toMatchObject({
            clean: false,
            reason: 'ignored graph input cannot be observed: src/visuals/views/demo/checklist.md'
        });
        expect(ignored.rebuild_required).toBeUndefined();
        expect(() => assertDevelopmentGraphReusable(ignored)).not.toThrow();
    });

    it('keeps an ignored authored file non-fatal after a rebuild', () => {
        const {projectRoot} = fixture();
        writeIgnoredChecklist(projectRoot);
        const rebuilt = captureBaseline(projectRoot);
        expect(rebuilt.observation).not.toBeNull();
        const result = inspectWith(projectRoot, rebuilt.observation, rebuilt.machinery);
        expect(result).toMatchObject({clean: false, reason: expect.stringContaining('ignored graph input')});
        expect(() => assertDevelopmentGraphReusable(result)).not.toThrow();
    });

    it('does not let an ignored authored file mask a machinery change', () => {
        const {projectRoot, inspect} = fixture();
        writeIgnoredChecklist(projectRoot);
        appendTo(projectRoot, 'src/lib/matching.ts', '// changed\n');
        expect(inspect()).toMatchObject({
            clean: false,
            changed_files: ['src/lib/matching.ts'],
            rebuild_required: true
        });
    });
});
