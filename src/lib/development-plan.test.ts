import {describe, expect, it} from 'vitest';
import {FULL_TEST_SUITE_FILES, generatorOutputContractChanged, planDevelopmentValidation,
    testPathReferences} from './development-plan.ts';

const specs = ['ccss', 'fixture'];

describe('development validation plan', () => {
    it('inspects changed importers across content, tests, tooling and root configuration', () => {
        const files = ['src/visuals/new/view.tsx', 'src/lib/a.proof.test.ts', 'src/spec/fixture.ts',
            'scripts/task.mjs', 'build.config.cjs'];
        const plan = planDevelopmentValidation([...files, 'logo.png'], specs);
        expect(plan.script_import_files).toEqual([...files].sort());
        expect(plan.reasons['script-imports']).toEqual(plan.script_import_files);
    });

    it.each(['src/lib/script-imports.ts', 'package.json', 'package-lock.json', 'tsconfig.json',
        '.gitignore', 'src/fixtures/.gitignore', 'tools/package.json', 'vite.config.js', 'vite.node.config.js'])('checks every importer when %s changes', file => {
        const plan = planDevelopmentValidation([file, 'src/lib/ordinary.ts'], specs);
        expect(plan.script_import_files).toBe('all');
        expect(plan.reasons['script-imports']).toContain(file);
    });

    it.each(['src/scripts/command.ts', 'scripts/renderer.sh'])('checks existing importers when a script path changes: %s', file => {
        const added = planDevelopmentValidation([file], specs, specs, [], [], new Map(), [file]);
        const removed = planDevelopmentValidation([file], specs, specs, [file]);
        for (const plan of [added, removed]) {
            expect(plan.script_import_files).toBe('all');
            expect(plan.reasons['script-imports']).toEqual([file]);
        }
    });

    it.each(['src/lib/candidate.ts', 'data/candidate.json'])('checks every importer after a resolution candidate is removed: %s', file => {
        const plan = planDevelopmentValidation([file, 'logo.png'], specs, specs, [file]);
        expect(plan.script_import_files).toBe('all');
        expect(plan.reasons['script-imports']).toEqual([file]);
    });

    it('skips unrelated file types', () => {
        const plan = planDevelopmentValidation(['logo.png'], specs, specs, ['logo.png']);
        expect(plan.script_import_files).toEqual([]);
        expect(plan.checks).not.toContain('script-imports');
    });

    it.each(['docs/README.md', 'docs/commands.md', 'docs/content-authoring.md', 'docs/plan/nested/review.md', '.agents/skills/review/references/example.md'])(
        'schedules documentation validation for %s', file => {
            const plan = planDevelopmentValidation([file], specs);
            expect(plan.checks).toEqual(['docs']);
            expect(plan.reasons.docs).toEqual([file]);
        }
    );

    it.each(['src/lib/docs-discovery.ts', 'src/lib/docs-validator.ts', 'src/lib/agent-permissions.ts',
        'src/scripts/validate-docs.ts', 'src/lib/docs-validation.ts'])(
        'runs the documentation gate when its implementation changes: %s', file => {
            const plan = planDevelopmentValidation([file], specs);
            expect(plan.checks).toEqual(['types', 'related-tests', 'docs', 'script-imports']);
            expect(plan.specs).toEqual([]);
        }
    );

    it('runs the documentation gate alone for the agent permission list it checks', () => {
        const plan = planDevelopmentValidation(['.agents\\config.json'], specs, ['ccss']);
        expect(plan.checks).toEqual(['docs']);
        expect(plan.reasons).toEqual({docs: ['.agents/config.json']});
        expect(plan.specs).toEqual([]);
    });

    it.each(['src/scripts/check-labels.ts', 'src/lib/label-check.ts'])(
        'runs the label gate when its implementation changes: %s', file => {
            const plan = planDevelopmentValidation([file], specs);
            expect(plan.checks).toEqual(['types', 'related-tests', 'labels', 'script-imports']);
            expect(plan.specs).toEqual([]);
        }
    );

    it('compares declared output contracts and conservatively routes unknown declarations', () => {
        const previous = 'class Demo implements ProblemGenerator<FirstProblem> { value = 1; }';
        expect(generatorOutputContractChanged(previous,
            'class Demo implements ProblemGenerator<FirstProblem> { value = 2; }')).toBe(false);
        expect(generatorOutputContractChanged(previous,
            'class Demo implements ProblemGenerator<SecondProblem> { value = 1; }')).toBe(true);
        expect(generatorOutputContractChanged(previous, 'class Demo { value = 1; }')).toBe(true);
        expect(generatorOutputContractChanged(null, previous)).toBe(true);
    });

    it.each(['src/lib/audit-label-dependencies.ts', 'src/scripts/audit-label-dependencies.ts', 'src/scripts/audit-label-dependencies-cli.ts'])(
        'selects the process-spawning integration test explicitly for %s', file => {
            const plan = planDevelopmentValidation([file], specs);
            const testFile = 'src/lib/audit-label-dependencies-command.it.test.ts';
            expect(plan.checks).toEqual(['types', 'related-tests', 'script-imports']);
            expect(plan.test_files).toEqual([testFile]);
            expect(plan.reasons[`test:${testFile}`]).toEqual([file]);
            expect(plan.specs).toEqual([]);
        }
    );

    it('deduplicates explicit process tests without displacing source or coverage checks', () => {
        const auditSources = ['src/scripts/audit-label-dependencies-cli.ts', 'src/scripts/audit-label-dependencies.ts'];
        const plan = planDevelopmentValidation([
            ...auditSources, 'src/generators/counting/counting-basic/generator.ts', 'vite.config.js',
        ], specs);
        const testFile = 'src/lib/audit-label-dependencies-command.it.test.ts';
        expect(plan.checks).toEqual(['types', 'related-tests', 'implementation-contracts', 'labels', 'generator-coverage', 'script-imports']);
        expect(plan.test_files).toEqual([testFile]);
        expect(plan.reasons[`test:${testFile}`]).toEqual(auditSources);
        expect(plan.reasons['related-tests']).toEqual([
            'src/generators/counting/counting-basic/generator.ts', ...auditSources, 'vite.config.js',
        ]);
    });

    it('maps root and test-relative paths quoted in tests, but not module specifiers', () => {
        const references = testPathReferences([
            {file: 'src\\lib\\command.it.test.ts', source: `
                import {helper} from './helper.ts';
                import type {Shape} from '../types/shape.ts';
                vi.mock('./mocked.ts');
                const lazy = await import('./lazy.ts');
                const entry = 'src/scripts/run.ts';
                spawnSync(cli, ["src/scripts/run.ts", \`src/lib/\${name}.ts\`]);
                await expect(graph).toMatchFileSnapshot('./fixtures/graph.json');
                writeFileSync(file, \`import {x} from './fixture-only.ts';\`);
                const escaped = '../../../outside.ts', sibling = 'src/lib/other.it.test.ts';
                const normalized = 'src/lib/../scripts/run.ts', directory = 'src/spec';
            `},
            {file: 'src/scripts/run.test.ts', source: `const self = 'src/scripts/run.ts';`},
        ]);
        expect([...references]).toEqual([
            ['src/lib/fixtures/graph.json', ['src/lib/command.it.test.ts']],
            ['src/scripts/run.ts', ['src/lib/command.it.test.ts', 'src/scripts/run.test.ts']],
        ]);
    });

    it('selects the tests that name a changed file by path, including non-source fixtures', () => {
        const golden = 'src/lib/fixtures/dataset-manifest.graph.json';
        const script = 'src/scripts/validate-docs.ts';
        const references = new Map([
            [golden, ['src/lib/dataset-manifest.test.ts']],
            [script, ['src/lib/docs-discovery.test.ts']],
            ['src/scripts/unchanged.ts', ['src/lib/unrelated.it.test.ts']],
        ]);
        const fixturePlan = planDevelopmentValidation([golden], specs, specs, [], [], references);
        expect(fixturePlan.checks).toEqual(['related-tests']);
        expect(fixturePlan.test_files).toEqual(['src/lib/dataset-manifest.test.ts']);
        expect(fixturePlan.reasons['test:src/lib/dataset-manifest.test.ts']).toEqual([golden]);

        const scriptPlan = planDevelopmentValidation([`.\\${script.replaceAll('/', '\\')}`], specs, specs, [], [], references);
        expect(scriptPlan.checks).toEqual(['types', 'related-tests', 'docs', 'script-imports']);
        expect(scriptPlan.test_files).toEqual(['src/lib/docs-discovery.test.ts']);
        expect(planDevelopmentValidation([golden], specs).checks).toEqual([]);
    });

    it('maps one view-spec edit to all matching contracts but not documentation', () => {
        const plan = planDevelopmentValidation([
            'src/visuals/views/arithmetic/active-vocabulary/spec.ts'
        ], specs, ['ccss']);

        expect(plan.checks).toEqual([
            'types',
            'related-tests',
            'generator-view-specs',
            'labels',
            'script-imports'
        ]);
        expect(plan.specs).toEqual(['ccss']);
        expect(plan.reasons.docs).toBeUndefined();
    });

    it.each(specs)('keeps a %s standard-spec edit scoped to that module', spec => {
        const plan = planDevelopmentValidation([`src/spec/${spec}/grade-4.ts`], specs, ['ccss']);
        expect(plan.checks).toEqual(['types', 'related-tests', 'script-imports']);
        expect(plan.specs).toEqual([spec]);
    });

    it('includes an explicitly changed isolated module alongside production checks', () => {
        const plan = planDevelopmentValidation(['package-lock.json', 'src/spec/fixture/targets.ts'], specs, ['ccss']);
        expect(plan.specs).toEqual(['ccss', 'fixture']);
    });

    it('does not expand a matching-library test edit into production matching', () => {
        const plan = planDevelopmentValidation(['src/lib/generation-cache.test.ts'], specs, ['ccss']);
        expect(plan.checks).toEqual(['types', 'related-tests', 'script-imports']);
        expect(plan.specs).toEqual([]);
    });

    it('runs fresh scoped coverage for a changed generator implementation', () => {
        const plan = planDevelopmentValidation(['src/generators/counting/counting-basic/generator.ts'], specs, ['ccss']);
        expect(plan.checks).toEqual(['types', 'related-tests', 'implementation-contracts', 'labels', 'generator-coverage', 'script-imports']);
        expect(plan.specs).toEqual([]);
    });

    it('schedules coverage for live generator specs, domains and shared helpers', () => {
        const directory = 'src/generators/counting/';
        const covered = ['common.ts', 'leaf/domain.ts', 'leaf/spec.ts'].map(name => directory + name);
        const removed = directory + 'retired.ts';
        const plan = planDevelopmentValidation([...covered, removed, directory + 'leaf/domain.proof.test.ts',
            directory + 'leaf/range-fixtures.ts'], specs, ['ccss'], [removed]);
        expect(plan.reasons['generator-coverage']).toEqual(covered);
    });

    it('routes a changed or uncertain generator output contract through pair and active-target checks', () => {
        const file = 'src/generators/counting/counting-basic/generator.ts';
        const plan = planDevelopmentValidation([file], specs, ['ccss'], [], [file]);
        expect(plan.checks).toEqual(['types', 'related-tests', 'implementation-contracts', 'generator-view-specs', 'labels', 'generator-coverage', 'script-imports']);
        expect(plan.specs).toEqual(['ccss']);
    });

    it('treats a removed implementation as a capability-wide structural change', () => {
        const file = 'src/generators/counting/counting-basic/generator.ts';
        const plan = planDevelopmentValidation([file], specs, ['ccss'], [file]);
        expect(plan.checks).toEqual(['types', 'related-tests', 'implementation-contracts', 'generator-view-specs', 'labels', 'script-imports']);
        expect(plan.script_import_files).toBe('all');
        expect(plan.specs).toEqual(['ccss']);
    });

    it('classifies work with a constant number of steps per changed file', () => {
        const files = Array.from({length: 100}, (_, index) => `docs/plan/change-${index}.md`);
        const plan = planDevelopmentValidation(files, specs);
        expect(plan.work).toEqual({files_classified: 100, classification_steps: 700});
        expect(plan.checks).toEqual(['docs']);
    });

    it.each([
        // Only the manifest defines scripts, so only it can diverge from the agent permission list.
        {file: 'package-lock.json', docs: []},
        {file: 'package.json', docs: ['docs' as const]},
    ])('routes the dependency change $file through all tests, matching and production-spec checks', ({file, docs}) => {
            const plan = planDevelopmentValidation([file], specs, ['ccss']);
            expect(plan.checks).toEqual(['types', 'related-tests', 'generator-view-specs', 'labels', ...docs, 'script-imports']);
            expect(plan.reasons.docs).toEqual(docs.length > 0 ? [file] : undefined);
            expect(plan.reasons['related-tests']).toEqual([file]);
            expect(plan.specs).toEqual(['ccss']);
            expect(FULL_TEST_SUITE_FILES).toContain(file);
        }
    );

    it('routes the lean Vite configuration through its CLI gates and production standards', () => {
        const file = 'vite.node.config.js';
        const plan = planDevelopmentValidation([file], specs, ['ccss']);
        expect(plan.checks).toEqual(['generator-view-specs', 'labels', 'docs', 'script-imports']);
        expect(plan.specs).toEqual(['ccss']);
        expect(plan.reasons).toEqual({
            'generator-view-specs': [file],
            labels: [file],
            docs: [file],
            'spec:*': [file],
            'script-imports': [file],
        });
    });

    it('routes the browser/test Vite configuration through tests with its causal path', () => {
        const plan = planDevelopmentValidation(['./vite.config.js'], specs, ['ccss']);
        expect(plan.checks).toEqual(['related-tests', 'script-imports']);
        expect(plan.specs).toEqual([]);
        expect(plan.reasons).toEqual({'related-tests': ['vite.config.js'], 'script-imports': ['vite.config.js']});
    });

    // matching.ts imports compatibility and model-compatibility; compatibility.ts uses the last two.
    it.each(['src/lib/spec-ownership.ts', 'src/lib/model-catalog.ts', 'src/lib/compatibility.ts',
        'src/lib/model-compatibility.ts', 'src/lib/target-policies.ts', 'src/lib/weighted-choice.ts'])(
        'keeps %s in affected module and standards gates', file => {
            const plan = planDevelopmentValidation([file], specs, ['ccss']);
            expect(plan.checks).toEqual(['types', 'related-tests', 'generator-view-specs', 'labels', 'script-imports']);
            expect(plan.specs).toEqual(['ccss']);
        });

    it.each(['src/scripts/validate-generator-view-specs.ts', 'src/lib/generator-view-spec-validation.ts'])(
        'runs the public gate when %s changes', file => {
            const plan = planDevelopmentValidation([file], specs, ['ccss']);
            expect(plan.checks).toEqual(['types', 'related-tests', 'generator-view-specs', 'script-imports']);
        });

    it('does not treat the explorer-only canonical tree as a dataset input', () => {
        const plan = planDevelopmentValidation(
            ['public/coverage/ccss-tree.json'],
            specs,
            ['ccss']
        );
        expect(plan.checks).toEqual([]);
        expect(plan.specs).toEqual([]);
    });
});
