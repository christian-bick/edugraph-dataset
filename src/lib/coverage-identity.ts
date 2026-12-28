import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {relative, resolve} from 'node:path';
import {
    type ContentDigest,
    digestFile,
    digestIdentity,
    radixSortUtf8,
    SourceContentIndex
} from './content-identity.ts';
import {findLeafModules} from './module-resolver.ts';
import {
    getProblemTypeMembershipHashFromPath,
    PROBLEM_TYPES_PATH,
    readGeneratorProblemTypeFromPath
} from './type-parser.ts';
import {canonicalStandardsIdentity} from './standards-source.ts';
import {KMK_PATH} from './kmk-source.ts';
import type {CanonicalStandardsIdentity, CourseSelection, CoverageManifest} from '../standards-explorer/types.ts';
import type {StandardKey, StandardsDimension} from '../types/standards.ts';
import {isRuntimeInertTypeSource, ModelSourceIndex} from './model-source-index.ts';
import type {WorkCounters} from './work-counters.ts';

export const COVERAGE_INPUT_SCHEMA_VERSION = 6;
export const COVERAGE_PRODUCER_EPOCH = 'standards-coverage-v6';

export interface RepositoryProvenance {
    ref: string;
    sha: string;
    content_sha256: string;
}

export interface OntologyProvenance {
    package: 'edugraph-ts';
    version: string;
    dependency: string;
    resolved: string;
    integrity: string;
}

export type CoverageSelectionIdentity = CoverageManifest['inputs']['selection'];

export interface CoverageSelectionOptions {
    standard?: StandardKey;
    dimension?: StandardsDimension;
    course?: CourseSelection | null;
    grade?: string;
    excludeHighSchool?: boolean;
    knownAssetsSha256?: string;
}

/** Observation and core keys must use the same defaults and property order. */
export function coverageSelection(options: CoverageSelectionOptions) {
    const {course} = options;
    return {
        standard: options.standard ?? 'ccss',
        dimension: options.dimension ?? 'content',
        course: course ? {level: course.level, a: course.a, b: course.b} : null,
        grade: options.grade ?? null,
        exclude_high_school: options.excludeHighSchool ?? false,
        known_assets_sha256: options.knownAssetsSha256 ?? null
    } satisfies CoverageSelectionIdentity;
}

export function coverageStandardsIdentity(projectRoot: string, standard: StandardKey): CanonicalStandardsIdentity {
    if (standard === 'ccss') return canonicalStandardsIdentity(projectRoot);
    if (standard === 'kmk') return {path: KMK_PATH, ...digestFile(resolve(projectRoot, KMK_PATH))};
    throw new Error(`Unsupported coverage standard: ${standard}.`);
}

export interface CoverageInputIdentity {
    schema_version: number;
    producer_epoch: string;
    repository: RepositoryProvenance;
    standards: CanonicalStandardsIdentity;
    ontology: OntologyProvenance & {semantic_usage_sha256: string};
    selection: CoverageSelectionIdentity;
}

export interface CoverageCoreInputIdentity {
    schema_version: number;
    producer_epoch: string;
    repository: Pick<RepositoryProvenance, 'content_sha256'>;
    standards: CanonicalStandardsIdentity;
    ontology: Pick<OntologyProvenance, 'package'> & {semantic_usage_sha256: string};
    selection: CoverageSelectionIdentity;
}

export interface CoverageRepositoryFileRecord {
    content?: ContentDigest;
    generator_problem_type?: {generator: string; sha256: string};
    problem_type_membership_sha256?: string | null;
    /** Observation guard only: a previously excluded file must remain runtime-inert. */
    runtime_inert?: true;
    /** Keep watching a deleted excluded dependency until it reappears. */
    missing?: true;
}

export interface CoverageRepositorySnapshot {
    content_sha256: string;
    files: Record<string, CoverageRepositoryFileRecord>;
}

const isTypeScript = (path: string): boolean =>
    (path.endsWith('.ts') || path.endsWith('.tsx'))
    && !path.endsWith('.test.ts')
    && !path.endsWith('.test.tsx');

/** Follow static local imports per closure so excluded type guards stay scoped to their consumers. */
function recordSources(
    projectRoot: string,
    sourceIndex: SourceContentIndex,
    files: Map<string, CoverageRepositoryFileRecord>,
    specs: readonly string[]
) {
    const modelSources = new ModelSourceIndex(projectRoot, {includeAssets: false, excludeTypeOnly: true});
    const identities = sourceIndex.identities(modelSources.dependencies(specs));
    for (const {path, sha256, bytes} of identities) {
        const record = {...files.get(path), content: {sha256, bytes}};
        delete record.runtime_inert;
        files.set(path, record);
    }
    for (const absolutePath of modelSources.excludedTypeSourcePaths) {
        const path = relative(projectRoot, absolutePath).replaceAll('\\', '/');
        if (!files.get(path)?.content) files.set(path, {...files.get(path), runtime_inert: true});
    }
    return identities;
}

function capabilitySnapshot(projectRoot: string, sourceIndex: SourceContentIndex) {
    const files = new Map<string, CoverageRepositoryFileRecord>();
    const generatorModules = findLeafModules(resolve(projectRoot, 'src', 'generators'));
    const viewModules = findLeafModules(resolve(projectRoot, 'src', 'visuals', 'views'));
    const generatorModuleById = new Map(generatorModules.map(module => [module.id, module]));
    const capabilities = recordSources(projectRoot, sourceIndex, files, [
        ...generatorModules,
        ...viewModules
    ].map(module => resolve(module.absolutePath, 'spec.ts')));
    const generatorProblemTypes = generatorModules.map(module => ({
        generator: module.id,
        problem_type: readGeneratorProblemTypeFromPath(
            resolve(module.absolutePath, 'generator.ts')
        )
    }));
    const problemsPath = resolve(projectRoot, PROBLEM_TYPES_PATH);
    const problemTypeMembership = getProblemTypeMembershipHashFromPath(problemsPath);
    const problemsExist = existsSync(problemsPath);
    const problemsInert = problemsExist && isRuntimeInertTypeSource(readFileSync(problemsPath, 'utf8'), problemsPath);
    // The parsed projection owns matching semantics. Retain bytes too if this
    // special input ever gains runtime code, even when no spec imports it.
    const problemTypeRuntimeSource = problemsExist && !problemsInert
        ? sourceIndex.identities([problemsPath])[0] : null;
    const contentSha256 = digestIdentity({
        capabilities,
        generator_problem_types: generatorProblemTypes,
        problem_type_membership_sha256: problemTypeMembership,
        problem_type_runtime_source: problemTypeRuntimeSource
    });
    for (const record of generatorProblemTypes) {
        const module = generatorModuleById.get(record.generator)!;
        const path = relative(projectRoot, resolve(module.absolutePath, 'generator.ts')).replaceAll('\\', '/');
        files.set(path, {
            ...files.get(path),
            generator_problem_type: {
                generator: record.generator,
                sha256: digestIdentity(record.problem_type)
            }
        });
    }
    files.set(PROBLEM_TYPES_PATH, {
        ...files.get(PROBLEM_TYPES_PATH),
        problem_type_membership_sha256: problemTypeMembership,
        ...(problemsInert ? {runtime_inert: true as const} : {}),
        ...(problemTypeRuntimeSource ? {content: {
            sha256: problemTypeRuntimeSource.sha256, bytes: problemTypeRuntimeSource.bytes
        }} : {})
    });
    return {files, contentSha256};
}

/** Share one lazy capability scan within a build. Start a fresh reader for the next checkout or refresh. */
export function createCoverageRepositoryReader(projectRoot: string, counters?: WorkCounters) {
    const sourceIndex = new SourceContentIndex(projectRoot);
    let shared: ReturnType<typeof capabilitySnapshot> | undefined;
    return (standard: StandardKey): CoverageRepositorySnapshot => {
        if (!shared) {
            shared = capabilitySnapshot(projectRoot, sourceIndex);
            counters?.add('coverage_repository.capability_scans');
        }
        const files = new Map(shared.files);
        const entries = sourceIndex.identities(
            [resolve(projectRoot, 'src', 'spec', standard)], {include: isTypeScript}
        );
        const targets = recordSources(projectRoot, sourceIndex, files,
            entries.map(({path}) => resolve(projectRoot, path)));
        counters?.add('coverage_repository.target_scans');
        return {
            content_sha256: digestIdentity({targets, capabilities: shared.contentSha256}),
            files: Object.fromEntries(radixSortUtf8([...files.keys()]).map(path => [path, files.get(path)!]))
        };
    };
}

export function coverageRepositorySnapshot(projectRoot: string, standard: StandardKey = 'ccss'): CoverageRepositorySnapshot {
    return createCoverageRepositoryReader(projectRoot)(standard);
}

export function coverageRepositoryDigest(projectRoot: string, standard: StandardKey = 'ccss'): string {
    return coverageRepositorySnapshot(projectRoot, standard).content_sha256;
}

export function resolveOntologyProvenance(projectRoot: string): OntologyProvenance {
    const packageJson = JSON.parse(readFileSync(resolve(projectRoot, 'package.json'), 'utf-8')) as {
        dependencies?: Record<string, string>;
    };
    const packageLock = JSON.parse(readFileSync(resolve(projectRoot, 'package-lock.json'), 'utf-8')) as {
        packages?: Record<string, {version?: string; resolved?: string; integrity?: string}>;
    };
    const dependency = packageJson.dependencies?.['edugraph-ts'];
    const installed = packageLock.packages?.['node_modules/edugraph-ts'];
    if (!dependency || !installed?.version || !installed.resolved || !installed.integrity) {
        throw new Error('Coverage requires exact edugraph-ts dependency, resolution, version, and integrity provenance.');
    }
    if (dependency !== installed.resolved) {
        throw new Error(
            `edugraph-ts dependency and lock resolution differ: ${dependency} !== ${installed.resolved}.`
        );
    }
    return {
        package: 'edugraph-ts',
        version: installed.version.startsWith('v') ? installed.version : `v${installed.version}`,
        dependency,
        resolved: installed.resolved,
        integrity: installed.integrity
    };
}

export function buildCoverageInputIdentity(options: CoverageSelectionOptions & {
    projectRoot: string;
    sourceRef: string;
    sourceSha: string;
    standards?: CanonicalStandardsIdentity;
    ontology?: OntologyProvenance;
    ontologyUsageSha256?: string;
    repositoryContentSha256?: string;
}): CoverageInputIdentity {
    const selection = coverageSelection(options);
    const standards = options.standards ?? coverageStandardsIdentity(options.projectRoot, selection.standard);
    const ontology = options.ontology ?? resolveOntologyProvenance(options.projectRoot);
    return {
        schema_version: COVERAGE_INPUT_SCHEMA_VERSION,
        producer_epoch: COVERAGE_PRODUCER_EPOCH,
        repository: {
            ref: options.sourceRef,
            sha: options.sourceSha,
            content_sha256: options.repositoryContentSha256
                ?? coverageRepositoryDigest(options.projectRoot, selection.standard)
        },
        standards,
        ontology: {
            ...ontology,
            semantic_usage_sha256: options.ontologyUsageSha256 ?? digestIdentity(ontology)
        },
        selection
    };
}

export function toCoverageCoreInputIdentity(
    identity: CoverageInputIdentity
): CoverageCoreInputIdentity {
    return {
        schema_version: identity.schema_version,
        producer_epoch: identity.producer_epoch,
        repository: {
            content_sha256: identity.repository.content_sha256
        },
        standards: identity.standards,
        ontology: {
            package: identity.ontology.package,
            semantic_usage_sha256: identity.ontology.semantic_usage_sha256
        },
        selection: identity.selection
    };
}

export function coverageCoreInputKey(identity: CoverageCoreInputIdentity): string {
    return digestIdentity(identity);
}

export function coverageInputKey(identity: CoverageInputIdentity): string {
    return coverageCoreInputKey(toCoverageCoreInputIdentity(identity));
}

export function currentGitSha(projectRoot: string): string | null {
    try {
        return execFileSync('git', ['rev-parse', 'HEAD'], {
            cwd: projectRoot,
            encoding: 'utf-8',
            stdio: ['ignore', 'pipe', 'ignore']
        }).trim().toLowerCase();
    } catch {
        return null;
    }
}

export function repositoryProvenanceIssues(
    projectRoot: string,
    provenance: RepositoryProvenance,
    expectedContentSha256?: string
): string[] {
    const issues: string[] = [];
    const expectedContent = expectedContentSha256 ?? coverageRepositoryDigest(projectRoot);
    if (provenance.content_sha256 !== expectedContent) {
        issues.push(
            `Coverage repository content digest ${provenance.content_sha256} does not match ${expectedContent}.`
        );
    }
    if (/^[a-f\d]{40}$/i.test(provenance.sha)) {
        const head = currentGitSha(projectRoot);
        if (!head) issues.push('Coverage source SHA is immutable, but the current Git HEAD cannot be verified.');
        else if (head !== provenance.sha.toLowerCase()) {
            issues.push(`Coverage source SHA ${provenance.sha} does not match current Git HEAD ${head}.`);
        }
    } else if (provenance.sha !== 'working-tree') {
        issues.push(`Coverage source SHA must be a 40-character Git SHA or "working-tree": ${provenance.sha}.`);
    }
    return issues;
}

export function coverageManifestIdentityIssues(options: {
    projectRoot: string;
    manifest: CoverageManifest;
    ontology?: OntologyProvenance;
    ontologyUsageSha256?: string;
    expectedInputs?: CoverageInputIdentity;
}): string[] {
    const {projectRoot, manifest} = options;
    const issues: string[] = [];
    if (manifest.schema_version !== 4) {
        return [`Unsupported coverage manifest schema: ${manifest.schema_version}.`];
    }
    if (!manifest.inputs || manifest.inputs.schema_version !== COVERAGE_INPUT_SCHEMA_VERSION) {
        return [`Unsupported coverage input schema: ${manifest.inputs?.schema_version ?? 'missing'}.`];
    }
    if (manifest.inputs.producer_epoch !== COVERAGE_PRODUCER_EPOCH) {
        issues.push(`Unsupported coverage producer epoch: ${manifest.inputs.producer_epoch}.`);
    }
    if (manifest.source_ref !== manifest.inputs.repository.ref
        || manifest.source_sha !== manifest.inputs.repository.sha) {
        issues.push('Coverage source_ref/source_sha do not mirror repository input provenance.');
    }
    if (manifest.ontology_version !== manifest.inputs.ontology.version) {
        issues.push('Coverage ontology_version does not mirror ontology input provenance.');
    }

    const recordedKey = coverageInputKey(manifest.inputs);
    if (manifest.core_input_key !== recordedKey) {
        issues.push(`Coverage core_input_key ${manifest.core_input_key} does not match recorded inputs ${recordedKey}.`);
    }

    const expected = options.expectedInputs ?? buildCoverageInputIdentity({
        projectRoot,
        sourceRef: manifest.source_ref,
        sourceSha: manifest.source_sha,
        ontology: options.ontology,
        ontologyUsageSha256: options.ontologyUsageSha256,
        standard: manifest.inputs.selection.standard,
        dimension: manifest.inputs.selection.dimension,
        course: manifest.inputs.selection.course,
        grade: manifest.inputs.selection.grade ?? undefined,
        excludeHighSchool: manifest.inputs.selection.exclude_high_school,
        knownAssetsSha256: manifest.inputs.selection.known_assets_sha256 ?? undefined
    });
    const expectedKey = coverageInputKey(expected);
    if (manifest.core_input_key !== expectedKey) {
        issues.push(`Coverage core_input_key ${manifest.core_input_key} does not match current inputs ${expectedKey}.`);
    }
    if (digestIdentity(manifest.inputs.standards) !== digestIdentity(expected.standards)) {
        issues.push('Coverage canonical standards identity does not match current inputs.');
    }
    if (digestIdentity(manifest.inputs.ontology) !== digestIdentity(expected.ontology)) {
        issues.push('Coverage ontology provenance or used semantics do not match current inputs.');
    }
    if (digestIdentity(manifest.inputs.selection) !== digestIdentity(expected.selection)) {
        issues.push('Coverage selection does not match current inputs.');
    }
    issues.push(...repositoryProvenanceIssues(
        projectRoot,
        manifest.inputs.repository,
        expected.repository.content_sha256
    ));
    return issues;
}
