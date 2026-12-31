import {execFileSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {
    publishCoverageInputObservation,
    resolveCurrentCoverageInputs
} from './coverage-observation.ts';
import {coverageInputKey, createCoverageRepositoryReader, type CoverageSelectionOptions} from './coverage-identity.ts';

const roots: string[] = [];

function git(projectRoot: string, args: string[]): void {
    execFileSync('git', args, {
        cwd: projectRoot,
        encoding: 'utf-8',
        stdio: ['ignore', 'pipe', 'pipe']
    });
}

function fixture(): {projectRoot: string; cacheRoot: string} {
    const projectRoot = mkdtempSync(resolve(tmpdir(), 'edugraph-coverage-observation-'));
    roots.push(projectRoot);
    const files: Record<string, string> = {
        'src/spec/ccss/grade.ts': 'target spec',
        'src/generators/demo/spec.ts': "import {capability} from './helpers.ts'; export const spec = capability;",
        'src/generators/demo/helpers.ts': 'export const capability = 1;',
        'src/generators/demo/generator.ts':
            'class DemoGenerator implements ProblemGenerator<DemoProblem> {}',
        'src/visuals/views/demo/spec.ts': 'view spec',
        'src/types/problems.ts': "export interface ViewTypeMap { 'demo': DemoProblem }",
        'public/coverage/ccss-tree.json': JSON.stringify({tree: {}, standardsMap: {}}),
        'package.json': JSON.stringify({
            dependencies: {'edugraph-ts': 'https://example.test/edugraph-ts.tgz'}
        }),
        'package-lock.json': JSON.stringify({
            packages: {
                'node_modules/edugraph-ts': {
                    version: '1.0.0',
                    resolved: 'https://example.test/edugraph-ts.tgz',
                    integrity: 'sha512-exact'
                }
            }
        }),
        '.gitignore': 'temp/\n'
    };
    for (const [path, content] of Object.entries(files)) {
        mkdirSync(resolve(projectRoot, path, '..'), {recursive: true});
        writeFileSync(resolve(projectRoot, path), content, 'utf-8');
    }
    git(projectRoot, ['init']);
    git(projectRoot, ['add', '.']);
    git(projectRoot, ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-m', 'baseline']);
    return {projectRoot, cacheRoot: resolve(projectRoot, 'temp', 'coverage-core')};
}

afterEach(() => {
    for (const root of roots.splice(0)) rmSync(root, {recursive: true, force: true});
});

describe('coverage input observation', () => {
    const kmk = {standard: 'kmk'} as const;
    async function parallelStandards() {
        const {projectRoot, cacheRoot} = fixture();
        const write = (path: string, value: string) => {
            const file = resolve(projectRoot, path);
            mkdirSync(resolve(file, '..'), {recursive: true});
            writeFileSync(file, value);
        };
        write('data/standards/kmk.json', '{"schemes":[]}');
        write('shared/range.ts', 'export const maximum = 100;');
        write('src/spec/ccss/grade.ts', "export {maximum} from '../../../shared/range.ts';");
        write('src/spec/kmk/stage.ts', "export {maximum} from '../../../shared/range.ts';");
        const options = {projectRoot, root: cacheRoot, sourceRef: 'working-tree', sourceSha: 'working-tree'};
        const usage = vi.fn(async () => 'usage');
        const resolveSelection = async (selection: CoverageSelectionOptions, reader = createCoverageRepositoryReader(projectRoot)) => {
            const result = await resolveCurrentCoverageInputs({
                ...options, ...selection, repositoryReader: reader, ontologyUsageSha256: usage
            });
            publishCoverageInputObservation(cacheRoot, result.observation);
            return result;
        };

        const initialRead = createCoverageRepositoryReader(projectRoot);
        const ccss = await resolveSelection({}, initialRead);
        const german = await resolveSelection(kmk, initialRead);
        return {projectRoot, resolveSelection, write, usage, ccss, german};
    }

    it('separates observations by standard, dimension and course and skips discovery on warm reads', async () => {
        const {projectRoot, resolveSelection, usage} = await parallelStandards();
        const course = {level: 'basic', a: 'A1', b: 'B1'} as const;
        expect((await resolveSelection({...kmk, course})).reused_observation).toBe(false);
        expect((await resolveSelection({...kmk, dimension: 'processes'})).reused_observation).toBe(false);
        const warm = vi.fn(createCoverageRepositoryReader(projectRoot));
        expect((await resolveSelection({...kmk, course: {b: 'B1', a: 'A1', level: 'basic'}}, warm)).reused_observation)
            .toBe(true);
        expect((await resolveSelection({standard: 'ccss', dimension: 'content', course: null}, warm)).reused_observation)
            .toBe(true);
        expect((await resolveSelection(kmk, warm)).reused_observation).toBe(true);
        expect(warm).not.toHaveBeenCalled();
        expect(usage).toHaveBeenCalledTimes(4);
    });

    it('reuses the same coverage inputs after a line-ending-only change in a shared helper', async () => {
        const {resolveSelection, write} = await parallelStandards();
        write('shared/range.ts', 'export const maximum = 100;\n');
        const initial = await resolveSelection(kmk);
        write('shared/range.ts', 'export const maximum = 100;\r\n');
        const current = await resolveSelection(kmk);
        expect(current.reused_observation).toBe(true);
        expect(coverageInputKey(current.inputs)).toBe(coverageInputKey(initial.inputs));
    });

    it('leaves CCSS warm when only the KMK source or target files change', async () => {
        const {resolveSelection, write, ccss, german} = await parallelStandards();
        write('data/standards/kmk.json', '{"schemes":[1]}');
        expect((await resolveSelection({})).reused_observation).toBe(true);
        const source = await resolveSelection(kmk);
        expect(source.reason).toBe('canonical standards identity changed');
        expect(coverageInputKey(source.inputs)).not.toBe(coverageInputKey(german.inputs));
        write('src/spec/kmk/primary.ts', 'export const spec = [];');
        const unchanged = await resolveSelection({});
        expect(unchanged.reused_observation).toBe(true);
        expect(coverageInputKey(unchanged.inputs)).toBe(coverageInputKey(ccss.inputs));
        expect((await resolveSelection(kmk)).reason).toBe('coverage input changed: src/spec/kmk/primary.ts');
    });

    it('reconstructs both standards on a shared target dependency change outside src', async () => {
        const {projectRoot, resolveSelection, write} = await parallelStandards();
        write('shared/range.ts', 'export const maximum = 1000;');
        const sharedRead = createCoverageRepositoryReader(projectRoot);
        for (const selection of [{}, kmk]) {
            expect((await resolveSelection(selection, sharedRead)).reason).toBe('coverage input changed: shared/range.ts');
        }
    });

    it('observes union membership changes while reusing harmless type edits', async () => {
        const {projectRoot, cacheRoot} = fixture();
        const path = resolve(projectRoot, 'src/types/problems.ts');
        const declarations = 'export interface A {}\nexport interface B {}\n';
        const options = {projectRoot, root: cacheRoot, sourceRef: 'working-tree', sourceSha: 'working-tree'};
        writeFileSync(path, `${declarations}export type Group = A | B;\nexport interface ViewTypeMap { demo: Group }`);
        const first = await resolveCurrentCoverageInputs({...options, ontologyUsageSha256: async () => 'usage'});
        publishCoverageInputObservation(cacheRoot, first.observation);
        writeFileSync(path, '// Comment\nexport interface B {}\nexport interface A { field: string }\n'
            + 'export interface ViewTypeMap { demo: Group }\nexport type Group = B | A;');
        const unused = vi.fn(async () => 'unused');
        const harmless = await resolveCurrentCoverageInputs({...options, ontologyUsageSha256: unused});
        expect(harmless.reused_observation).toBe(true);
        expect(unused).not.toHaveBeenCalled();
        publishCoverageInputObservation(cacheRoot, harmless.observation);
        writeFileSync(path, `${declarations}export type Group = A;\nexport interface ViewTypeMap { demo: Group }`);
        const narrowed = await resolveCurrentCoverageInputs({...options, ontologyUsageSha256: async () => 'usage'});
        expect(narrowed.reused_observation).toBe(false);
        expect(narrowed.reason).toBe('coverage input changed: src/types/problems.ts');
        expect(coverageInputKey(narrowed.inputs)).not.toBe(coverageInputKey(first.inputs));
        publishCoverageInputObservation(cacheRoot, narrowed.observation);
        writeFileSync(path, `${declarations}export type Group = A | B;\nexport interface ViewTypeMap { demo: Group }`);
        const widened = await resolveCurrentCoverageInputs({...options, ontologyUsageSha256: async () => 'usage'});
        expect(widened.reused_observation).toBe(false);
        expect(coverageInputKey(widened.inputs)).toBe(coverageInputKey(first.inputs));
    });

    it.each(['src/types/problems.ts', 'shared/types.ts'])(
        'notices runtime code added to previously inert %s after reusing an observation', async file => {
            const {projectRoot, cacheRoot} = fixture();
            const path = resolve(projectRoot, file);
            mkdirSync(resolve(path, '..'), {recursive: true});
            const initial = file === 'src/types/problems.ts'
                ? 'export interface ViewTypeMap { demo: DemoProblem }' : 'export interface Shared {}';
            writeFileSync(path, initial);
            if (file === 'shared/types.ts') writeFileSync(resolve(projectRoot, 'src/generators/demo/spec.ts'),
                "import {Shared} from '../../../shared/types.ts'; export const spec = {} as Shared;");
            const options = {projectRoot, root: cacheRoot, sourceRef: 'working-tree', sourceSha: 'working-tree',
                ontologyUsageSha256: async () => 'usage'};
            const first = await resolveCurrentCoverageInputs(options);
            expect(first.observation?.repository.files[file].runtime_inert).toBe(true);
            publishCoverageInputObservation(cacheRoot, first.observation);
            writeFileSync(path, `// Harmless\n${initial}`);
            const harmless = await resolveCurrentCoverageInputs(options);
            expect(harmless.reused_observation).toBe(true);
            publishCoverageInputObservation(cacheRoot, harmless.observation);
            writeFileSync(path, `${initial}\nexport const runtimeValue = 1;`);
            const changed = await resolveCurrentCoverageInputs(options);
            expect(changed.reused_observation).toBe(false);
            expect(changed.reason).toBe(`coverage input changed: ${file}`);
            expect(coverageInputKey(changed.inputs)).not.toBe(coverageInputKey(first.inputs));
            expect(changed.observation?.repository.files[file].content).toBeDefined();
        }
    );

    it('rejects observations recorded before membership and inert-file guards', async () => {
        const {projectRoot, cacheRoot} = fixture();
        const options = {projectRoot, root: cacheRoot, sourceRef: 'main', sourceSha: 'a'.repeat(40),
            ontologyUsageSha256: async () => 'usage'};
        const first = await resolveCurrentCoverageInputs(options);
        expect(first.observation).not.toBeNull();
        publishCoverageInputObservation(cacheRoot, {...first.observation!, schema_version: 1});
        expect((await resolveCurrentCoverageInputs(options)).reused_observation).toBe(false);
    });

    it('keeps a deleted inert import observable when it later reappears with runtime code', async () => {
        const {projectRoot, cacheRoot} = fixture();
        const path = resolve(projectRoot, 'shared/types.ts');
        mkdirSync(resolve(path, '..'), {recursive: true});
        writeFileSync(path, 'export interface Shared {}');
        writeFileSync(resolve(projectRoot, 'src/generators/demo/spec.ts'),
            "import {Shared} from '../../../shared/types.ts'; export const spec = {} as Shared;");
        const options = {projectRoot, root: cacheRoot, sourceRef: 'working-tree', sourceSha: 'working-tree',
            ontologyUsageSha256: async () => 'usage'};
        const initial = await resolveCurrentCoverageInputs(options);
        publishCoverageInputObservation(cacheRoot, initial.observation);
        rmSync(path);
        const removed = await resolveCurrentCoverageInputs(options);
        expect(removed.reused_observation).toBe(false);
        expect(removed.observation?.repository.files['shared/types.ts']).toEqual({runtime_inert: true, missing: true});
        expect(coverageInputKey(removed.inputs)).toBe(coverageInputKey(initial.inputs));
        publishCoverageInputObservation(cacheRoot, removed.observation);
        const stillMissing = await resolveCurrentCoverageInputs(options);
        expect(stillMissing.reused_observation).toBe(true);
        publishCoverageInputObservation(cacheRoot, stillMissing.observation);
        const rebuilt = await resolveCurrentCoverageInputs({...options, rebuildGraph: true});
        expect(rebuilt.reused_observation).toBe(false);
        expect(rebuilt.observation?.repository.files['shared/types.ts']).toEqual({runtime_inert: true, missing: true});
        publishCoverageInputObservation(cacheRoot, rebuilt.observation);
        writeFileSync(path, 'export interface Shared {}\nexport const runtimeFlag = 1;');
        const restored = await resolveCurrentCoverageInputs(options);
        expect(restored.reused_observation).toBe(false);
        expect(coverageInputKey(restored.inputs)).not.toBe(coverageInputKey(initial.inputs));
    }, 15_000);

    it('fails closed for an ignored inert dependency outside authored module roots', async () => {
        const {projectRoot, cacheRoot} = fixture();
        mkdirSync(resolve(projectRoot, 'shared'), {recursive: true});
        writeFileSync(resolve(projectRoot, 'shared/types.ts'), 'export interface Shared {}');
        writeFileSync(resolve(projectRoot, 'src/generators/demo/spec.ts'),
            "import {Shared} from '../../../shared/types.ts'; export const spec = {} as Shared;");
        const options = {projectRoot, root: cacheRoot, sourceRef: 'working-tree', sourceSha: 'working-tree',
            ontologyUsageSha256: async () => 'usage'};
        const first = await resolveCurrentCoverageInputs(options);
        publishCoverageInputObservation(cacheRoot, first.observation);
        writeFileSync(resolve(projectRoot, '.gitignore'), 'temp/\nshared/types.ts\n');
        const ignored = await resolveCurrentCoverageInputs(options);
        expect(ignored.reused_observation).toBe(false);
        expect(ignored.reason).toBe('ignored coverage input cannot be observed: shared/types.ts');
        expect(ignored.observation).toBeNull();
    });

    it('skips semantic discovery for clean and output-only implementation deltas', async () => {
        const {projectRoot, cacheRoot} = fixture();
        const firstUsage = vi.fn(async () => 'usage-a');
        const first = await resolveCurrentCoverageInputs({
            projectRoot,
            root: cacheRoot,
            sourceRef: 'main',
            sourceSha: 'a'.repeat(40),
            ontologyUsageSha256: firstUsage
        });
        expect(first.reused_observation).toBe(false);
        expect(firstUsage).toHaveBeenCalledOnce();
        publishCoverageInputObservation(cacheRoot, first.observation);

        const cleanUsage = vi.fn(async () => 'unused');
        const clean = await resolveCurrentCoverageInputs({
            projectRoot,
            root: cacheRoot,
            sourceRef: 'release',
            sourceSha: 'b'.repeat(40),
            ontologyUsageSha256: cleanUsage
        });
        expect(clean.reused_observation).toBe(true);
        expect(cleanUsage).not.toHaveBeenCalled();
        expect(coverageInputKey(clean.inputs)).toBe(coverageInputKey(first.inputs));
        expect(clean.inputs.repository.ref).toBe('release');
        publishCoverageInputObservation(cacheRoot, clean.observation);

        writeFileSync(
            resolve(projectRoot, 'src', 'generators', 'demo', 'generator.ts'),
            'class DemoGenerator implements ProblemGenerator<DemoProblem> { changed = true; }'
        );
        const implementationUsage = vi.fn(async () => 'unused');
        const implementation = await resolveCurrentCoverageInputs({
            projectRoot,
            root: cacheRoot,
            sourceRef: 'working-tree',
            sourceSha: 'working-tree',
            ontologyUsageSha256: implementationUsage
        });
        expect(implementation.reused_observation).toBe(true);
        expect(implementationUsage).not.toHaveBeenCalled();
    });

    it('reconstructs for semantic, structural, selection, and ontology changes', async () => {
        const {projectRoot, cacheRoot} = fixture();
        const initial = await resolveCurrentCoverageInputs({
            projectRoot,
            root: cacheRoot,
            sourceRef: 'main',
            sourceSha: 'a'.repeat(40),
            ontologyUsageSha256: async () => 'usage-a'
        });
        publishCoverageInputObservation(cacheRoot, initial.observation);

        writeFileSync(
            resolve(projectRoot, 'src', 'generators', 'demo', 'generator.ts'),
            'class DemoGenerator implements ProblemGenerator<ChangedProblem> {}'
        );
        const typeUsage = vi.fn(async () => 'usage-b');
        expect((await resolveCurrentCoverageInputs({
            projectRoot,
            root: cacheRoot,
            sourceRef: 'working-tree',
            sourceSha: 'working-tree',
            ontologyUsageSha256: typeUsage
        })).reused_observation).toBe(false);
        expect(typeUsage).toHaveBeenCalledOnce();

        const selectionUsage = vi.fn(async () => 'usage-a');
        expect((await resolveCurrentCoverageInputs({
            projectRoot,
            root: cacheRoot,
            sourceRef: 'main',
            sourceSha: 'a'.repeat(40),
            grade: '2',
            ontologyUsageSha256: selectionUsage
        })).reused_observation).toBe(false);
        expect(selectionUsage).toHaveBeenCalledOnce();

        const dependency = 'https://example.test/edugraph-ts-v2.tgz';
        writeFileSync(resolve(projectRoot, 'package.json'), JSON.stringify({
            dependencies: {'edugraph-ts': dependency}
        }));
        writeFileSync(resolve(projectRoot, 'package-lock.json'), JSON.stringify({
            packages: {
                'node_modules/edugraph-ts': {
                    version: '2.0.0',
                    resolved: dependency,
                    integrity: 'sha512-v2'
                }
            }
        }));
        const ontologyUsage = vi.fn(async () => 'usage-a');
        expect((await resolveCurrentCoverageInputs({
            projectRoot,
            root: cacheRoot,
            sourceRef: 'main',
            sourceSha: 'a'.repeat(40),
            ontologyUsageSha256: ontologyUsage
        })).reason).toBe('ontology provenance changed');
        expect(ontologyUsage).toHaveBeenCalledOnce();
    });

    it('reconstructs when a new authored coverage input is added', async () => {
        const {projectRoot, cacheRoot} = fixture();
        const initial = await resolveCurrentCoverageInputs({
            projectRoot,
            root: cacheRoot,
            sourceRef: 'main',
            sourceSha: 'a'.repeat(40),
            ontologyUsageSha256: async () => 'usage-a'
        });
        publishCoverageInputObservation(cacheRoot, initial.observation);

        writeFileSync(
            resolve(projectRoot, 'src', 'spec', 'ccss', 'new-target.ts'),
            'new target spec'
        );
        const usage = vi.fn(async () => 'usage-b');
        const result = await resolveCurrentCoverageInputs({
            projectRoot,
            root: cacheRoot,
            sourceRef: 'working-tree',
            sourceSha: 'working-tree',
            ontologyUsageSha256: usage
        });

        expect(result.reused_observation).toBe(false);
        expect(result.reason).toBe('coverage input changed: src/spec/ccss/new-target.ts');
        expect(usage).toHaveBeenCalledOnce();
    });

    it('fails closed when a recorded semantic input is ignored by Git', async () => {
        const {projectRoot, cacheRoot} = fixture();
        writeFileSync(
            resolve(projectRoot, '.gitignore'),
            'temp/\nsrc/generators/demo/ignored.ts\n'
        );
        writeFileSync(
            resolve(projectRoot, 'src', 'generators', 'demo', 'ignored.ts'),
            'export const ignoredCapability = 1;'
        );
        writeFileSync(
            resolve(projectRoot, 'src', 'generators', 'demo', 'spec.ts'),
            "import {ignoredCapability} from './ignored.ts'; export const spec = ignoredCapability;"
        );
        const initial = await resolveCurrentCoverageInputs({
            projectRoot,
            root: cacheRoot,
            sourceRef: 'working-tree',
            sourceSha: 'working-tree',
            ontologyUsageSha256: async () => 'usage-a'
        });
        expect(initial.observation).toBeNull();
        publishCoverageInputObservation(cacheRoot, initial.observation);

        const usage = vi.fn(async () => 'usage-a');
        const result = await resolveCurrentCoverageInputs({
            projectRoot,
            root: cacheRoot,
            sourceRef: 'working-tree',
            sourceSha: 'working-tree',
            ontologyUsageSha256: usage
        });
        expect(result.reused_observation).toBe(false);
        expect(result.reason).toBe('coverage observation is missing or unsupported');
        expect(usage).toHaveBeenCalledOnce();
    });
});
