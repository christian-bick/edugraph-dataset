import {radixSortUtf8} from './content-identity.ts';
import {parseGeneratorProblemType} from './type-parser.ts';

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
    'generator-coverage'
] as const;

export type DevelopmentCheck = typeof DEVELOPMENT_CHECKS[number];

export interface DevelopmentValidationPlan {
    changed_files: string[];
    checks: DevelopmentCheck[];
    /** Process-spawning tests whose dependencies are absent from Vitest's static graph. */
    test_files: string[];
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
const DOC_PATTERN = /^(?:README\.md|DOCS\.md|AGENTS\.md|docs\/.*\.md|\.agents\/skills\/.*\.md)$/i;
const IMPLEMENTATION_SOURCE_PATTERN = /^src\/(?:generators\/|visuals\/(?:views|components|helpers)\/).*\.tsx?$/;
const MATCHING_FOUNDATION_PATTERN = /^src\/(?:types\/|lib\/(?:generation|matching|spec-|source-symbol-index|implementation-contracts|implementation-audit|module-inventory|standards-validation|label-contracts|external-semantics|type-parser|ontology|utils|module-resolver|model-catalog))/;

function normalizedFile(path: string): string {
    return path.replaceAll('\\', '/').replace(/^\.\//, '');
}

/** Maps changed roots to the smallest safe set of repository validators. */
export function planDevelopmentValidation(
    changedFiles: readonly string[],
    availableSpecs: readonly string[],
    productionSpecs: readonly string[] = availableSpecs,
    missingFiles: readonly string[] = [],
    changedGeneratorOutputTypes: readonly string[] = []
): DevelopmentValidationPlan {
    const files = radixSortUtf8([...new Set(changedFiles.map(normalizedFile).filter(Boolean))]);
    const checks = new Set<DevelopmentCheck>();
    const testFiles = new Set<string>();
    const specs = new Set<string>();
    const availableSpecSet = new Set(availableSpecs);
    const reasons = new Map<string, Set<string>>();
    const missingFileSet = new Set(missingFiles.map(normalizedFile));
    const changedOutputTypes = new Set(changedGeneratorOutputTypes.map(normalizedFile));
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

    for (const file of files) {
        const testSource = /\.(?:it\.)?test\.(?:ts|tsx)$/.test(file);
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
        const generatorModule = GENERATOR_PATTERN.test(file);
        const viewModule = VIEW_PATTERN.test(file);
        const moduleSpec = (generatorModule || viewModule) && file.endsWith('/spec.ts');
        const moduleImplementation = (generatorModule && file.endsWith('/generator.ts'))
            || (viewModule && file.endsWith('/view.tsx'));
        if (moduleSpec) {
            addCheck('generator-view-specs', file);
            addCheck('labels', file);
            addAllSpecs(file);
        } else if (moduleImplementation) {
            addCheck('labels', file);
            if (generatorModule && !removed) addCheck('generator-coverage', file);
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
        if (DOC_PATTERN.test(file) || file === 'src/lib/docs-validator.ts'
            || file === 'src/lib/docs-discovery.ts' || file === 'src/scripts/validate-docs.ts'
            || file === 'src/scripts/docs-validation.ts') {
            addCheck('docs', file);
        }

        classificationSteps++;
        if (file === 'src/scripts/validate-generator-view-specs.ts'
            || file === 'src/scripts/generator-view-spec-validation.ts') addCheck('generator-view-specs', file);
        if (file === 'src/scripts/check-labels.ts' || file === 'src/scripts/label-check.ts') addCheck('labels', file);
        if (file === 'src/scripts/validate-implementation-contracts.ts') addCheck('implementation-contracts', file);
        if (file === 'src/scripts/validate-standards-spec.ts') addAllSpecs(file);
        if (file === 'src/scripts/audit-label-dependencies.ts'
            || file === 'src/scripts/audit-label-dependencies-cli.ts') {
            const testFile = 'src/lib/audit-label-dependencies-command.it.test.ts';
            testFiles.add(testFile);
            addCheck('related-tests', file);
            add(`test:${testFile}`, file);
        }
        // The lean configuration is shared by the affected CLI gates, but not tsc or Vitest.
        if (file === 'vite.node.config.js') {
            addCheck('generator-view-specs', file);
            addCheck('labels', file);
            addCheck('docs', file);
            addAllSpecs(file);
        }
        // The browser/test configuration controls execution across every test file.
        if (file === 'vite.config.js') addCheck('related-tests', file);
    }

    const checkList = DEVELOPMENT_CHECKS.filter(check => checks.has(check));
    const specList = radixSortUtf8([...new Set(
        allSpecs ? [...productionSpecs, ...specs] : [...specs]
    )]);
    return {
        changed_files: files,
        checks: checkList,
        test_files: radixSortUtf8([...testFiles]),
        specs: specList,
        reasons: Object.fromEntries(radixSortUtf8([...reasons.keys()])
            .map(key => [key, radixSortUtf8([...(reasons.get(key) ?? [])])])),
        work: {
            files_classified: files.length,
            classification_steps: classificationSteps
        }
    };
}
