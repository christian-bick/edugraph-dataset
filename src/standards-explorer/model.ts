import type {
    BacklogTask,
    Cluster,
    CourseSelection,
    CoverageData,
    Domain,
    GradesTree,
    StandardCoverage,
    StandardNode,
    TaskType,
} from './types.ts';
import {appliesToCourse, type SourceNode, type StandardsHierarchy} from '../types/standards.ts';
import {pinSnapshot} from './bundles.ts';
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
    && coverage.competencies.every((labels, i) => permutationMatched(coverage, i)
        && findReleasedSamples(releasedIndex, labels).length > 0);

export const permutationMatched = (coverage: StandardCoverage, index: number) =>
    index >= 0 && index < coverage.competencies.length
        && (coverage.matched ? coverage.matched[index] === true : coverage.dataset_covered);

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

export const getSearchCoverageKind = getCoverageKind;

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

export interface TargetCounts {
    matched: number;
    matchedInFullyCovered: number;
    total: number;
}

const emptyTargetCounts = (): TargetCounts => ({matched: 0, matchedInFullyCovered: 0, total: 0});

// Each permutation in the details panel is a target, including pending implementations.
function addLeafTargets(counts: TargetCounts, leaf: StandardCoverage) {
    let matched = 0;
    for (let i = 0; i < leaf.competencies.length; i++) {
        if (permutationMatched(leaf, i)) matched++;
    }
    counts.total += leaf.competencies.length + leaf.implementation_todos.length;
    counts.matched += matched;
    if (fullyCovered(leaf)) counts.matchedInFullyCovered += matched;
}

function overallTargets(stages: Stage[]): TargetCounts {
    const counts = emptyTargetCounts();
    for (const {targets} of stages) {
        counts.matched += targets.matched;
        counts.matchedInFullyCovered += targets.matchedInFullyCovered;
        counts.total += targets.total;
    }
    return counts;
}

export const calculateStats = (coverageData: CoverageData | null) => {
    const metadata = coverageData?.metadata;
    const counts = emptyTargetCounts();
    for (const leaf of Object.values(coverageData?.coverage ?? {})) addLeafTargets(counts, leaf);
    const {matched, total} = counts;
    return {
        coverage: `${total ? Math.round(100 * matched / total) : 0}% (${matched}/${total})`,
        missingImplementation: metadata?.missing_generator_count ?? 0,
        missingOntology: metadata?.missing_ontology_count ?? 0,
        analysisNeeded: metadata?.analysis_needed_count ?? 0,
        leafStandards: metadata?.total_leaves_scanned ?? 0,
    };
};

/** Match the snapshot's covered_count definition, including partial scope exclusions. */
export function coverageByGrade(data: Pick<CoverageData, 'coverage'> | null, grades: string[]) {
    const groups = new Map(grades.map(grade => [grade, {grade, count: 0, covered: 0, targets: emptyTargetCounts()}]));
    for (const leaf of Object.values(data?.coverage ?? {})) {
        const group = groups.get(gradeNameFromId(leaf.id));
        if (!group) continue;
        group.count++;
        addLeafTargets(group.targets, leaf);
        if (fullyCovered(leaf)) {
            group.covered++;
        }
    }
    return [...groups.values()];
}

const inScopeCovered = (leaf: StandardCoverage) =>
    leaf.dataset_covered && leaf.ontology_covered && !leaf.implementation_todos.length;
const fullyCovered = (leaf: StandardCoverage) => inScopeCovered(leaf) && !leaf.partially_beyond_scope;

export type ResultRow = Pick<SourceNode, 'id' | 'description'> & Partial<Pick<SourceNode, 'kind' | 'applicability' | 'notation'>>;

interface Section {
    id: string;
    notation: string;
    description: string;
    rows: ResultRow[];
}

interface Subject {
    id: string;
    notation: string;
    title: string;
    sections: Section[];
}

interface Stage {
    key: string;
    name: string;
    description: string;
    subjects: Subject[];
    count: number;
    covered: number;
    targets: TargetCounts;
    tasks: BacklogTask[];
}

export interface ExplorerView {
    stages: Stage[];
    tasks: BacklogTask[];
    total: number;
    covered: number;
    targets: TargetCounts;
    inScopeCovered: number;
    analysis: number;
    visible: ReadonlySet<string>;
    search: (query: string) => ResultRow[];
}

/** Use the projected rows so AHR alternatives and grade filters match the list.
 * Only scored entries have coverage records. Display parents never add to the count. */
export function stageCoverage(stage: Stage, coverage: CoverageData['coverage']) {
    let analysis = 0;
    let inScope = 0;
    const groups = stage.subjects.map(({id, notation, title, sections}) => ({
        id, notation, title, ids: sections.flatMap(section => section.rows.map(row => row.id))
    }));
    // Older CCSS trees count Modeling in High School but omit it from the domain list.
    if (stage.key === 'High School' && coverage.M && !groups.some(group => group.id === 'M')) {
        groups.push({id: 'M', notation: 'M', title: 'Modeling', ids: ['M']});
    }
    const breakdown = groups.map(({id, notation, title, ids}) => {
        let count = 0;
        let covered = 0;
        const targets = emptyTargetCounts();
        for (const leafId of ids) {
            const leaf = coverage[leafId];
            if (!leaf) continue;
            count++;
            addLeafTargets(targets, leaf);
            if (!leaf.spec_covered) analysis++;
            if (inScopeCovered(leaf)) inScope++;
            if (fullyCovered(leaf)) covered++;
        }
        return {id, notation, title, count, covered, targets};
    });
    return {total: stage.count, covered: stage.covered, targets: stage.targets, analysis, inScopeCovered: inScope, breakdown};
}

/** Schema 2/4 snapshots have no source hierarchy. Confine grade inference to those snapshots. */
export function legacyView(tree: GradesTree, map: Record<string, StandardNode>, data: CoverageData): ExplorerView {
    const stages = coverageByGrade(data, Object.keys(tree)).map(({grade, count, covered, targets}) => ({
        key: grade, name: grade, description: grade, count, covered, targets,
        tasks: filterTasks(data.tasks, grade, null),
        subjects: getDomains(tree, grade).map(domain => ({
            id: domain.id, notation: domain.id, title: domain.name.replace(domain.id + ' - ', ''),
            sections: domain.clusters.map(cluster => ({
                id: cluster.id, notation: cluster.id, description: cluster.description,
                rows: cluster.standards.flatMap(item => [item, ...item.subStandards.map(child => ({...child, kind: 'substandard' as const}))])
            }))
        }))
    }));
    return {
        stages, targets: overallTargets(stages), tasks: data.tasks, visible: new Set(Object.keys(map)),
        total: data.metadata.total_leaves_scanned, covered: data.metadata.covered_count, analysis: data.metadata.analysis_needed_count,
        inScopeCovered: Object.values(data.coverage).filter(inScopeCovered).length,
        search: query => searchStandards(map, query)
    };
}

export function sourcePath(hierarchy: StandardsHierarchy, id: string): SourceNode[] {
    const path: SourceNode[] = [];
    for (let node: SourceNode | undefined = hierarchy.nodes[id]; node; node = node.parent ? hierarchy.nodes[node.parent] : undefined) {
        path.push(node);
    }
    return path.reverse();
}

function browseSubjects(root: SourceNode, children: (node: SourceNode) => SourceNode[]): Subject[] {
    const collect = (node: SourceNode): Subject[] => {
        if (node.kind !== 'strand' && node.kind !== 'domain' && !node.scored) return children(node).flatMap(collect);
        const parts = children(node);
        // A strand can contain requirements directly, or subdivide them by topic or course level.
        // Modeling is a scored category with no children.
        const sections = node.scored || parts.some(child => child.scored) ? [node] : parts;
        return [{
            id: node.id, notation: node.notation, title: node.description,
            sections: sections.map(part => ({
                id: part.id, notation: part.notation,
                description: part.kind === 'level' ? node.description + ' · ' + part.description : part.description,
                rows: part.scored ? [part] : children(part).flatMap(item =>
                    item.kind === 'standard' ? [item, ...children(item)] : [item])
            }))
        }];
    };
    return collect(root);
}

/** Project the primary tree once per snapshot/course. Cross-links never contribute to counts. */
export function hierarchyView(hierarchy: StandardsHierarchy, data: CoverageData, course: CourseSelection | null): ExplorerView {
    const {roots, nodes} = hierarchy;
    const visible = new Set<string>();
    const leaves = new Map<string, Stage>();
    const children = (node: SourceNode) => node.children.filter(id => visible.has(id)).map(id => nodes[id]);
    let covered = 0;
    let inScope = 0;
    let analysis = 0;
    const stages = roots.map(id => {
        const root = nodes[id];
        const grade = root.kind === 'grade';
        const stage: Stage = {
            key: grade ? root.description : root.id, name: grade ? root.description : root.notation,
            description: root.description, subjects: [], count: 0, covered: 0, targets: emptyTargetCounts(), tasks: []
        };
        const visit = (item: SourceNode) => {
            if (!appliesToCourse(item.applicability, course)) return;
            for (const child of item.children) visit(nodes[child]);
            if (item.scored) {
                // A grade-limited publication still carries the complete canonical tree.
                const coverage = data.coverage[item.id];
                if (!coverage) return;
                leaves.set(item.id, stage);
                stage.count++;
                addLeafTargets(stage.targets, coverage);
                if (!coverage.spec_covered) analysis++;
                if (inScopeCovered(coverage)) inScope++;
                if (fullyCovered(coverage)) {
                    covered++;
                    stage.covered++;
                }
            } else if (!item.children.some(child => visible.has(child))) return;
            visible.add(item.id);
        };
        visit(root);
        stage.subjects = browseSubjects(root, children);
        return stage;
    });
    const tasks: BacklogTask[] = [];
    for (const task of data.tasks) {
        const standards = task.standards.filter(id => leaves.has(id));
        if (!standards.length) continue;
        const selected = projectTask(task, standards, hierarchy);
        tasks.push(selected);
        for (const stage of new Set(standards.map(id => leaves.get(id)!))) stage.tasks.push(selected);
    }
    // Keep source-map search order, including CCSS parent standards with nested children.
    const searchable = Object.values(nodes).filter(node => node.searchable && visible.has(node.id)).map(node => {
        const fields = [node.id, node.description];
        if (hierarchy.standard === 'kmk') {
            const {stage, alternative} = node.applicability;
            fields.push(stage + ' ' + node.notation, stage + ' ' + node.notation.replaceAll(' ', ''),
                node.sourceId ?? '', alternative ?? '');
        }
        return {node, text: fields.join('\n').toLowerCase()};
    });
    const search = (query: string) => {
        const text = query.toLowerCase().trim();
        return searchable.filter(entry => entry.text.includes(text)).map(entry => entry.node);
    };
    return {
        stages: leaves.size ? stages.filter(stage => stage.count > 0) : stages,
        tasks, visible, total: leaves.size, covered, targets: overallTargets(stages), inScopeCovered: inScope, analysis, search
    };
}

// Generated prose can list every source ID in a package, including excluded alternatives.
function projectTask(task: BacklogTask, standards: string[], hierarchy: StandardsHierarchy): BacklogTask {
    const cluster = hierarchy.nodes[task.cluster_id];
    if (hierarchy.standard === 'kmk' && task.type === 'ANALYSIS' && cluster) {
        const topic = cluster.kind === 'level' && cluster.parent
            ? hierarchy.nodes[cluster.parent].description + ' · ' + cluster.description
            : cluster.description;
        return {
            ...task, standards,
            title: cluster.applicability.stage + ' ' + cluster.notation + ' · ' + topic,
            description: 'Define competency mappings for ' + standards.length + (standards.length === 1 ? ' requirement.' : ' requirements.')
        };
    }
    if (standards.length === task.standards.length) return task;
    return {
        ...task, standards,
        description: task.implementation?.description ?? task.ontology?.description
            ?? 'Implement missing competencies for the selected requirements.'
    };
}

export const courseName = (course: CourseSelection | null) => course
    ? (course.level === 'basic' ? 'Basic' : 'Advanced') + ' · ' + course.a + (course.level === 'advanced' ? ' · ' + course.b : '')
    : 'All levels and alternatives';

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
    const samples = findReleasedSamplesForLabelSets(index,
        coverage.competencies.filter((_, i) => permutationMatched(coverage, i)));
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
    snapshot?: string | null,
): string => source === 'local'
    ? pinSnapshot(buildLocalAssetUrl(sample), snapshot ?? null)
    : buildHuggingFaceAssetUrl(index.dataset, sample);
