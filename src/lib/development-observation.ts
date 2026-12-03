import {existsSync, readFileSync} from 'node:fs';
import {relative, resolve} from 'node:path';
import {
    SourceContentIndex,
    digestContent,
    digestFile,
    digestIdentity,
    radixSortUtf8
} from './content-identity.ts';
import type {DependencyGraphSnapshot} from './dependency-planner.ts';
import {resolveOntologyProvenance} from './coverage-identity.ts';
import {isAssetLibraryPath} from './asset-library.ts';
import {isRuntimeInertTypeSource, ModelSourceIndex} from './model-source-index.ts';
import {getProblemTypeMembershipHash, matchedProblemTypesSource, PROBLEM_TYPES_PATH} from './type-parser.ts';
import {
    captureGitInputObservation,
    inspectGitInputObservation
} from './git-observation.ts';

export const DEVELOPMENT_OBSERVATION_SCHEMA_VERSION = 5;

export interface DevelopmentInputObservation {
    schema_version: number;
    git_head: string;
    dirty_files: string[];
    input_files: Record<string, string>;
    node_ids_by_file: Record<string, string[]>;
    /** Direct module entry files, used to load selected modules without rediscovery. */
    entry_files_by_node: Record<string, string>;
    renderer_environment: string;
    ontology_provenance_sha256: string;
    /** A runtime source node for problems.ts retains its byte identity as well. */
    track_problem_type_source_bytes: boolean;
}

/**
 * Identities of the generation/validation runtime closure, minus graph inputs.
 * Advisory only: never participates in graph or artifact identity. It is recorded
 * beside the Git observation, not inside it, so a run that cannot use Git still
 * leaves a baseline, and it is compared by hashing, so the check is always conclusive.
 */
export interface PipelineMachineryBaseline {
    sha256: string;
    input_files: Record<string, string>;
}

export interface DevelopmentObservationResult {
    clean: boolean;
    reason: string;
    candidate_files: number;
    relevant_files_checked: number;
    changed_files: string[];
    candidate_nodes: string[];
    rebuild_required?: true;
}

const normalizePath = (path: string): string => path.replaceAll('\\', '/');
const RUNTIME_INERT_SOURCE = 'runtime-inert';
const MISSING_RUNTIME_INERT_SOURCE = 'missing-runtime-inert';

function isRuntimeInertWatch(identity: string | undefined): boolean {
    return identity === RUNTIME_INERT_SOURCE || identity === MISSING_RUNTIME_INERT_SOURCE;
}

function runtimeSourceIdentity(path: string): string | null {
    if (!existsSync(path)) return null;
    const bytes = readFileSync(path);
    return isRuntimeInertTypeSource(bytes.toString('utf8'), path) ? RUNTIME_INERT_SOURCE : digestContent(bytes).sha256;
}

/** Identity of `problems.ts` from given bytes (`null` when missing); reads the file when omitted. */
function problemTypesIdentity(path: string, trackBytes: boolean,
    bytes: Buffer | null = existsSync(path) ? readFileSync(path) : null): string {
    const source = bytes?.toString('utf8');
    return digestIdentity({
        membership: source === undefined ? null : getProblemTypeMembershipHash(source),
        runtime: !bytes || source === undefined ? null
            : !trackBytes && isRuntimeInertTypeSource(source, path) ? RUNTIME_INERT_SOURCE : digestContent(bytes).sha256
    });
}

export function observedRuntimeInertFiles(observation?: DevelopmentInputObservation): string[] {
    return Object.entries(observation?.input_files ?? {})
        .filter(([, identity]) => isRuntimeInertWatch(identity)).map(([path]) => path);
}

/** The graph rebuild is full-only; a scoped command with the flag is rejected. */
export const REBUILD_HINT
    = 'run a full generation with --rebuild-graph (without --affected, --generator, --view or --training-only)';

const PIPELINE_ENTRY_FILES = [
    'src/scripts/generate-dataset-container.ts',
    'src/scripts/generate-dataset.ts',
    'src/scripts/validate-dataset.ts'
];

interface ObservationSource {
    projectRoot: string;
    specName: string;
    graph: DependencyGraphSnapshot;
    sourceIndex: SourceContentIndex;
}

/** Graph source inputs plus the authored spec files: the inputs the graph already tracks. */
function observedInputs(options: ObservationSource) {
    const extraInputs = options.sourceIndex.identities([
        specSourcePath(options.projectRoot, options.specName)
    ], {
        include: path => !path.endsWith('.test.ts') && !path.endsWith('.test.tsx')
    });
    const graphInputs = graphSourceInputs(options.graph);
    const files = new Map(Object.entries(graphInputs.hashes));
    for (const identity of extraInputs) files.set(normalizePath(identity.path), identity.sha256);
    return {files: Object.fromEntries(files), nodeIdsByFile: graphInputs.nodeIdsByFile};
}

/** Needs no Git, so every published manifest can carry a machinery baseline. */
export function capturePipelineMachinery(options: ObservationSource): PipelineMachineryBaseline {
    const graphInputs = observedInputs(options).files;
    const sources = new ModelSourceIndex(options.projectRoot, {includeAssets: false, excludeTypeOnly: true});
    const closure = sources.dependencies(
        PIPELINE_ENTRY_FILES.map(path => resolve(options.projectRoot, path))
    );
    const files = new Map(options.sourceIndex.identities(closure)
        .filter(file => !(normalizePath(file.path) in graphInputs))
        .map(file => [normalizePath(file.path), file.sha256]));
    for (const path of sources.excludedTypeSourcePaths) {
        const key = normalizePath(relative(options.projectRoot, path));
        if (!(key in graphInputs) && !files.has(key)) files.set(key, RUNTIME_INERT_SOURCE);
    }
    const inputFiles = Object.fromEntries(radixSortUtf8([...files.keys()]).map(path => [path, files.get(path)!]));
    return {sha256: digestIdentity(inputFiles), input_files: inputFiles};
}

/**
 * Compares every recorded machinery file with its current identity. A deleted file
 * counts as changed, and a newly imported file is reached through its changed importer.
 */
export function inspectPipelineMachinery(
    projectRoot: string,
    previous: PipelineMachineryBaseline | null | undefined
): {status: 'missing'} | {status: 'changed' | 'unchanged'; changed_files: string[]} {
    if (!previous || previous.sha256 !== digestIdentity(previous.input_files)) return {status: 'missing'};
    const changed = Object.entries(previous.input_files).filter(([path, identity]) => {
        const absolutePath = resolve(projectRoot, path);
        if (!existsSync(absolutePath)) return true;
        return (identity === RUNTIME_INERT_SOURCE ? runtimeSourceIdentity(absolutePath)
            : digestFile(absolutePath).sha256) !== identity;
    }).map(([path]) => path);
    return {status: changed.length > 0 ? 'changed' : 'unchanged', changed_files: radixSortUtf8(changed)};
}

/** Stop shortcut callers before they can accept stale matching or refresh its baseline. */
export function assertDevelopmentGraphReusable(observation: DevelopmentObservationResult): void {
    if (observation.rebuild_required) throw new Error(observation.reason);
}

function isPotentialNewInput(path: string, specName: string): boolean {
    if (path.endsWith('.test.ts') || path.endsWith('.test.tsx')) return false;
    if (path === `src/spec/${specName}.ts` || path.startsWith(`src/spec/${specName}/`)) {
        return path.endsWith('.ts');
    }
    if (path.startsWith('src/generators/')) {
        return /\.(?:cjs|js|json|mjs|ts|tsx)$/.test(path);
    }
    if (path.startsWith('src/visuals/views/')) {
        return /\.(?:cjs|css|js|json|md|mjs|ts|tsx)$/.test(path);
    }
    return isAssetLibraryPath(path);
}

function graphSourceInputs(graph: DependencyGraphSnapshot): {
    hashes: Record<string, string>;
    nodeIdsByFile: Record<string, string[]>;
} {
    const files = new Map<string, string>();
    const nodesBySource = new Map<string, string[]>();
    for (const node of Object.values(graph.nodes)) {
        for (const dependency of node.dependencies) {
            if (!dependency.startsWith('source:')) continue;
            const nodes = nodesBySource.get(dependency);
            if (nodes) nodes.push(node.id);
            else nodesBySource.set(dependency, [node.id]);
        }
    }
    for (const node of Object.values(graph.nodes)) {
        if (node.kind !== 'source-file' || node.output?.bytes === undefined) continue;
        const path = node.id.slice('source:'.length);
        files.set(normalizePath(path), node.input_hash);
    }
    const paths = radixSortUtf8([...files.keys()]);
    return {
        hashes: Object.fromEntries(paths.map(path => [path, files.get(path)!])),
        nodeIdsByFile: Object.fromEntries(paths.map(path => [
            path,
            radixSortUtf8([...(nodesBySource.get(`source:${path}`) ?? [])])
        ]))
    };
}

const ontologyProvenanceHash = (projectRoot: string): string =>
    digestIdentity(resolveOntologyProvenance(projectRoot));

function specSourcePath(projectRoot: string, specName: string): string {
    const directory = resolve(projectRoot, 'src', 'spec', specName);
    return existsSync(directory) ? directory : `${directory}.ts`;
}

/**
 * Captures a conservative acceleration index for development. The dependency
 * graph remains authoritative; Git is used only to discover which recorded
 * input bytes may need to be compared on the next affected run.
 */
export function captureDevelopmentInputObservation(options: {
    projectRoot: string;
    specName: string;
    graph: DependencyGraphSnapshot;
    sourceIndex: SourceContentIndex;
    rendererEnvironment: string;
    entryFilesByNode?: Readonly<Record<string, string>>;
    runtimeInertSourcePaths?: readonly string[];
    /**
     * The `problems.ts` bytes that matching used (`null`: missing). Defaults to the bytes this
     * process parsed for matching, so an edit during the run reaches the next observation.
     */
    problemTypesSource?: Buffer | null;
}): DevelopmentInputObservation | null {
    try {
        const inputs = observedInputs(options);
        for (const path of options.runtimeInertSourcePaths ?? []) {
            const absolutePath = resolve(options.projectRoot, path);
            const key = normalizePath(relative(options.projectRoot, absolutePath));
            if (key !== PROBLEM_TYPES_PATH && !(key in inputs.files)) {
                inputs.files[key] = existsSync(absolutePath) ? RUNTIME_INERT_SOURCE : MISSING_RUNTIME_INERT_SOURCE;
            }
        }
        const trackProblemTypeSourceBytes = PROBLEM_TYPES_PATH in inputs.files;
        const problemTypesPath = resolve(options.projectRoot, PROBLEM_TYPES_PATH);
        const matchedSource = options.problemTypesSource !== undefined
            ? options.problemTypesSource : matchedProblemTypesSource(problemTypesPath);
        inputs.files[PROBLEM_TYPES_PATH] = matchedSource === undefined
            ? problemTypesIdentity(problemTypesPath, trackProblemTypeSourceBytes)
            : problemTypesIdentity(problemTypesPath, trackProblemTypeSourceBytes, matchedSource);
        const workspace = captureGitInputObservation(options.projectRoot, inputs.files);
        if (!workspace) return null;
        return {
            schema_version: DEVELOPMENT_OBSERVATION_SCHEMA_VERSION,
            ...workspace,
            node_ids_by_file: inputs.nodeIdsByFile,
            entry_files_by_node: Object.fromEntries(radixSortUtf8(Object.keys(
                options.entryFilesByNode ?? {}
            )).map(nodeId => [
                nodeId,
                normalizePath(options.entryFilesByNode![nodeId])
            ])),
            renderer_environment: options.rendererEnvironment,
            ontology_provenance_sha256: ontologyProvenanceHash(options.projectRoot),
            track_problem_type_source_bytes: trackProblemTypeSourceBytes
        };
    } catch {
        return null;
    }
}

/**
 * Proves an exact development no-op from a prior observation. Any unsupported,
 * ambiguous, or ignored graph input returns a conservative miss. Changed pipeline
 * machinery, or a missing machinery baseline, is the only result that requires a
 * rebuild: normal planning would reuse matching and record the change as accepted.
 */
export function inspectDevelopmentInputObservation(options: {
    projectRoot: string;
    specName: string;
    previous: DevelopmentInputObservation | null | undefined;
    previousMachinery: PipelineMachineryBaseline | null | undefined;
    rendererEnvironment: string;
}): DevelopmentObservationResult {
    const previous = options.previous;
    const miss = (
        reason: string,
        candidateFiles = 0,
        checked = 0,
        changedFiles: string[] = [],
        candidateNodes: string[] = []
    ): DevelopmentObservationResult => ({
        clean: false,
        reason,
        candidate_files: candidateFiles,
        relevant_files_checked: checked,
        changed_files: changedFiles,
        candidate_nodes: candidateNodes
    });
    // Machinery comes first and needs no Git, so neither a missing observation nor
    // an ambiguous authored root can let a run accept a machinery change.
    const machinery = inspectPipelineMachinery(options.projectRoot, options.previousMachinery);
    if (machinery.status === 'missing') {
        return {
            ...miss(`pipeline machinery baseline is missing or invalid; ${REBUILD_HINT}`),
            rebuild_required: true
        };
    }
    if (machinery.status === 'changed') {
        return {
            ...miss(
                `pipeline machinery changed: ${machinery.changed_files.join(', ')}; ${REBUILD_HINT}`,
                0,
                Object.keys(options.previousMachinery!.input_files).length,
                machinery.changed_files
            ),
            rebuild_required: true
        };
    }

    // A missing observation cannot prove anything; normal graph planning stays correct.
    if (!previous || previous.schema_version !== DEVELOPMENT_OBSERVATION_SCHEMA_VERSION) {
        return miss('development observation is missing or unsupported');
    }
    if (previous.ontology_provenance_sha256 !== ontologyProvenanceHash(options.projectRoot)) {
        return miss('ontology provenance changed; authoritative graph reconstruction required');
    }
    if (previous.renderer_environment !== options.rendererEnvironment) {
        return miss('renderer environment changed');
    }

    const inspection = inspectGitInputObservation({
        projectRoot: options.projectRoot,
        previous,
        potentialRoots: [
            `src/spec/${options.specName}`,
            `src/spec/${options.specName}.ts`,
            'src/generators',
            'src/visuals/views',
            'public/icons',
            PROBLEM_TYPES_PATH,
            ...observedRuntimeInertFiles(previous)
        ],
        isPotentialInput: path => isPotentialNewInput(path, options.specName),
        isIgnoredInput: path => path in previous.input_files || isPotentialNewInput(path, options.specName),
        currentIdentity: (absolutePath, path) => {
            if (path === PROBLEM_TYPES_PATH) return problemTypesIdentity(absolutePath, previous.track_problem_type_source_bytes);
            if (isRuntimeInertWatch(previous.input_files[path])) {
                return runtimeSourceIdentity(absolutePath) ?? MISSING_RUNTIME_INERT_SOURCE;
            }
            return existsSync(absolutePath) ? digestFile(absolutePath).sha256 : null;
        },
        inputName: 'graph input'
    });
    const candidateNodes = new Set(inspection.changed_files.flatMap(path =>
        previous.node_ids_by_file[path] ?? []));
    return {
        ...inspection,
        candidate_nodes: radixSortUtf8([...candidateNodes])
    };
}
