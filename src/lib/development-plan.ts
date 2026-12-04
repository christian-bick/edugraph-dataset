import {posix} from 'node:path';
import {radixSortUtf8} from './content-identity.ts';
import {parseGeneratorProblemType} from './type-parser.ts';
import {isScriptDirectoryFile, isScriptImportSource} from './eslint/no-script-imports.ts';
import {isGeneratorCoverageSource} from './generator-coverage.ts';

/** Unknown declarations are structural changes until proven otherwise. */
export function generatorOutputContractChanged(previousSource: string | null,
    currentSource: string | null): boolean {
    const previous = previousSource === null ? null : parseGeneratorProblemType(previousSource);
    const current = currentSource === null ? null : parseGeneratorProblemType(currentSource);
    return !previous || !current || previous !== current;
}

export const DEVELOPMENT_CHECKS = [
    'types',
    'related-tests',
    'implementation-contracts',
    'generator-view-specs',
    'labels',
    'docs',
    'generator-coverage',
    'lint'
] as const;

export type DevelopmentCheck = typeof DEVELOPMENT_CHECKS[number];

export interface DevelopmentValidationPlan {
    changed_files: string[];
    checks: DevelopmentCheck[];
    /** Tests that use a changed file by path (spawned scripts, fixtures), absent from Vitest's static graph. */
    test_files: string[];
    /** A changed destination, resolution setting or ignore rule can affect unchanged importers. */
    lint_files: 'all' | string[];
    specs: string[];
    reasons: Record<string, string[]>;
    work: {
        files_classified: number;
        classification_steps: number;
    };
}

const SOURCE_PATTERN = /^(src\/.*\.(?:ts|tsx)|(?:package|package-lock)\.json|tsconfig\.json)$/;
const GENERATOR_PATTERN = /^src\/generators\/([^/]+\/)?([^/]+)\//;
const VIEW_PATTERN = /^src\/visuals\/views\/([^/]+\/)?([^/]+)\//;
const SPEC_PATTERN = /^src\/spec\/([^/]+)(?:\/|\.ts$)/;
const DOC_PATTERN = /^(?:README\.md|AGENTS\.md|docs\/.*\.md|\.agents\/skills\/.*\.md)$/i;
const IMPLEMENTATION_SOURCE_PATTERN = /^src\/(?:generators\/|visuals\/(?:views|components|helpers)\/).*\.tsx?$/;
const MATCHING_FOUNDATION_PATTERN = /^src\/(?:types\/|lib\/(?:generation|matching|spec-|source-symbol-index|implementation-contracts|implementation-audit|module-inventory|standards-validation|label-contracts|external-semantics|type-parser|ontology|utils|module-resolver|model-catalog|model-compatibility|compatibility|target-policies|weighted-choice))/;
const TEST_FILE_PATTERN = /\.(?:it\.)?test\.(?:ts|tsx)$/;
// The documentation gate's own code, and the two files whose agreement it checks.
const DOCS_GATE_FILES: readonly string[] = [
    'src/lib/docs-validator.ts', 'src/lib/docs-discovery.ts', 'src/lib/agent-permissions.ts',
    'src/scripts/validate-docs.ts', 'src/lib/docs-validation.ts',
    '.agents/config.json', 'package.json',
];

const LINT_CONFIG = new Set([
    'src/lib/lint.ts', 'package-lock.json',
    'vite.config.js', 'vite.node.config.js'
]);

/**
 * Changes that can affect any test without being an edge in Vitest's import graph: the test
 * configuration and the installed dependencies (Vitest, React, the edugraph-ts ontology).
 */
export const FULL_TEST_SUITE_FILES: readonly string[] = ['vite.config.js', 'package.json', 'package-lock.json'];
// A quoted file path, either from the repository root (`src/...`) or relative to the test (`./`, `../`).
const QUOTED_PATH = /(['"`])((?:\.{1,2}\/|src\/)[^'"`\s$\\]*\.[A-Za-z0-9]+)\1/g;
// Module specifiers are already edges in Vitest's graph, or are erased type-only imports.
const MODULE_SPECIFIER_CONTEXT = /(?:\bfrom|\bimport|\bimport\s*\(|\brequire\s*\(|\.(?:mock|doMock|unmock|doUnmock|importActual|importMock)\s*\()\s*$/;

function normalizedFile(path: string): string {
    return path.replaceAll('\\', '/').replace(/^\.\//, '');
}

/**
 * Maps repository files to the tests that name them by path. Such tests use a file without
 * importing it (spawning a script, reading a fixture or snapshot), so Vitest's related-test
 * graph cannot select them. References to other tests and paths outside the repository are ignored.
 */
export function testPathReferences(tests: Iterable<{file: string; source: string}>): Map<string, string[]> {
    const references = new Map<string, Set<string>>();
    for (const {file, source} of tests) {
        const testFile = normalizedFile(file);
        for (const {0: quoted, 2: literal, index} of source.matchAll(QUOTED_PATH)) {
            if (MODULE_SPECIFIER_CONTEXT.test(source.slice(Math.max(0, index - 40), index))) continue;
            if (!quoted || !literal) continue;
            const target = literal.startsWith('src/')
                ? posix.normalize(literal)
                : posix.join(posix.dirname(testFile), literal);
            if (target.startsWith('../') || TEST_FILE_PATTERN.test(target)) continue;
            const tests = references.get(target);
            if (tests) tests.add(testFile);
            else references.set(target, new Set([testFile]));
        }
    }
    return new Map(radixSortUtf8([...references.keys()])
        .map(target => [target, radixSortUtf8([...references.get(target)!])]));
}

/** Maps changed roots to the smallest safe set of repository validators. */
export function planDevelopmentValidation(
    changedFiles: readonly string[],
    availableSpecs: readonly string[],
    productionSpecs: readonly string[] = availableSpecs,
    missingFiles: readonly string[] = [],
    changedGeneratorOutputTypes: readonly string[] = [],
    testReferences: ReadonlyMap<string, readonly string[]> = new Map(),
    newScriptFiles: readonly string[] = []
): DevelopmentValidationPlan {
    const files = radixSortUtf8([...new Set(changedFiles.map(normalizedFile).filter(Boolean))]);
    const checks = new Set<DevelopmentCheck>();
    const testFiles = new Set<string>();
    const specs = new Set<string>();
    const availableSpecSet = new Set(availableSpecs);
    const reasons = new Map<string, Set<string>>();
    const missingFileSet = new Set(missingFiles.map(normalizedFile));
    const changedOutputTypes = new Set(changedGeneratorOutputTypes.map(normalizedFile));
    const addedScripts = new Set(newScriptFiles.map(normalizedFile));
    let lintAllFiles = false;
    let allSpecs = false;
    let classificationSteps = 0;
    const add = (key: DevelopmentCheck | `spec:${string}` | `test:${string}`, file: string): void => {
        const values = reasons.get(key);
        if (values) values.add(file);
        else reasons.set(key, new Set([file]));
    };
    const addCheck = (check: DevelopmentCheck, file: string): void => {
        checks.add(check);
        add(check, file);
    };
    const addAllSpecs = (file: string): void => {
        allSpecs = true;
        add('spec:*', file);
    };
    const addTest = (testFile: string, file: string): void => {
        testFiles.add(testFile);
        addCheck('related-tests', file);
        add(`test:${testFile}`, file);
    };

    for (const file of files) {
        const testSource = TEST_FILE_PATTERN.test(file);
        const removed = missingFileSet.has(file);
        classificationSteps++;
        if (SOURCE_PATTERN.test(file)) {
            addCheck('types', file);
            if (file.startsWith('src/')) addCheck('related-tests', file);
        }
        if (!testSource && !file.endsWith('/spec.ts') && IMPLEMENTATION_SOURCE_PATTERN.test(file)) {
            addCheck('implementation-contracts', file);
        }

        classificationSteps++;
        const importSource = isScriptImportSource(file);
        const name = posix.basename(file);
        // Removing a candidate can expose another destination (for example a tsconfig paths fallback).
        if (LINT_CONFIG.has(file) || file.startsWith('src/lib/eslint/') || /^eslint\.config\.[cm]?[jt]s$/.test(name)
            || /^tsconfig(?:\..+)?\.json$/.test(name) || name === '.gitignore' || name === 'package.json'
            || (removed && (importSource || file.endsWith('.json')))
            || (isScriptDirectoryFile(file) && (removed || addedScripts.has(file)))) {
            lintAllFiles = true;
            addCheck('lint', file);
        } else if (importSource) {
            addCheck('lint', file);
        }

        classificationSteps++;
        const generatorModule = GENERATOR_PATTERN.test(file);
        const viewModule = VIEW_PATTERN.test(file);
        const moduleSpec = (generatorModule || viewModule) && file.endsWith('/spec.ts');
        const moduleImplementation = (generatorModule && file.endsWith('/generator.ts'))
            || (viewModule && file.endsWith('/view.tsx'));
        if (!removed && isGeneratorCoverageSource(file)) addCheck('generator-coverage', file);
        if (moduleSpec) {
            addCheck('generator-view-specs', file);
            addCheck('labels', file);
            addAllSpecs(file);
        } else if (moduleImplementation) {
            addCheck('labels', file);
            if (removed || changedOutputTypes.has(file)) {
                addCheck('generator-view-specs', file);
                addAllSpecs(file);
            }
        }

        classificationSteps++;
        const specMatch = file.match(SPEC_PATTERN);
        if (specMatch) {
            const spec = specMatch[1];
            if (availableSpecSet.has(spec)) {
                specs.add(spec);
                add(`spec:${spec}`, file);
            }
        }

        classificationSteps++;
        if ((!testSource && MATCHING_FOUNDATION_PATTERN.test(file))
            || file === 'package.json'
            || file === 'package-lock.json') {
            addCheck('generator-view-specs', file);
            addCheck('labels', file);
            addAllSpecs(file);
        }

        classificationSteps++;
        if (DOC_PATTERN.test(file) || DOCS_GATE_FILES.includes(file)) addCheck('docs', file);

        classificationSteps++;
        if (file === 'src/scripts/validate-generator-view-specs.ts'
            || file === 'src/lib/generator-view-spec-validation.ts') addCheck('generator-view-specs', file);
        if (file === 'src/scripts/check-labels.ts' || file === 'src/lib/label-check.ts') addCheck('labels', file);
        if (file === 'src/scripts/validate-implementation-contracts.ts') addCheck('implementation-contracts', file);
        if (file === 'src/scripts/validate-standards-spec.ts') addAllSpecs(file);
        if (file === 'src/lib/audit-label-dependencies.ts'
            || file === 'src/scripts/audit-label-dependencies.ts'
            || file === 'src/scripts/audit-label-dependencies-cli.ts') {
            addTest('src/lib/audit-label-dependencies-command.it.test.ts', file);
        }
        for (const testFile of testReferences.get(file) ?? []) addTest(testFile, file);
        // The lean configuration is shared by the affected CLI gates, but not tsc or Vitest.
        if (file === 'vite.node.config.js') {
            addCheck('generator-view-specs', file);
            addCheck('labels', file);
            addCheck('docs', file);
            addAllSpecs(file);
        }
        // The test configuration and installed dependencies reach every test file.
        if (FULL_TEST_SUITE_FILES.includes(file)) addCheck('related-tests', file);
    }

    const checkList = DEVELOPMENT_CHECKS.filter(check => checks.has(check));
    const specList = radixSortUtf8([...new Set(
        allSpecs ? [...productionSpecs, ...specs] : [...specs]
    )]);
    return {
        changed_files: files,
        checks: checkList,
        test_files: radixSortUtf8([...testFiles]),
        lint_files: lintAllFiles ? 'all' : [...reasons.get('lint') ?? []],
        specs: specList,
        reasons: Object.fromEntries(radixSortUtf8([...reasons.keys()])
            .map(key => [key, radixSortUtf8([...(reasons.get(key) ?? [])])])),
        work: {
            files_classified: files.length,
            classification_steps: classificationSteps
        }
    };
}
