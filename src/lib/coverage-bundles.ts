import {readCanonicalStandardsTree} from './standards-source.ts';
import {ccssHierarchy} from './ccss-hierarchy.ts';
import {readStandardsHierarchy, standardsRegistry} from './standards-registry.ts';
import {readSourceCompetencies} from './source-competencies.ts';
import {labelSetKey} from './label-set-identity.ts';
import {createCoverageRepositoryReader, type CoverageSelectionOptions} from './coverage-identity.ts';
import {publishCoverageInputObservation, resolveCurrentCoverageInputs} from './coverage-observation.ts';
import {projectCoverageData, resolveCoverageCore} from './coverage-core.ts';
import {channelSelections, type CoverageBundle} from './coverage-publication.ts';
import {resolveOntologySemanticUsage} from './external-semantics.ts';
import {
    buildCoverageManifest, buildCurrentStandardsCoverage, createCoverageMatching, selectedCoverageLeaves
} from './standards-coverage.ts';
import type {DataView, StandardsTreeData} from '../standards-explorer/types.ts';
import type {StandardsHierarchy, StandardsSelection} from '../types/standards.ts';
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

function selectedIds(hierarchy: StandardsHierarchy, {inputs: {selection}}: CoverageBundle['manifest']) {
    const expected = selectedCoverageLeaves(hierarchy, {
        grade: selection.grade ?? undefined, excludeHighSchool: selection.exclude_high_school,
        course: selection.course ?? undefined
    });
    return new Set(expected.map(leaf => leaf.id));
}

export function coverageSelectionIssues({tree, coverage, manifest}: CoverageBundle): string[] {
    const issues: string[] = [];
    if (!tree.hierarchy) return ['Missing coverage hierarchy.'];
    const ids = selectedIds(tree.hierarchy, manifest);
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

/** Re-read reviewed definitions independently of the cached projection and production deduplication. */
export async function coverageSpecIssues({coverage, manifest}: CoverageBundle, hierarchy: StandardsHierarchy) {
    const authored = await readSourceCompetencies(hierarchy);
    const issues = authored.unresolved.map(id => `Unresolved spec reference: ${id}.`);
    const byLeaf = Map.groupBy(authored.competencies, item => item.leafId);
    const packages = new Map<string, Set<string>>();
    // A definition can collect interleaved permutations. Compare occurrences without losing duplicates.
    const sortedKeys = (rows: unknown[]) => rows.map(row => JSON.stringify(row)).sort();
    const sameRows = (a: unknown[], b: unknown[]) => JSON.stringify(sortedKeys(a)) === JSON.stringify(sortedKeys(b));
    for (const id of selectedIds(hierarchy, manifest)) {
        const row = coverage.coverage[id];
        const expected = byLeaf.get(id) ?? [];
        if (!row || !row.authored || !sameRows(row.authored, expected)) {
            issues.push(`Authored dispositions, package IDs or permutations disagree with the spec for ${id}.`);
        }
        const groups = Object.groupBy(expected, item => item.disposition);
        const active = (groups.active ?? []).flatMap(item => item.permutations.map(p => p.labelKey));
        const implementation = (groups.implementation ?? []).flatMap(item =>
            item.permutations.map(p => [p.id, p.labelKey, item.packageId]));
        const ontology = (groups.ontology ?? []).map(item => [item.definition, item.packageId]);
        const excluded = (groups.beyondScope ?? []).map(item => item.definition);
        if (row && (!sameRows(row.competencies.map(labelSetKey), active)
            || !sameRows(row.implementation_todos.map(todo => [todo.id, labelSetKey(todo.labels), todo.implementation.id]), implementation)
            || !sameRows(row.ontology_todos.map(todo => [todo.title, todo.ontology.id]), ontology)
            || !sameRows(row.beyond_scope.map(todo => todo.title), excluded)
            || row.spec_covered !== (expected.length > 0)
            || row.ontology_covered !== (expected.length > 0 && !ontology.length)
            || row.fully_beyond_scope !== (excluded.length > 0 && excluded.length === expected.length)
            || row.partially_beyond_scope !== (excluded.length > 0 && excluded.length < expected.length))) {
            issues.push(`Coverage dispositions or package IDs disagree with the spec for ${id}.`);
        }
        for (const item of expected) {
            if (!item.packageId) continue;
            const key = `${item.disposition}:${item.packageId}`;
            const ids = packages.get(key) ?? new Set<string>();
            ids.add(id);
            packages.set(key, ids);
        }
    }
    const tasks = coverage.tasks.filter(task => task.implementation || task.ontology).map(task => [
        task.implementation ? 'implementation:' + task.implementation.id : 'ontology:' + task.ontology!.id,
        [...task.standards].sort()
    ]);
    if (!sameRows(tasks, [...packages].map(([key, ids]) => [key, [...ids].sort()]))) {
        issues.push('Backlog package IDs or source assignments disagree with the spec.');
    }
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
    for (const selection of await channelSelections(channel)) {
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
