import type {
    BacklogTask,
    Cluster,
    CoverageData,
    Domain,
    GradesTree,
    StandardCoverage,
    StandardNode,
    TaskType,
} from './types.ts';
import {
    assetIndexSampleMap,
    buildLocalAssetUrl,
    buildHuggingFaceAssetUrl,
    requestedLabelKey,
    type AssetIndex,
    type ReleasedAssetLabelSet,
    type ReleasedAssetSample,
} from '../lib/asset-index-reader.ts';

export type CoverageKind = 'analysis' | 'beyond' | 'ontology' | 'partial' | 'ready' | 'released' | 'implementation';
export type ScopeKind = 'in-scope' | 'partially-in-scope' | 'beyond-scope';
export type CoverageModuleKind = 'generator' | 'view';

export interface CoverageModule {
    kind: CoverageModuleKind;
    name: string;
}

export const gradeNameFromId = (id: string): string => {
    const first = id.split('.')[0];
    if (first === 'M' || first.startsWith('HS') || /^[NAFGS]-/.test(first)) return 'High School';
    if (first === 'K') return 'Kindergarten';
    if (/^[1-8]$/.test(first)) return `Grade ${first}`;
    return 'Other';
};

export const getDomains = (tree: GradesTree, grade: string): Domain[] => {
    const domains = new Map<string, Domain>();
    Object.values(tree[grade] ?? {}).forEach(group => {
        Object.entries(group.domains ?? {}).forEach(([domainId, domain]) => {
            if (!domains.has(domainId)) domains.set(domainId, domain);
        });
    });
    return [...domains.values()];
};

export const getClusters = (tree: GradesTree, grade: string, domainId: string | null): Cluster[] =>
    getDomains(tree, grade)
        .filter(domain => !domainId || domain.id === domainId)
        .flatMap(domain => domain.clusters ?? []);

export const hasReleasedSamplesForEveryPermutation = (
    coverage: StandardCoverage,
    releasedIndex: AssetIndex | null,
): boolean => coverage.competencies.length > 0
    && coverage.competencies.every(labels => findReleasedSamples(releasedIndex, labels).length > 0);

export const getCoverageKind = (
    coverage: StandardCoverage,
    releasedIndex: AssetIndex | null = null,
): CoverageKind => {
    if (!coverage.spec_covered) return 'analysis';
    if (coverage.fully_beyond_scope) return 'beyond';
    if (!coverage.ontology_covered || coverage.ontology_todos.length > 0) return 'ontology';
    if (coverage.dataset_covered && coverage.implementation_todos.length > 0) return 'partial';
    if (coverage.dataset_covered) {
        return hasReleasedSamplesForEveryPermutation(coverage, releasedIndex) ? 'released' : 'ready';
    }
    return 'implementation';
};

export const getSearchCoverageKind = (
    coverage: StandardCoverage,
    releasedIndex: AssetIndex | null = null,
): CoverageKind => {
    if (coverage.fully_beyond_scope) return 'beyond';
    if (coverage.dataset_covered && coverage.implementation_todos.length > 0) return 'partial';
    if (coverage.dataset_covered) {
        return hasReleasedSamplesForEveryPermutation(coverage, releasedIndex) ? 'released' : 'ready';
    }
    if (coverage.ontology_covered) return 'implementation';
    return 'ontology';
};

export const getScopeKind = (coverage: StandardCoverage): ScopeKind => {
    if (coverage.fully_beyond_scope) return 'beyond-scope';
    if (coverage.partially_beyond_scope) return 'partially-in-scope';
    return 'in-scope';
};

export const searchStandards = (
    standardsMap: Record<string, StandardNode>,
    query: string,
): StandardNode[] => {
    const normalizedQuery = query.toLowerCase().trim();
    return Object.values(standardsMap).filter(standard => {
        if (standard.level.toLowerCase() !== 'standard') return false;
        if (!normalizedQuery) return true;
        return standard.id.toLowerCase().includes(normalizedQuery)
            || standard.description.toLowerCase().includes(normalizedQuery);
    });
};

export const matchesTaskGrade = (task: BacklogTask, gradeName: string): boolean => {
    return task.standards.some(id => gradeNameFromId(id) === gradeName);
};

export const filterTasks = (
    tasks: BacklogTask[],
    grade: string,
    taskType: TaskType | null,
): BacklogTask[] => tasks.filter(task =>
    matchesTaskGrade(task, grade) && (!taskType || task.type === taskType),
);

export const calculateStats = (coverageData: CoverageData | null) => {
    const metadata = coverageData?.metadata;
    const leafCount = metadata?.total_leaves_scanned ?? 0;
    const coveredCount = metadata?.covered_count ?? 0;
    return {
        coverage: `${leafCount > 0 ? Math.round((coveredCount / leafCount) * 100) : 0}% (${coveredCount}/${leafCount})`,
        missingImplementation: metadata?.missing_generator_count ?? 0,
        missingOntology: metadata?.missing_ontology_count ?? 0,
        analysisNeeded: metadata?.analysis_needed_count ?? 0,
        leafStandards: leafCount,
    };
};

/** Match the snapshot's covered_count definition, including partial scope exclusions. */
export function coverageByGrade(data: Pick<CoverageData, 'coverage'> | null, grades: string[]) {
    const groups = new Map(grades.map(grade => [grade, {grade, count: 0, covered: 0}]));
    for (const leaf of Object.values(data?.coverage ?? {})) {
        const group = groups.get(gradeNameFromId(leaf.id));
        if (!group) continue;
        group.count++;
        if (leaf.dataset_covered && !leaf.partially_beyond_scope && !leaf.implementation_todos.length) {
            group.covered++;
        }
    }
    return [...groups.values()];
}

export const getLabelSets = (coverage: StandardCoverage): string[][] => [
    ...coverage.competencies,
    ...coverage.implementation_todos.map(todo => todo.labels),
];

export const intersectLabels = (sets: string[][]): string[] => {
    if (sets.length === 0) return [];
    return sets[0].filter(label => sets.every(set => set.includes(label)));
};

// A refreshed local snapshot can have the same revision. Key by the immutable
// response itself so old lookups can be collected once the store drops it.
const sampleLookups = new WeakMap<AssetIndex, ReadonlyMap<string, ReleasedAssetLabelSet>>();

function samplesByLabelSet(index: AssetIndex) {
    let groups = sampleLookups.get(index);
    if (!groups) {
        groups = assetIndexSampleMap(index);
        sampleLookups.set(index, groups);
    }
    return groups;
}

export const findReleasedSamples = (
    index: AssetIndex | null,
    labels: readonly string[],
): ReleasedAssetSample[] => {
    if (!index) return [];
    return samplesByLabelSet(index).get(requestedLabelKey(labels))?.samples ?? [];
};

export const findReleasedSamplesForLabelSets = (
    index: AssetIndex | null,
    labelSets: readonly (readonly string[])[],
): ReleasedAssetSample[] => {
    if (!index) return [];
    const groups = samplesByLabelSet(index);
    const samples = labelSets.flatMap(labels =>
        groups.get(requestedLabelKey(labels))?.samples ?? []);
    return [...new Map(samples.map(sample => [
        `${sample.split}\0${sample.file_name}`,
        sample,
    ])).values()];
};

export const getCoverageModules = (
    coverage: StandardCoverage,
    index: AssetIndex | null,
): CoverageModule[] => {
    const samples = findReleasedSamplesForLabelSets(index, coverage.competencies);
    const generators = [
        ...(coverage.generator_module?.split(',').map(module => module.trim()).filter(Boolean) ?? []),
        ...samples.map(sample => sample.generator),
    ];
    const views = samples.map(sample => sample.view);

    return [
        ...[...new Set(generators)].map<CoverageModule>(name => ({ kind: 'generator', name })),
        ...[...new Set(views)].map<CoverageModule>(name => ({ kind: 'view', name })),
    ];
};

export const sampleAssetUrl = (
    index: AssetIndex,
    sample: ReleasedAssetSample,
    source: 'released' | 'local' = 'released',
): string => source === 'local'
    ? buildLocalAssetUrl(sample)
    : buildHuggingFaceAssetUrl(index.dataset, sample);
