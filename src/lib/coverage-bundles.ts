import {readCanonicalStandardsTree} from './standards-source.ts';
import {ccssHierarchy} from './ccss-hierarchy.ts';
import {readStandardsHierarchy, standardsRegistry} from './standards-registry.ts';
import {createCoverageRepositoryReader, type CoverageSelectionOptions} from './coverage-identity.ts';
import {publishCoverageInputObservation, resolveCurrentCoverageInputs} from './coverage-observation.ts';
import {projectCoverageData, resolveCoverageCore} from './coverage-core.ts';
import {channelSelections, type CoverageBundle} from './coverage-publication.ts';
import {resolveOntologySemanticUsage} from './external-semantics.ts';
import {
    buildCoverageManifest, buildCurrentStandardsCoverage, createCoverageMatching, selectedCoverageLeaves
} from './standards-coverage.ts';
import type {DataView, StandardsTreeData} from '../standards-explorer/types.ts';
import type {StandardsSelection} from '../types/standards.ts';
import type {WorkCounters} from './work-counters.ts';
import type {AssetIndex} from './asset-index.ts';

/** CCSS retains its original display tree. KMK has no synthetic grades or annual sequence. */
export function coverageTree(projectRoot: string, selection: StandardsSelection): StandardsTreeData {
    if (selection.standard === 'ccss' && selection.dimension === 'content') {
        const legacy = readCanonicalStandardsTree(projectRoot);
        return {...legacy, hierarchy: ccssHierarchy(legacy)};
    }
    const hierarchy = readStandardsHierarchy(projectRoot, selection);
    const standardsMap = Object.fromEntries(Object.values(hierarchy.nodes).map(node => [node.id, {
        id: node.id, level: node.kind, description: node.description, source: node.sourceId,
        parent: node.parent ?? '', children: node.children, aspects: [], modeling: false
    }]));
    return {tree: {}, standardsMap, hierarchy};
}

export function coverageSelectionIssues({tree, coverage, manifest}: CoverageBundle): string[] {
    const {selection} = manifest.inputs;
    const issues: string[] = [];
    if (!tree.hierarchy) return ['Missing coverage hierarchy.'];
    const expected = selectedCoverageLeaves(tree.hierarchy, {
        grade: selection.grade ?? undefined, excludeHighSchool: selection.exclude_high_school,
        course: selection.course ?? undefined
    });
    const ids = new Set(expected.map(leaf => leaf.id));
    for (const id of ids) {
        if (coverage.coverage[id]?.id !== id) issues.push(`Missing or misidentified source leaf: ${id}.`);
    }
    for (const id of Object.keys(coverage.coverage)) {
        if (!ids.has(id)) issues.push(`Unexpected source leaf: ${id}.`);
    }
    for (const id of coverage.metadata.unresolved ?? []) issues.push(`Unresolved source reference: ${id}.`);
    for (const id of coverage.metadata.ambiguous ?? []) issues.push(`Ambiguous source reference: ${id}.`);
    return issues;
}

interface CoverageRun {
    projectRoot: string;
    root: string;
    rebuildGraph?: boolean;
    counters?: WorkCounters;
    log?: (message: string) => void;
}

/** One lazy capability scan for the whole invocation. Warm observations do no catalog work. */
export function coverageInputReader(run: CoverageRun) {
    const repositoryReader = createCoverageRepositoryReader(run.projectRoot, run.counters);
    return async (options: StandardsSelection & CoverageSelectionOptions & {sourceRef: string; sourceSha: string}) => {
        const {standard} = options;
        const result = await resolveCurrentCoverageInputs({
            projectRoot: run.projectRoot, root: run.root, counters: run.counters, rebuildGraph: run.rebuildGraph,
            ...options, repositoryReader,
            ontologyUsageSha256: async () =>
                (await resolveOntologySemanticUsage(run.projectRoot, standardsRegistry[standard].module)).usage.input_sha256
        });
        run.log?.(`[Coverage observation] ${result.reused_observation ? 'HIT' : 'MISS'} ${standard}: ${result.reason}`);
        return result;
    };
}

export async function buildCoverageBundles(run: CoverageRun & {
    channel: DataView;
    sourceRef: string;
    sourceSha: string;
    generatedAt: string;
    grade?: string;
    excludeHighSchool?: boolean;
    knownAssets?: AssetIndex;
    knownAssetsSha256?: string;
}): Promise<CoverageBundle[]> {
    const {projectRoot, channel, generatedAt, root, counters, rebuildGraph, sourceRef, sourceSha} = run;
    const readInputs = coverageInputReader(run);
    let pairs: ReturnType<typeof createCoverageMatching> | undefined;
    const matching = () => pairs ??= createCoverageMatching(counters);
    const bundles: CoverageBundle[] = [];
    const observations = [];
    for (const selection of channelSelections(channel)) {
        const {standard} = selection;
        const filters = standard === 'ccss' ? {grade: run.grade, excludeHighSchool: run.excludeHighSchool} : {};
        const {inputs, observation} = await readInputs({
            ...selection, ...filters, sourceRef, sourceSha, knownAssetsSha256: run.knownAssetsSha256
        });
        const ontologyVersion = inputs.ontology.version;
        const core = await resolveCoverageCore({
            root, counters, inputs, rebuildGraph,
            build: async () => {
                const tree = coverageTree(projectRoot, selection);
                const coverage = await buildCurrentStandardsCoverage({
                    ...filters, standardsMap: tree.standardsMap, hierarchy: tree.hierarchy,
                    matching, counters, ontologyVersion, generatedAt, knownAssets: run.knownAssets
                });
                return {tree, coverage};
            }
        });
        run.log?.(`[Coverage core] ${core.reused ? 'HIT' : rebuildGraph ? 'REBUILT' : 'MISS'} ${standard} ${core.artifact.core_input_key}`);
        const bundle = {
            tree: core.artifact.tree,
            coverage: projectCoverageData(core.artifact.coverage, generatedAt, ontologyVersion),
            manifest: buildCoverageManifest({channel, inputs, generatedAt})
        };
        const issues = coverageSelectionIssues(bundle);
        if (issues.length) throw new Error(issues.join('\n'));
        observations.push(observation);
        bundles.push(bundle);
    }
    for (const observation of observations) publishCoverageInputObservation(root, observation);
    return bundles;
}
