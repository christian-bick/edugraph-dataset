import {Ability, Area, Scope} from 'edugraph-ts';
import {
    buildCompatibleModulePairIndex,
    createCapabilityHashCache,
    matchTargets,
    type MatchTuple
} from './matching.ts';
import {
    loadGeneratorModelCatalog,
    loadViewModelCatalog
} from './model-catalog.ts';
import {loadSpecTodos, loadTargets} from './spec-catalog.ts';
import {indexSourceCompetencies, type StandardsCoverageSource} from './source-competencies.ts';
import {sourceLeaves} from './standards-hierarchy.ts';
import {standardsRegistry} from './standards-registry.ts';
import type {AuthoredCompetency, CourseSelection, SourceNode, StandardsHierarchy} from '../types/standards.ts';
import type {WorkCounters} from './work-counters.ts';
import {
    coverageInputKey,
    type CoverageInputIdentity
} from './coverage-identity.ts';
import {groupOntologyTodos} from './ontology-todo.ts';
import {
    assetIndexSampleMap,
    requestedLabelKey,
    type AssetIndex
} from './asset-index.ts';
import type {
    BeyondScopeEntry,
    CompetencyTarget,
    ImplementationTodo as EngineImplementationTodo,
    OntologyTodo as EngineOntologyTodo
} from '../types/ml-engine.ts';
import type {
    BacklogTask,
    CoverageData,
    CoverageManifest,
    Implementation,
    ImplementationTodo,
    NamedTodo,
    OntologyPackage,
    OntologyTodo,
    StandardCoverage,
    StandardNode,
    StandardsTreeData
} from '../standards-explorer/types.ts';

export {findStandardIdForTarget, type StandardsCoverageSource} from './source-competencies.ts';

interface CoverageFilters {
    grade?: string;
    excludeHighSchool?: boolean;
    course?: CourseSelection;
}

interface CoverageOptions extends CoverageFilters {
    standardsMap: Record<string, StandardNode>;
    hierarchy?: StandardsHierarchy;
    ontologyVersion: string;
    generatedAt?: string;
    counters?: WorkCounters;
}

export interface BuildStandardsCoverageOptions extends CoverageOptions {
    source: StandardsCoverageSource;
    resolveGenerator: (target: CompetencyTarget) => string | null;
}

export interface BuildCurrentStandardsCoverageOptions extends CoverageOptions {
    knownAssets?: AssetIndex;
    matching?: () => Promise<CoverageMatching>;
}

export interface BuildCoverageManifestOptions {
    channel: CoverageManifest['channel'];
    inputs: CoverageInputIdentity;
    generatedAt: string;
}

const isHighSchool = (id: string): boolean => {
    const first = id.split('.')[0];
    return first.startsWith('HS') || /^[NAFGS]-/.test(first);
};

const matchesGrade = (id: string, grade?: string): boolean => {
    if (!grade) return true;
    const first = id.split('.')[0];
    const normalized = grade.toLowerCase().trim();
    if (normalized === 'k' || normalized === 'kindergarten') return first === 'K';
    if (normalized === 'hs' || normalized === 'high school') return isHighSchool(id);
    return first === grade || `grade ${first}`.toLowerCase() === normalized;
};

export function selectedCoverageLeaves(
    hierarchy: StandardsHierarchy,
    {grade, excludeHighSchool, course}: CoverageFilters = {}
): SourceNode[] {
    if (hierarchy.standard === 'kmk') return sourceLeaves(hierarchy, {course});
    // Preserve the CCSS map's original scan order. Modeling has ID M but belongs to HS.
    return Object.values(hierarchy.nodes).filter(({scored, applicability: {stage}}) =>
        scored && (!excludeHighSchool || stage !== 'HS') && matchesGrade(stage, grade));
}

const leafStandards = (
    standardsMap: Record<string, StandardNode>,
    grade?: string,
    excludeHighSchool = false
): StandardNode[] => Object.values(standardsMap).filter(standard =>
    Array.isArray(standard.children)
    && standard.children.length === 0
    && (!excludeHighSchool || !isHighSchool(standard.id))
    && matchesGrade(standard.id, grade));

export function findParentClusterId(
    standardId: string,
    standardsMap: Record<string, StandardNode>
): string {
    let current = standardsMap[standardId];
    while (current && !['cluster', 'topic', 'strand'].includes(current.level.toLowerCase())) {
        if (!current.parent) break;
        current = standardsMap[current.parent];
    }
    return current?.id ?? 'Other';
}

/** Disambiguate repeated KMK strand titles in package and analysis tasks. */
function describeCluster(id: string, standardsMap: Record<string, StandardNode>) {
    const current = standardsMap[id];
    if (!current) return 'Other Math Concepts';
    const path = [current.description];
    let parent = current.parent;
    while (parent && standardsMap[parent]) {
        const node = standardsMap[parent];
        if (['strand', 'stage'].includes(node.level.toLowerCase())) path.unshift(node.description);
        parent = node.parent;
    }
    return path.join(' / ');
}

const cloneImplementation = (implementation: EngineImplementationTodo['implementation']): Implementation => ({
    id: implementation.id,
    description: implementation.description,
    generators: implementation.generators.map(module => ({...module})),
    views: implementation.views.map(module => ({...module}))
});

const cloneOntology = (ontology: EngineOntologyTodo['ontology']): OntologyPackage => ({
    id: ontology.id,
    description: ontology.description,
    changes: ontology.changes.map(change => ({
        dimension: change.dimension,
        entities: [...change.entities]
    }))
});

const buildImplementationTodo = (todo: EngineImplementationTodo): ImplementationTodo => ({
    id: todo.id,
    labels: [...todo.labels],
    explanation: todo.explanation ?? '',
    implementation: cloneImplementation(todo.implementation)
});

const buildOntologyTodo = (todo: EngineOntologyTodo): OntologyTodo => ({
    title: todo.title,
    description: todo.description,
    ontology: cloneOntology(todo.ontology)
});

const buildNamedTodo = (todo: BeyondScopeEntry): NamedTodo => ({
    title: todo.title,
    description: todo.description
});

const areas = new Set<string>(Object.values(Area));
const scopes = new Set<string>(Object.values(Scope));
const abilities = new Set<string>(Object.values(Ability));

const buildCoverageEntry = ({
    standard,
    standardsMap,
    targets,
    sourceImplementationTodos,
    sourceOntologyTodos,
    sourceBeyondScope,
    authored,
    resolveGenerator
}: {
    standard: StandardNode;
    standardsMap: Record<string, StandardNode>;
    targets: CompetencyTarget[];
    sourceImplementationTodos: EngineImplementationTodo[];
    sourceOntologyTodos: EngineOntologyTodo[];
    sourceBeyondScope: BeyondScopeEntry[];
    authored?: AuthoredCompetency[];
    resolveGenerator: BuildStandardsCoverageOptions['resolveGenerator'];
}): StandardCoverage => {
    const implementationTodos = sourceImplementationTodos.map(buildImplementationTodo);
    const ontologyTodos = sourceOntologyTodos.map(buildOntologyTodo);
    const beyondScope = sourceBeyondScope.map(buildNamedTodo);
    const competencies = targets.map(target => [...target.labels]);
    const specCovered = targets.length > 0
        || implementationTodos.length > 0
        || ontologyTodos.length > 0
        || beyondScope.length > 0;
    const fullyBeyondScope = beyondScope.length > 0
        && targets.length === 0
        && implementationTodos.length === 0
        && ontologyTodos.length === 0;
    const partiallyBeyondScope = beyondScope.length > 0 && !fullyBeyondScope;
    const labels = [...competencies.flat(), ...implementationTodos.flatMap(todo => todo.labels)];
    const uniqueLabels = [...new Set(labels)];
    const generatorModules = targets.map(resolveGenerator);
    const matchedGenerators = generatorModules.filter((module): module is string => module !== null);

    return {
        id: standard.id,
        spec_covered: specCovered,
        ontology_covered: specCovered
            && ontologyTodos.length === 0
            && (competencies.length > 0 || implementationTodos.length > 0 || beyondScope.length > 0),
        competencies,
        ...(authored && {authored, matched: generatorModules.map(module => module !== null)}),
        implementation_todos: implementationTodos,
        ontology_todos: ontologyTodos,
        beyond_scope: beyondScope,
        fully_beyond_scope: fullyBeyondScope,
        partially_beyond_scope: partiallyBeyondScope,
        matched_areas: uniqueLabels.filter(label => areas.has(label)),
        matched_scopes: uniqueLabels.filter(label => scopes.has(label)),
        matched_abilities: uniqueLabels.filter(label => abilities.has(label)),
        reasoning: specCovered ? '' : standard.level.toLowerCase() === 'requirement'
            ? 'This requirement needs competency analysis.'
            : 'Spec file not yet created for this grade.',
        suggested_task: specCovered
            ? null
            : {title: 'Analyze Standard', description: 'Domain analysis required to define target competencies.'},
        dataset_covered: targets.length > 0 && matchedGenerators.length === targets.length,
        generator_module: matchedGenerators.length > 0 ? [...new Set(matchedGenerators)].join(', ') : null,
        cluster_id: findParentClusterId(standard.id, standardsMap)
    };
};

const buildImplementationTasks = (
    todos: EngineImplementationTodo[],
    standardIdByTargetId: ReadonlyMap<string, string>,
    standardsMap: Record<string, StandardNode>
): BacklogTask[] => {
    const grouped = Map.groupBy(todos, todo => todo.implementation.id);
    return [...grouped.values()].map(targets => {
        const implementation = targets[0].implementation;
        const standards = [...new Set(targets.map(target => standardIdByTargetId.get(target.id)!))];
        const clusterIds = [...new Set(standards.map(standardId =>
            findParentClusterId(standardId, standardsMap)))];
        const details = [...new Map(targets.map(target => [
            target.id.split('~')[0],
            `- ${target.id.split('~')[0]}: ${target.explanation || 'Implement the missing generator/view path.'}`
        ])).values()];
        return {
            id: `task-implementation-${implementation.id}`,
            type: 'DATASET_ENRICHMENT' as const,
            cluster_id: clusterIds.join(', '),
            cluster_description: clusterIds
                .map(clusterId => describeCluster(clusterId, standardsMap))
                .join(' / '),
            title: implementation.id,
            description: `${implementation.description}\nTargets:\n${details.join('\n')}`,
            standards,
            implementation: cloneImplementation(implementation)
        };
    });
};

const buildOntologyTasks = (
    todos: EngineOntologyTodo[],
    standardsMap: Record<string, StandardNode>
): BacklogTask[] => groupOntologyTodos(todos).map(({ontology, todos: groupedTodos}) => {
    const standards = [...new Set(groupedTodos.map(todo => todo.standardId))];
    const clusterIds = [...new Set(standards.map(standardId =>
        findParentClusterId(standardId, standardsMap)))];
    const details = groupedTodos.map(todo =>
        `- ${todo.standardId} — ${todo.title}: ${todo.description}`);
    return {
        id: `task-ontology-${ontology.id}`,
        type: 'ONTOLOGY_EXTENSION' as const,
        cluster_id: clusterIds.join(', '),
        cluster_description: clusterIds
            .map(clusterId => describeCluster(clusterId, standardsMap))
            .join(' / '),
        title: ontology.id,
        description: `${ontology.description}\nTargets:\n${details.join('\n')}`,
        standards,
        ontology: cloneOntology(ontology)
    };
});

const buildAnalysisTasks = (
    coverage: Record<string, StandardCoverage>,
    standardsMap: Record<string, StandardNode>
): BacklogTask[] => {
    const byCluster = new Map<string, StandardCoverage[]>();
    for (const entry of Object.values(coverage)) {
        if (entry.fully_beyond_scope
            || (entry.spec_covered
                && entry.ontology_covered
                && entry.dataset_covered
                && entry.ontology_todos.length === 0
                && entry.implementation_todos.length === 0)) continue;
        const group = byCluster.get(entry.cluster_id) ?? [];
        group.push(entry);
        byCluster.set(entry.cluster_id, group);
    }

    const tasks: BacklogTask[] = [];
    for (const [clusterId, entries] of byCluster) {
        const missingGenerator = entries.filter(entry =>
            entry.spec_covered
            && entry.ontology_todos.length === 0
            && entry.implementation_todos.length === 0
            && !entry.dataset_covered);
        if (missingGenerator.length > 0) {
            tasks.push({
                id: `task-generator-${clusterId}`,
                type: 'DATASET_ENRICHMENT',
                cluster_id: clusterId,
                cluster_description: describeCluster(clusterId, standardsMap),
                title: `Generate Dataset for ${clusterId}`,
                description: `Implement/extend generators and views to cover: ${missingGenerator.map(entry => entry.id).join(', ')}. Details:\n${missingGenerator.map(entry => `- ${entry.id}: Implement generator/view for missing competencies`).join('\n')}`,
                standards: missingGenerator.map(entry => entry.id)
            });
        }

        const uncovered = entries.filter(entry => !entry.spec_covered);
        if (uncovered.length > 0) {
            tasks.push({
                id: `task-analysis-${clusterId}`,
                type: 'ANALYSIS',
                cluster_id: clusterId,
                cluster_description: describeCluster(clusterId, standardsMap),
                title: `Perform Analysis for ${clusterId}`,
                description: `Perform domain analysis and write spec file for: ${uncovered.map(entry => entry.id).join(', ')}.`,
                standards: uncovered.map(entry => entry.id)
            });
        }
    }
    return tasks;
};

export function buildStandardsCoverage({
    standardsMap,
    source,
    ontologyVersion,
    resolveGenerator,
    generatedAt = new Date().toISOString(),
    hierarchy,
    course,
    grade,
    excludeHighSchool = false,
    counters
}: BuildStandardsCoverageOptions): CoverageData {
    const leaves = hierarchy
        ? selectedCoverageLeaves(hierarchy, {grade, excludeHighSchool, course}).map(leaf => standardsMap[leaf.id])
        : leafStandards(standardsMap, grade, excludeHighSchool);
    const selected = new Set(leaves.map(node => node.id));
    const allIds = hierarchy ? sourceLeaves(hierarchy).map(node => node.id) : [...selected];
    const {competencies, unresolved, ambiguous} = indexSourceCompetencies(
        hierarchy ?? {standard: 'ccss', dimension: 'content'}, allIds, source, counters
    );

    const conflicts = new Set(ambiguous);
    const standardIdByTargetId = new Map<string, string>();
    const authoredByStandard = new Map<string, AuthoredCompetency[]>();
    for (const competency of competencies) {
        const {leafId} = competency;
        if (!selected.has(leafId)) continue;
        const permutations = competency.permutations.filter(item => !conflicts.has(item.id));
        if (competency.permutations.length && !permutations.length) continue;
        for (const item of permutations) standardIdByTargetId.set(item.id, leafId);
        const group = authoredByStandard.get(leafId) ?? [];
        group.push({...competency, permutations});
        authoredByStandard.set(leafId, group);
    }

    const byTarget = (item: CompetencyTarget) => standardIdByTargetId.get(item.id);
    const targetsByStandard = Map.groupBy(source.targets.filter(byTarget), byTarget);
    const implementationTodos = source.implementationTodos.filter(byTarget);
    const ontologyTodos = source.ontologyTodos.filter(todo => selected.has(todo.standardId));
    const implementationTodosByStandard = Map.groupBy(implementationTodos, byTarget);
    const ontologyTodosByStandard = Map.groupBy(ontologyTodos, todo => todo.standardId);
    const beyondScopeByStandard = Map.groupBy(source.beyondScope, entry => entry.standardId);

    const coverage = Object.fromEntries(leaves.map(standard => [
        standard.id,
        buildCoverageEntry({
            standard,
            standardsMap,
            authored: hierarchy ? authoredByStandard.get(standard.id) ?? [] : undefined,
            targets: targetsByStandard.get(standard.id) ?? [],
            sourceImplementationTodos: implementationTodosByStandard.get(standard.id) ?? [],
            sourceOntologyTodos: ontologyTodosByStandard.get(standard.id) ?? [],
            sourceBeyondScope: beyondScopeByStandard.get(standard.id) ?? [],
            resolveGenerator
        })
    ]));
    const entries = Object.values(coverage);

    return {
        metadata: {
            ...(hierarchy && {unresolved: unresolved.filter(id => !conflicts.has(id)), ambiguous}),
            generated_at: generatedAt,
            ontology_version: ontologyVersion,
            total_leaves_scanned: leaves.length,
            spec_covered_count: entries.filter(entry => entry.spec_covered).length,
            covered_count: entries.filter(entry =>
                entry.dataset_covered
                && entry.ontology_covered
                && !entry.partially_beyond_scope
                && entry.implementation_todos.length === 0).length,
            missing_generator_count: entries.filter(entry =>
                !entry.fully_beyond_scope
                && entry.spec_covered
                && entry.ontology_todos.length === 0
                && (entry.implementation_todos.length > 0 || !entry.dataset_covered)).length,
            missing_ontology_count: entries.filter(entry =>
                entry.spec_covered && entry.ontology_todos.length > 0).length,
            analysis_needed_count: entries.filter(entry => !entry.spec_covered).length,
            beyond_scope_count: entries.filter(entry => entry.beyond_scope.length > 0).length,
            fully_beyond_scope_count: entries.filter(entry => entry.fully_beyond_scope).length
        },
        coverage,
        tasks: [
            ...buildImplementationTasks(implementationTodos, standardIdByTargetId, standardsMap),
            ...buildOntologyTasks(ontologyTodos, standardsMap),
            ...buildAnalysisTasks(coverage, standardsMap)
        ]
    };
}

export interface CoverageMatching {
    match(target: CompetencyTarget): readonly MatchTuple[];
}

/** One compatible pair index and capability cache serve every bundle in this refresh. */
export async function createCoverageMatching(counters?: WorkCounters): Promise<CoverageMatching> {
    const [generators, views] = await Promise.all([
        loadGeneratorModelCatalog(undefined, counters),
        loadViewModelCatalog(undefined, counters)
    ]);
    const pairIndex = buildCompatibleModulePairIndex(generators, views, counters);
    const hashes = createCapabilityHashCache(counters);
    return {
        match: target => matchTargets([target], generators, views, {pairIndex, hashes, counters}).tuples
    };
}

export async function buildCurrentStandardsCoverage(
    options: BuildCurrentStandardsCoverageOptions
): Promise<CoverageData> {
    const name = standardsRegistry[options.hierarchy?.standard ?? 'ccss'].module;
    const [targets, todos] = await Promise.all([loadTargets(name), loadSpecTodos(name)]);
    const matching = targets.length ? await (options.matching?.() ?? createCoverageMatching(options.counters)) : null;
    const knownSamples = targets.length && options.knownAssets ? assetIndexSampleMap(options.knownAssets) : undefined;
    return buildStandardsCoverage({
        ...options,
        source: {targets, ...todos},
        resolveGenerator: target => {
            const tuples = matching!.match(target);
            if (!tuples.length) return null;
            // A sample may select a current path for display, but cannot create a match.
            const sample = knownSamples?.get(requestedLabelKey(target.labels))?.samples[0];
            if (sample && tuples.some(tuple =>
                tuple.generatorId === sample.generator && tuple.viewId === sample.view)) return sample.generator;
            return tuples[0].generatorId;
        }
    });
}

export function buildCoverageManifest({
    channel,
    inputs,
    generatedAt
}: BuildCoverageManifestOptions): CoverageManifest {
    return {
        schema_version: 4,
        channel,
        source_ref: inputs.repository.ref,
        source_sha: inputs.repository.sha,
        generated_at: generatedAt,
        ontology_version: inputs.ontology.version,
        core_input_key: coverageInputKey(inputs),
        inputs
    };
}

export function parseStandardsTree(value: unknown): StandardsTreeData {
    if (!value || typeof value !== 'object') throw new Error('Standards tree data must be an object.');
    const tree = value as Partial<StandardsTreeData>;
    if (!tree.tree || !tree.standardsMap) throw new Error('Standards tree data is incomplete.');
    return tree as StandardsTreeData;
}
