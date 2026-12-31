import { describe, expect, it, vi } from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {CoverageBadges} from './Badges.tsx';
import * as store from './store.ts';
import {fileURLToPath} from 'node:url';
import {readCanonicalStandardsTree} from '../lib/standards-source.ts';
import {ccssHierarchy} from '../lib/ccss-hierarchy.ts';
import {kmkHierarchy, readKmkSource} from '../lib/kmk-source.ts';
import {sourceLeaves} from '../lib/standards-hierarchy.ts';
import type {CourseSelection, StandardsHierarchy} from '../types/standards.ts';
import {
    calculateStats,
    courseName,
    coverageByGrade,
    filterTasks,
    findReleasedSamples,
    findReleasedSamplesForLabelSets,
    getClusters,
    getCoverageKind,
    getCoverageModules,
    getDomains,
    getSearchCoverageKind,
    hasReleasedSamplesForEveryPermutation,
    getScopeKind,
    gradeNameFromId,
    hierarchyView,
    intersectLabels,
    legacyView,
    matchesTaskGrade,
    permutationMatched,
    sampleAssetUrl,
    searchStandards,
    sourcePath,
    stageCoverage,
} from './model.ts';
import type {
    BacklogTask,
    CoverageData,
    Domain,
    GradesTree,
    StandardCoverage,
    StandardNode,
} from './types.ts';
import type { AssetIndex } from '../lib/asset-index-reader.ts';

const createCoverage = (overrides: Partial<StandardCoverage> = {}): StandardCoverage => ({
    id: 'K.CC.A.1',
    spec_covered: true,
    ontology_covered: true,
    competencies: [],
    implementation_todos: [],
    ontology_todos: [],
    beyond_scope: [],
    fully_beyond_scope: false,
    partially_beyond_scope: false,
    matched_areas: [],
    matched_scopes: [],
    matched_abilities: [],
    reasoning: '',
    suggested_task: null,
    dataset_covered: false,
    generator_module: null,
    cluster_id: 'K.CC.A',
    ...overrides,
});

const releasedIndex: AssetIndex = {
    schema_version: 1,
    generated_at: 'fixed',
    dataset: { repository: 'owner/dataset', revision: 'v1' },
    label_sets: [{
        requested_labels: ['Area'],
        samples: [{
            split: 'train',
            file_name: 'sample.png',
            generator: 'generator',
            view: 'view',
            mode: 'question',
        }],
    }],
};

const createTask = (standards: string[], type: BacklogTask['type'] = 'ANALYSIS'): BacklogTask => ({
    id: `task-${standards[0]}`,
    type,
    cluster_id: standards[0],
    cluster_description: 'Cluster',
    title: 'Task',
    description: 'Description',
    standards,
});

const pendingImplementationTodo = {
    id: 'K.CC.A.1-pending',
    labels: ['Pending'],
    explanation: 'Pending implementation',
    implementation: {
        id: 'pending-implementation',
        description: 'Pending implementation',
        generators: [],
        views: [],
    },
};

describe('standards explorer model', () => {
    it('maps standard prefixes to explorer grade names', () => {
        expect(gradeNameFromId('K.CC.A.1')).toBe('Kindergarten');
        expect(gradeNameFromId('4.NF.A.1')).toBe('Grade 4');
        expect(gradeNameFromId('HSN-RN.A.1')).toBe('High School');
        expect(gradeNameFromId('N-RN.A.1')).toBe('High School');
        expect(gradeNameFromId('OTHER')).toBe('Other');
    });

    it('flattens grade domains without duplicating domain ids', () => {
        const firstDomain: Domain = { id: 'K.CC', name: 'Counting', clusters: [] };
        const secondDomain: Domain = { id: 'K.G', name: 'Geometry', clusters: [] };
        const tree: GradesTree = {
            Kindergarten: {
                First: { description: '', domains: { 'K.CC': firstDomain } },
                Second: { description: '', domains: { 'K.CC': firstDomain, 'K.G': secondDomain } },
            },
        };

        expect(getDomains(tree, 'Kindergarten')).toEqual([firstDomain, secondDomain]);
        expect(getDomains(tree, 'Grade 8')).toEqual([]);
    });

    it('filters flattened clusters by domain', () => {
        const tree: GradesTree = {
            Kindergarten: {
                Group: {
                    description: '',
                    domains: {
                        'K.CC': { id: 'K.CC', name: '', clusters: [{ id: 'K.CC.A', description: '', cluster_type: 'major', standards: [] }] },
                        'K.G': { id: 'K.G', name: '', clusters: [{ id: 'K.G.A', description: '', cluster_type: 'major', standards: [] }] },
                    },
                },
            },
        };

        expect(getClusters(tree, 'Kindergarten', null).map(cluster => cluster.id)).toEqual(['K.CC.A', 'K.G.A']);
        expect(getClusters(tree, 'Kindergarten', 'K.G').map(cluster => cluster.id)).toEqual(['K.G.A']);
    });

    it('distinguishes ready content from fully released permutations', () => {
        expect(getCoverageKind(createCoverage({ spec_covered: false }))).toBe('analysis');
        expect(getCoverageKind(createCoverage({ fully_beyond_scope: true }))).toBe('beyond');
        expect(getCoverageKind(createCoverage({ ontology_covered: false }))).toBe('ontology');
        expect(getCoverageKind(createCoverage({
            dataset_covered: true,
            partially_beyond_scope: true,
            competencies: [['Area']],
        }), releasedIndex)).toBe('released');
        expect(getCoverageKind(createCoverage({
            dataset_covered: true,
            implementation_todos: [pendingImplementationTodo],
        }))).toBe('partial');
        expect(getCoverageKind(createCoverage({
            dataset_covered: true,
            competencies: [['Area'], ['Missing']],
        }), releasedIndex)).toBe('ready');
        expect(getCoverageKind(createCoverage({ dataset_covered: true }))).toBe('ready');
        expect(getCoverageKind(createCoverage())).toBe('implementation');
        expect(hasReleasedSamplesForEveryPermutation(createCoverage({
            competencies: [['Area']],
            dataset_covered: true,
        }), releasedIndex)).toBe(true);
    });

    it('shows shared evidence without advertising a KMK release in Preview', () => {
        const state: ReturnType<typeof store.useExplorerStore.getState> = {
            ...store.useExplorerStore.getInitialState(), standard: 'kmk', dataView: 'preview',
            assetSource: 'released', assetIndexSource: 'released', assetIndex: releasedIndex,
        };
        using hook = vi.spyOn(store, 'useExplorerStore');
        hook.mockImplementation(select => select(state));
        const badge = (competencies: string[][], search = false) => renderToStaticMarkup(createElement(CoverageBadges, {
            coverage: createCoverage({
                id: state.standard === 'kmk' ? 'KMK.P22.i1.d2a' : 'K.CC.A.1', dataset_covered: true, competencies,
            }),
            search,
        }));

        for (const search of [false, true]) {
            const shared = badge([['Area']], search);
            expect(shared).toContain('Samples found');
            expect(shared).not.toContain('Released');
            expect(badge([['Area'], ['Missing']], search)).toContain('Ready');
        }
        state.standard = 'ccss';
        expect(badge([['Area']])).toContain('Released');
    });

    it('uses the same partial implementation status in search results', () => {
        expect(getSearchCoverageKind(createCoverage({spec_covered: false, ontology_covered: false}))).toBe('analysis');
        expect(getSearchCoverageKind(createCoverage({dataset_covered: true, ontology_covered: false}))).toBe('ontology');
        expect(getSearchCoverageKind(createCoverage({ fully_beyond_scope: true }))).toBe('beyond');
        expect(getSearchCoverageKind(createCoverage({
            dataset_covered: true,
            partially_beyond_scope: true,
            competencies: [['Area']],
        }), releasedIndex)).toBe('released');
        expect(getSearchCoverageKind(createCoverage({
            dataset_covered: true,
            implementation_todos: [pendingImplementationTodo],
        }))).toBe('partial');
        expect(getSearchCoverageKind(createCoverage({ dataset_covered: true }))).toBe('ready');
        expect(getSearchCoverageKind(createCoverage({ ontology_covered: true }))).toBe('implementation');
        expect(getSearchCoverageKind(createCoverage({ ontology_covered: false }))).toBe('ontology');
    });

    it('tracks scope independently from implementation coverage', () => {
        expect(getScopeKind(createCoverage())).toBe('in-scope');
        expect(getScopeKind(createCoverage({ partially_beyond_scope: true }))).toBe('partially-in-scope');
        expect(getScopeKind(createCoverage({
            fully_beyond_scope: true,
            partially_beyond_scope: true,
        }))).toBe('beyond-scope');

        const mixedCoverage = createCoverage({
            dataset_covered: true,
            partially_beyond_scope: true,
            implementation_todos: [pendingImplementationTodo],
        });
        expect(getCoverageKind(mixedCoverage)).toBe('partial');
        expect(getScopeKind(mixedCoverage)).toBe('partially-in-scope');
    });

    it('searches only standard-level nodes by id or description', () => {
        const standards: Record<string, StandardNode> = {
            'K.CC.A.1': { id: 'K.CC.A.1', description: 'Count by tens', level: 'Standard', aspects: [], modeling: false },
            '1.NBT.A.1': { id: '1.NBT.A.1', description: 'Place value', level: 'Standard', aspects: [], modeling: false },
            'K.CC.A': { id: 'K.CC.A', description: 'Count sequence', level: 'Cluster', aspects: [], modeling: false },
        };

        expect(searchStandards(standards, 'tens').map(standard => standard.id)).toEqual(['K.CC.A.1']);
        expect(searchStandards(standards, '1.nbt').map(standard => standard.id)).toEqual(['1.NBT.A.1']);
    });

    it('matches and filters backlog tasks by grade and task type', () => {
        const tasks = [
            createTask(['K.CC.A.1']),
            createTask(['2.OA.A.1']),
            createTask(['N-RN.A.1'], 'ONTOLOGY_EXTENSION'),
        ];

        expect(matchesTaskGrade(tasks[0], 'Kindergarten')).toBe(true);
        expect(matchesTaskGrade(tasks[2], 'High School')).toBe(true);
        expect(matchesTaskGrade(createTask(['M']), 'High School')).toBe(true);
        expect(filterTasks(tasks, 'Grade 2', null)).toEqual([tasks[1]]);
        expect(filterTasks(tasks, 'High School', 'ANALYSIS')).toEqual([]);
    });

    it('summarizes fully covered leaves in navigation order and includes High School Modeling', () => {
        const data = {coverage: {
            K: createCoverage({dataset_covered: true, competencies: [['A'], ['B']]}),
            partial: createCoverage({id: 'K.CC.B.4b', dataset_covered: true, competencies: [['A']], partially_beyond_scope: true}),
            todo: createCoverage({id: 'K.CC.B.4c', dataset_covered: true, competencies: [['C']], implementation_todos: [pendingImplementationTodo]}),
            M: createCoverage({id: 'M', competencies: [['D']]}),
        }};
        expect(coverageByGrade(data, ['Kindergarten', 'Grade 1', 'High School'])).toEqual([
            {grade: 'Kindergarten', count: 3, covered: 1, targets: {matched: 4, matchedInFullyCovered: 2, total: 5}},
            {grade: 'Grade 1', count: 0, covered: 0, targets: {matched: 0, matchedInFullyCovered: 0, total: 0}},
            {grade: 'High School', count: 1, covered: 0, targets: {matched: 0, matchedInFullyCovered: 0, total: 1}},
        ]);
    });

    it('calculates display statistics from individual target matches and pending implementations', () => {
        const coverageData: CoverageData = {
            tasks: [],
            coverage: {
                partial: createCoverage({
                    competencies: [['A'], ['B'], ['C']], matched: [true, false, true],
                    implementation_todos: [pendingImplementationTodo],
                }),
            },
            metadata: {
                generated_at: 'fixed',
                ontology_version: 'test',
                spec_covered_count: 47,
                beyond_scope_count: 0,
                fully_beyond_scope_count: 0,
                total_leaves_scanned: 467,
                covered_count: 46,
                missing_generator_count: 2,
                missing_ontology_count: 3,
                analysis_needed_count: 420,
            },
        };

        expect(calculateStats(coverageData)).toEqual({
            coverage: '50% (2/4)',
            missingImplementation: 2,
            missingOntology: 3,
            analysisNeeded: 420,
            leafStandards: 467,
        });
        expect(calculateStats(null).coverage).toBe('0% (0/0)');
    });

    it('finds common labels', () => {
        expect(intersectLabels([['Area', 'Scope A'], ['Area', 'Scope B']])).toEqual(['Area']);
        expect(intersectLabels([])).toEqual([]);
    });

    it('finds only exact released label-set matches and constructs their URL', () => {
        const index: AssetIndex = {
            schema_version: 1,
            generated_at: 'fixed',
            dataset: { repository: 'owner/dataset', revision: 'v1' },
            label_sets: [{
                requested_labels: ['Area', 'Scope'],
                samples: [{
                    split: 'train',
                    file_name: 'module/image.png',
                    generator: 'generator',
                    view: 'view',
                    mode: 'question',
                }],
            }],
        };

        const samples = findReleasedSamples(index, ['Scope', 'Area']);
        expect(samples).toHaveLength(1);
        expect(findReleasedSamples(index, ['Area'])).toEqual([]);
        expect(findReleasedSamples(null, ['Area', 'Scope'])).toEqual([]);
        expect(sampleAssetUrl(index, samples[0])).toBe(
            'https://huggingface.co/datasets/owner/dataset/resolve/v1/train/module/image.png',
        );
        expect(sampleAssetUrl(index, samples[0], 'local')).toBe(
            '/dataset/local/train/module/image.png',
        );
        expect(getCoverageModules(createCoverage({
            competencies: [['Area', 'Scope']],
            dataset_covered: true,
            generator_module: 'generator, fallback-generator',
        }), index)).toEqual([
            { kind: 'generator', name: 'generator' },
            { kind: 'generator', name: 'fallback-generator' },
            { kind: 'view', name: 'view' },
        ]);
        expect(getCoverageModules(createCoverage({ generator_module: 'first, second' }), null)).toEqual([
            { kind: 'generator', name: 'first' },
            { kind: 'generator', name: 'second' },
        ]);
    });

    it('never counts a label coincidence for an unmatched permutation or pending TODO', () => {
        const coverage = createCoverage({competencies: [['Area']], matched: [false], dataset_covered: true});
        expect(getCoverageModules(coverage, releasedIndex)).toEqual([]);
        expect(hasReleasedSamplesForEveryPermutation(coverage, releasedIndex)).toBe(false);
        expect(hasReleasedSamplesForEveryPermutation({...coverage, dataset_covered: false, matched: undefined}, releasedIndex)).toBe(false);
        expect(permutationMatched({...coverage, matched: undefined}, 0)).toBe(true);
        expect(permutationMatched({...coverage, matched: undefined}, 1)).toBe(false);
        expect(permutationMatched({...coverage, matched: undefined, dataset_covered: false}, 0)).toBe(false);
        expect(permutationMatched({...coverage, matched: [true], dataset_covered: false}, 0)).toBe(true);
        const sample = releasedIndex.label_sets[0].samples[0];
        expect(sampleAssetUrl(releasedIndex, sample, 'local', 'new snapshot'))
            .toBe('/dataset/local/train/sample.png?snapshot=new%20snapshot');
        expect(sampleAssetUrl(releasedIndex, sample, 'released', 'new snapshot')).not.toContain('snapshot=');
    });

    it('indexes an immutable response once across cards and details, even with unrelated groups', () => {
        let reads = 0;
        const groups = [
            ...releasedIndex.label_sets,
            ...Array.from({ length: 10_000 }, (_, i) => ({requested_labels: [String(i)], samples: []})),
        ];
        const index = { ...releasedIndex, get label_sets() { reads++; return groups; } };
        const coverage = createCoverage({dataset_covered: true, competencies: [['Area']]});
        expect(getCoverageKind(coverage, index)).toBe('released');
        expect(getSearchCoverageKind(coverage, index)).toBe('released');
        expect(getCoverageModules(coverage, index)).toHaveLength(2);
        const replacement = { ...releasedIndex, label_sets: [{requested_labels: ['Area'], samples: []}] };
        expect(getCoverageKind(coverage, replacement)).toBe('ready');
        expect(findReleasedSamples(index, ['Area'])).toEqual(groups[0].samples);
        expect(reads).toBe(1);
    });

    it('aggregates label-set samples in order without duplicate released files', () => {
        const first = {
            split: 'train' as const,
            file_name: 'first.png',
            generator: 'generator',
            view: 'view',
            mode: 'question' as const,
        };
        const second = { ...first, split: 'validation' as const, file_name: 'second.png' };
        const index: AssetIndex = {
            schema_version: 1,
            generated_at: 'fixed',
            dataset: { repository: 'owner/dataset', revision: 'v1' },
            label_sets: [
                { requested_labels: ['First'], samples: [first] },
                { requested_labels: ['Second'], samples: [first, second] },
            ],
        };

        expect(findReleasedSamplesForLabelSets(index, [['First'], ['Second']]))
            .toEqual([first, second]);
        expect(findReleasedSamplesForLabelSets(null, [['First']])).toEqual([]);
    });
});

describe('projecting a standards hierarchy for the explorer', () => {
    const root = fileURLToPath(new URL('../..', import.meta.url));
    const kmk = kmkHierarchy(readKmkSource(root));
    const rows = (view: ReturnType<typeof hierarchyView>) => view.stages.flatMap(stage =>
        stage.subjects.flatMap(subject => subject.sections.flatMap(section => section.rows.map(row => row.id))));
    const dataFor = (hierarchy: StandardsHierarchy): CoverageData => {
        const leaves = sourceLeaves(hierarchy);
        const coverage = Object.fromEntries(leaves.map(({id}) =>
            [id, createCoverage({id, spec_covered: false, ontology_covered: false})]));
        return {
            metadata: {total_leaves_scanned: leaves.length, covered_count: 0, analysis_needed_count: leaves.length} as CoverageData['metadata'],
            tasks: Object.entries(Object.groupBy(leaves, leaf => leaf.parent!)).map(([cluster, items]) =>
                ({...createTask(items!.map(item => item.id)), cluster_id: cluster})),
            coverage
        };
    };

    it('matches CCSS grade, domain, cluster and search order with and without a hierarchy', () => {
        const {tree, standardsMap} = readCanonicalStandardsTree(root);
        const hierarchy = ccssHierarchy({tree, standardsMap});
        const data = dataFor(hierarchy);
        const current = hierarchyView(hierarchy, data, null);
        const old = legacyView(tree, standardsMap, data);
        expect(current.total).toBe(467);
        expect(rows(current).filter(id => id !== 'M')).toEqual(rows(old));
        expect(rows(current)).toContain('M');
        expect(current.stages.map(stage => [stage.key, stage.count, stage.tasks.length]))
            .toEqual(old.stages.map(stage => [stage.key, stage.count, stage.tasks.length]));
        expect(current.search('the').map(item => item.id)).toEqual(old.search('the').map(item => item.id));
        expect(current.search('K.CC.B.4').map(item => item.id)).toEqual(['K.CC.B.4']);
        expect(rows(current)).toContain('K.CC.B.4c');
        expect(sourcePath(hierarchy, 'K.CC.B.4c').map(node => node.kind))
            .toEqual(['grade', 'group', 'domain', 'cluster', 'standard', 'substandard']);
    });

    it('uses the entire source path, with searchable parents, cross-links and no duplicate counts', () => {
        const view = hierarchyView(kmk, dataFor(kmk), null);
        expect(view.stages.map(stage => [stage.name, stage.count, stage.subjects.length]))
            .toEqual([['Primary', 46, 5], ['ESA', 52, 5], ['MSA', 60, 5], ['AHR', 47, 5]]);
        expect(rows(view)).toEqual(sourceLeaves(kmk).map(item => item.id));
        expect([view.total, view.analysis, view.covered]).toEqual([205, 205, 0]);
        const item = kmk.nodes['KMK.P22.i1.b2r'];
        for (const query of [' kmk.p22.i1.b2r ', '1.1.2', 'Primary 1.1.2', item.sourceId!, item.description]) {
            expect(view.search(query)).toContain(item);
        }
        expect(view.search('AHR L1.1.5')).toEqual(view.search('AHR L 1.1.5'));
        expect(view.search('AHR L 1.1.5')).toHaveLength(1);
        expect(view.search('Numbers and algorithms').some(item => item.kind === 'strand')).toBe(true);
        expect(sourcePath(kmk, item.id).map(node => node.kind)).toEqual(['stage', 'strand', 'topic', 'requirement']);
        expect(view.search('no matching words')).toEqual([]);
        expect(courseName(null)).toContain('All');
    });

    it('breaks down the selected stage by strand in source order without counting cross-links', () => {
        const data = dataFor(kmk);
        const stages = hierarchyView(kmk, data, null).stages.map(stage => stageCoverage(stage, data.coverage));
        expect(stages.map(stage => stage.breakdown.map(group => group.count))).toEqual([
            [13, 10, 6, 11, 6], [15, 7, 12, 8, 10], [19, 7, 14, 9, 11], [7, 9, 6, 15, 10]
        ]);
        expect(stages[0].breakdown[0]).toMatchObject({notation: '1', title: 'Number and operations'});
        expect(stages[3].breakdown[0]).toMatchObject({notation: 'L 1', title: 'Numbers and algorithms'});
        for (const stage of stages) {
            expect(stage.analysis).toBe(stage.total);
            expect(stage.breakdown.reduce((sum, group) => sum + group.count, 0)).toBe(stage.total);
        }
    });

    it('counts CCSS leaf standards once, including Modeling in both modern and legacy releases', () => {
        const source = readCanonicalStandardsTree(root);
        const hierarchy = ccssHierarchy(source);
        const data = dataFor(hierarchy);
        for (const id of ['K.CC.B.4b', 'K.CC.B.4c', 'A-SSE.A.1a']) {
            data.coverage[id] = createCoverage({id, dataset_covered: true, competencies: [['A']]});
        }
        for (const view of [hierarchyView(hierarchy, data, null), legacyView(source.tree, source.standardsMap, data)]) {
            expect(view.targets).toEqual({matched: 3, matchedInFullyCovered: 3, total: 3});
            const [k, ...rest] = view.stages.map(stage => stageCoverage(stage, data.coverage));
            expect(k.targets).toEqual({matched: 2, matchedInFullyCovered: 2, total: 2});
            expect(k).toMatchObject({covered: 2, total: 24, analysis: 22, inScopeCovered: 2});
            expect(k.breakdown[0]).toMatchObject({notation: 'K.CC', count: 9, covered: 2});
            const hs = rest.at(-1)!;
            expect(hs).toMatchObject({covered: 1, total: 180, analysis: 179, inScopeCovered: 1});
            expect(hs.breakdown.filter(group => group.id === 'M')).toMatchObject([{title: 'Modeling', count: 1}]);
            expect(hs.breakdown.reduce((sum, group) => sum + group.count, 0)).toBe(180);
            expect(hs.breakdown.reduce((sum, group) => sum + group.covered, 0)).toBe(1);
        }
    });

    it('weights targets equally across partial requirements, strands and selected AHR alternatives', () => {
        const data = dataFor(kmk);
        const leaves = sourceLeaves(kmk);
        const [first, second] = leaves;
        const alternative = leaves.find(node => node.applicability.alternative === 'A2')!;
        data.coverage[first.id] = createCoverage({
            id: first.id, competencies: [['A'], ['B']], matched: [false, true],
            implementation_todos: [pendingImplementationTodo],
        });
        data.coverage[second.id] = createCoverage({
            id: second.id, dataset_covered: true, competencies: [['B']], matched: [true], partially_beyond_scope: true,
        });
        data.coverage[alternative.id] = createCoverage({
            id: alternative.id, dataset_covered: true, competencies: [['C']], matched: [true],
        });
        const view = hierarchyView(kmk, data, null);
        expect(view.targets).toEqual({matched: 3, matchedInFullyCovered: 1, total: 5});
        const primary = stageCoverage(view.stages[0], data.coverage);
        expect(primary.covered).toBe(0);
        expect(primary.targets).toEqual({matched: 2, matchedInFullyCovered: 0, total: 4});
        expect(primary.breakdown[0].targets).toEqual(primary.targets);
        const filtered = hierarchyView(kmk, data, {level: 'advanced', a: 'A1', b: 'B1'});
        expect(filtered.targets).toEqual(primary.targets);
        expect(filtered.stages[3].targets).toEqual({matched: 0, matchedInFullyCovered: 0, total: 0});
    });

    it('does not turn a grade outside the publication into additional analysis work', () => {
        const hierarchy = ccssHierarchy(readCanonicalStandardsTree(root));
        const data = dataFor(hierarchy);
        for (const node of sourceLeaves(hierarchy)) {
            if (node.applicability.stage === 'HS') delete data.coverage[node.id];
        }
        const view = hierarchyView(hierarchy, data, null);
        expect(view.total).toBe(287);
        expect(view.analysis).toBe(287);
        expect(view.stages).toHaveLength(9);
        expect(view.search('A-SSE.A.1')).toEqual([]);
        expect(view.tasks.flatMap(task => task.standards)).toHaveLength(287);
    });

    it('uses one set of leaves for rows, stages, search, backlog packages, task details and totals', () => {
        const data = dataFor(kmk);
        const alternatives = sourceLeaves(kmk).filter(item => item.applicability.alternative);
        const ids = alternatives.map(item => item.id);
        const task = {...createTask(ids, 'ONTOLOGY_EXTENSION'), id: 'package', description: ids.join(', ')};
        data.tasks.push(task);
        for (const level of ['basic', 'advanced'] as const) {
            for (const a of ['A1', 'A2'] as const) {
                for (const b of ['B1', 'B2'] as const) {
                    const course: CourseSelection = {level, a, b};
                    const selected = sourceLeaves(kmk, {course}).map(node => node.id);
                    const view = hierarchyView(kmk, data, course);
                    expect(view.analysis).toBe(selected.length);
                    expect(rows(view)).toEqual(selected);
                    expect(view.stages[3].count).toBe(selected.length - 158);
                    const ahr = stageCoverage(view.stages[3], data.coverage);
                    expect(ahr.analysis).toBe(selected.length - 158);
                    expect(ahr.breakdown.map(group => group.count)).toEqual(
                        view.stages[3].subjects.map(group =>
                            selected.filter(id => sourcePath(kmk, id).some(node => node.id === group.id)).length)
                    );
                    expect(view.search('KMK.').filter(node => node.kind === 'requirement').map(item => item.id)).toEqual(selected);
                    expect(view.tasks.flatMap(item => item.standards).every(id => selected.includes(id))).toBe(true);
                    const projected = view.stages[3].tasks.find(item => item.id === task.id);
                    expect(projected?.standards).toEqual(ids.filter(id => selected.includes(id)));
                    expect(projected?.description).not.toContain('KMK.');
                    expect(courseName(course)).toContain(a);
                    expect(courseName(course).includes(b)).toBe(level === 'advanced');
                }
            }
        }
        expect(task.standards).toHaveLength(9);
    });

    it('excludes incomplete mappings from full coverage and omits emptied AHR sections', () => {
        const data = dataFor(kmk);
        const [a, b, c, d] = sourceLeaves(kmk);
        for (const {id} of [a, b, c, d]) data.coverage[id] = createCoverage({id, dataset_covered: true});
        data.coverage[b.id].ontology_covered = false;
        data.coverage[c.id].partially_beyond_scope = true;
        data.coverage[d.id].implementation_todos = [pendingImplementationTodo];
        const view = hierarchyView(kmk, data, {level: 'basic', a: 'A1', b: 'B1'});
        expect(view.covered).toBe(1);
        expect(view.inScopeCovered).toBe(2);
        expect(view.stages[0].covered).toBe(1);
        const primary = stageCoverage(view.stages[0], data.coverage);
        expect(primary).toMatchObject({total: 46, analysis: 42, inScopeCovered: 2, covered: 1});
        expect(primary.breakdown[0].covered).toBe(1);
        expect(view.analysis).toBe(view.total - 4);
        expect(view.search('Advanced level only')).toEqual([]);
        expect(view.stages[3].subjects.every(subject => subject.sections.every(section => section.rows.length))).toBe(true);
    });
});
