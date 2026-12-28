import {fileURLToPath} from 'node:url';
import {Ability, Area, Scope} from 'edugraph-ts';
import {afterEach, describe, expect, it, vi} from 'vitest';
import type {
    BeyondScopeEntry,
    CompetencyTarget,
    ImplementationTodo,
    OntologyTodo
} from '../types/ml-engine.ts';
import type {StandardNode} from '../standards-explorer/types.ts';
import {
    buildCoverageManifest,
    buildCurrentStandardsCoverage,
    buildStandardsCoverage,
    createCoverageMatching,
    findParentClusterId,
    findStandardIdForTarget,
    parseStandardsTree,
    selectedCoverageLeaves
} from './standards-coverage.ts';
import * as catalog from './spec-catalog.ts';
import * as models from './model-catalog.ts';
import {readStandardsHierarchy} from './standards-registry.ts';
import {labelSetKey} from './label-set-identity.ts';
import type {AssetIndex} from './asset-index-reader.ts';
import {createWorkCounters} from './work-counters.ts';
import type {CoverageInputIdentity} from './coverage-identity.ts';

const coverageInputs: CoverageInputIdentity = {
    schema_version: 3,
    producer_epoch: 'standards-coverage-v3',
    repository: {
        ref: 'working-tree',
        sha: 'working-tree',
        content_sha256: 'a'.repeat(64)
    },
    standards: {
        path: 'public/coverage/ccss-tree.json',
        sha256: 'c'.repeat(64),
        bytes: 46
    },
    ontology: {
        package: 'edugraph-ts',
        version: 'v0.15.0',
        dependency: 'https://example.test/edugraph-ts.tgz',
        resolved: 'https://example.test/edugraph-ts.tgz',
        integrity: 'sha512-exact',
        semantic_usage_sha256: 'usage-a'
    },
    selection: {
        grade: null,
        exclude_high_school: false,
        known_assets_sha256: null
    }
};

const node = (
    id: string,
    level: string,
    parent?: string,
    children: string[] = []
): StandardNode => ({
    id,
    description: id,
    level,
    aspects: [],
    parent,
    children,
    modeling: false
});

const project = fileURLToPath(new URL('../..', import.meta.url));
const hierarchy = readStandardsHierarchy(project, {standard: 'kmk'});
const kmkMap = Object.fromEntries(Object.values(hierarchy.nodes).map(item => [item.id, {
    ...node(item.id, item.kind, item.parent ?? undefined, item.children), description: item.description
}]));
const first = 'KMK.P22.i1.f5x';
const second = 'KMK.P22.i1.b2r';
const kmk = {standardsMap: kmkMap, hierarchy, ontologyVersion: 'test'};
const noTodos = {implementationTodos: [], ontologyTodos: [], beyondScope: []};

describe('standards coverage', () => {
    afterEach(() => vi.restoreAllMocks());

    it('uses the source grade for nested standards and the Modeling category, preserving legacy filters', () => {
        const ccss = readStandardsHierarchy(project);
        const ids = (grade?: string, excludeHighSchool = false) =>
            selectedCoverageLeaves(ccss, {grade, excludeHighSchool}).map(item => item.id);
        expect(ids('High School')).toContain('M');
        expect(ids(undefined, true)).not.toContain('M');
        expect(ids('Kindergarten')).toContain('K.CC.B.4b');
        expect(ids('K')).not.toContain('K.CC.B.4');
        expect(ids('grade 2')).toEqual(ids('2'));
        const {coverage} = buildStandardsCoverage({
            standardsMap: {'2.OA.C.4': node('2.OA.C.4', 'Standard'), 'A-X': node('A-X', 'Standard')},
            source: {targets: [], ...noTodos}, excludeHighSchool: true, grade: '2', ontologyVersion: 'test',
            resolveGenerator: () => null
        });
        expect(Object.keys(coverage)).toEqual(['2.OA.C.4']);
        expect(coverage['2.OA.C.4']).not.toHaveProperty('authored');
    });

    it('retains shared permutations, excludes ambiguous IDs, and scopes tasks to selected leaves', () => {
        const course = {level: 'basic', a: 'A1', b: 'B2'} as const;
        const selected = selectedCoverageLeaves(hierarchy, {course}).map(leaf => leaf.id);
        const filtered = 'KMK.AHR12.l1.g3c';
        expect(selected).not.toContain(filtered);
        const repeated = first + '-duplicate~a';
        const target = {id: first + '-write~a', labels: [Area.Addition, Ability.ProcedureExecution]};
        const implementation = {id: 'forms', description: 'Forms', generators: [], views: []};
        const ontology = {id: 'representation', description: 'Representations', changes: []};
        const third = 'KMK.P22.i1.t7v';
        const resolveGenerator = vi.fn(() => 'arithmetic');
        const result = buildStandardsCoverage({
            ...kmk, course, resolveGenerator,
            source: {
                targets: [target, {...target, id: second + '-work~a', labels: [...target.labels].reverse()},
                    {...target, id: repeated}, {...target, id: repeated}, {...target, id: 'outside'}],
                implementationTodos: [third, filtered, 'orphan'].map(id =>
                    ({...target, id: id + '-read~a', implementation})),
                ontologyTodos: [second, filtered, hierarchy.defaultRoot].map(standardId =>
                    ({standardId, title: 'More', description: 'Add', ontology})),
                beyondScope: [first, 'unknown'].map(standardId => ({standardId, title: 'Explain', description: 'Discuss'}))
            }
        });
        expect(result.metadata).toMatchObject({
            unresolved: ['outside', 'orphan-read~a', hierarchy.defaultRoot, 'unknown'],
            ambiguous: [repeated], covered_count: 0, spec_covered_count: 3,
            missing_ontology_count: 1, missing_generator_count: 1,
            analysis_needed_count: selected.length - 3
        });
        expect(Object.keys(result.coverage)).toEqual(selected);
        expect(resolveGenerator).toHaveBeenCalledTimes(2);
        expect(result.coverage[first]).toMatchObject({
            authored: [{definition: first + '-write', permutations: [
                {id: target.id, labelKey: labelSetKey(target.labels)}
            ]}, {disposition: 'beyondScope'}],
            cluster_id: 'KMK.P22.i1.q2r', matched: [true], dataset_covered: true, partially_beyond_scope: true
        });
        expect(result.coverage[second].authored?.[0].permutations[0].labelKey).toEqual(labelSetKey(target.labels));
        expect(result.coverage[second].ontology_covered).toBe(false);
        expect(result.coverage[third].authored?.[0]).toMatchObject({disposition: 'implementation', packageId: 'forms'});
        expect(result.tasks[0]).toMatchObject({
            id: 'task-implementation-forms', standards: [third], cluster_description: expect.stringMatching(/^Primary school \/ .+ \/ .+/)
        });
        expect(result.tasks[1]).toMatchObject({id: 'task-ontology-representation', standards: [second]});
        expect(result.tasks.flatMap(task => task.standards).every(id => selected.includes(id))).toBe(true);
    });

    it('groups the empty KMK inventory into analysis tasks at the nearest topic or strand', async () => {
        const counters = createWorkCounters();
        const loadTargets = vi.spyOn(catalog, 'loadTargets').mockResolvedValue([]);
        vi.spyOn(catalog, 'loadSpecTodos').mockResolvedValue(noTodos);
        const result = await buildCurrentStandardsCoverage({...kmk, counters});
        expect(loadTargets).toHaveBeenCalledWith('kmk');
        expect(counters.get('match.pair_index_builds')).toBe(0);
        expect(result.metadata).toMatchObject({analysis_needed_count: 205, total_leaves_scanned: 205});
        expect(result.tasks.every(task => task.type === 'ANALYSIS')).toBe(true);
        expect(result.tasks.flatMap(task => task.standards)).toEqual(Object.keys(result.coverage));
        const advanced = result.coverage['KMK.AHR12.l1.g3c'];
        expect(hierarchy.nodes[advanced.cluster_id].kind).toBe('strand');
        expect(advanced).toMatchObject({authored: [], matched: [], dataset_covered: false});
    });

    it('checks compatible pairs before consulting exact assets and shares one catalog across runs', async () => {
        const counters = createWorkCounters();
        const problemType = 'ArithmeticPairProblem';
        const labels = [Area.Addition, Ability.ProcedureExecution];
        const stale = [Area.Subtraction, Ability.ProcedureExecution];
        const loadTargets = vi.spyOn(catalog, 'loadTargets').mockResolvedValue([
            {id: first + '-plus~a', labels}, {id: first + '-minus~b', labels: stale}
        ]);
        vi.spyOn(catalog, 'loadSpecTodos').mockResolvedValue(noTodos);
        vi.spyOn(models, 'loadGeneratorModelCatalog').mockResolvedValue(
            ['first', 'second'].map(generatorId => ({generatorId, problemType, labels: [Area.Addition]})) as never
        );
        vi.spyOn(models, 'loadViewModelCatalog').mockResolvedValue([{
            viewId: 'view', problemType, acceptedProblemTypes: [problemType], supportedLabels: [Ability.ProcedureExecution]
        }] as never);
        const knownAssets: AssetIndex = {
            schema_version: 1, generated_at: 'today', dataset: {repository: 'samples', revision: 'v1'},
            label_sets: [labels, stale].map(requested_labels => ({
                requested_labels: [...requested_labels].reverse(),
                samples: [{generator: 'second', view: 'view', mode: 'question', split: 'train', file_name: 'example.png'}]
            }))
        };
        const shared = createCoverageMatching(counters);
        const matching = () => shared;
        const result = await buildCurrentStandardsCoverage({...kmk, matching, knownAssets});
        expect(result.coverage[first]).toMatchObject({
            generator_module: 'second', matched: [true, false], competencies: [labels, stale], dataset_covered: false
        });
        expect(result.tasks.some(task => task.type === 'DATASET_ENRICHMENT' && task.standards.includes(first))).toBe(true);
        const id = 'K.CC.A.1';
        const ccss = {standardsMap: {[id]: node(id, 'Standard')}, ontologyVersion: 'test'};
        loadTargets.mockResolvedValue([{id: id + '-plus~a', labels}]);
        knownAssets.label_sets[0].samples[0].view = 'obsolete';
        const other = await buildCurrentStandardsCoverage({...ccss, matching, knownAssets});
        expect(loadTargets).toHaveBeenCalledWith('ccss');
        expect(other.coverage[id].generator_module).toBe('first');
        expect(counters.get('match.pair_index_builds')).toBe(1);
        expect(counters.get('match.targets')).toBe(3);
        expect((await buildCurrentStandardsCoverage({...ccss, counters})).coverage[id].dataset_covered).toBe(true);
        expect(counters.get('match.pair_index_builds')).toBe(2);
    });

    it('builds current-label coverage and grouped backlog tasks without generated artifacts', () => {
        const counters = createWorkCounters();
        const standardsMap = {
            '2.OA.C': node('2.OA.C', 'Cluster', undefined, [
                '2.OA.C.3',
                '2.OA.C.4',
                '2.OA.C.5',
                '2.OA.C.6',
                '2.OA.C.7'
            ]),
            '2.OA.C.3': node('2.OA.C.3', 'Standard', '2.OA.C'),
            '2.OA.C.4': node('2.OA.C.4', 'Standard', '2.OA.C'),
            '2.OA.C.5': node('2.OA.C.5', 'Standard', '2.OA.C'),
            '2.OA.C.6': node('2.OA.C.6', 'Standard', '2.OA.C'),
            '2.OA.C.7': node('2.OA.C.7', 'Standard', '2.OA.C')
        };
        const target: CompetencyTarget = {
            id: '2.OA.C.3-even',
            labels: [Area.EvenDivisibility, Scope.EvenNumbers, Ability.ConceptClassification]
        };
        const implementationTodo: ImplementationTodo = {
            id: '2.OA.C.4-arrays',
            labels: [Area.Addition, Scope.TwoOperands],
            explanation: 'Add the missing visual path.',
            implementation: {
                id: 'array-view',
                description: 'Support rectangular arrays.',
                generators: [{module: 'array', strategy: 'expand'}],
                views: [{module: 'array', strategy: 'expand'}]
            }
        };
        const ontologyTodo: OntologyTodo = {
            standardId: '2.OA.C.5',
            title: 'Missing relation',
            description: 'Add the required relation.',
            ontology: {
                id: 'relation',
                description: 'Represent the missing relation.',
                changes: [{dimension: 'Area', entities: ['Relation']}]
            }
        };
        const beyondScope: BeyondScopeEntry = {
            standardId: '2.OA.C.6',
            title: 'Excluded evidence',
            description: 'Requires evidence outside the dataset medium.'
        };

        const result = buildStandardsCoverage({
            standardsMap,
            source: {
                targets: [target],
                implementationTodos: [implementationTodo],
                ontologyTodos: [ontologyTodo],
                beyondScope: [beyondScope]
            },
            ontologyVersion: 'v0.15.0',
            generatedAt: '2026-08-14T12:00:00.000Z',
            counters,
            resolveGenerator: candidate => candidate.id === target.id ? 'parity' : null
        });

        expect(result.coverage['2.OA.C.3']).toMatchObject({
            competencies: [[Area.EvenDivisibility, Scope.EvenNumbers, Ability.ConceptClassification]],
            matched_areas: [Area.EvenDivisibility],
            matched_scopes: [Scope.EvenNumbers],
            matched_abilities: [Ability.ConceptClassification],
            dataset_covered: true,
            generator_module: 'parity',
            cluster_id: '2.OA.C'
        });
        expect(result.coverage['2.OA.C.4'].implementation_todos).toHaveLength(1);
        expect(result.coverage['2.OA.C.5'].ontology_covered).toBe(false);
        expect(result.coverage['2.OA.C.6']).toMatchObject({
            spec_covered: true,
            fully_beyond_scope: true
        });
        expect(result.coverage['2.OA.C.7']).toMatchObject({
            spec_covered: false,
            suggested_task: {title: 'Analyze Standard'}
        });
        expect(result.metadata).toEqual({
            generated_at: '2026-08-14T12:00:00.000Z',
            ontology_version: 'v0.15.0',
            total_leaves_scanned: 5,
            spec_covered_count: 4,
            covered_count: 1,
            missing_generator_count: 1,
            missing_ontology_count: 1,
            analysis_needed_count: 1,
            beyond_scope_count: 1,
            fully_beyond_scope_count: 1
        });
        expect(result.tasks.map(task => task.id)).toEqual([
            'task-implementation-array-view',
            'task-ontology-relation',
            'task-analysis-2.OA.C'
        ]);
        expect(counters.get('coverage.standard_indices')).toBe(1);
        expect(counters.get('coverage.target_standard_lookups')).toBe(2);
    });

    it('maps targets to the longest matching leaf and resolves their cluster', () => {
        const standardsMap = {
            '2.NBT.A': node('2.NBT.A', 'Cluster', undefined, ['2.NBT.A.4']),
            '2.NBT.A.4': node('2.NBT.A.4', 'Standard', '2.NBT.A')
        };

        expect(findStandardIdForTarget('2.NBT.A.4-inequality', ['2.NBT.A.4', '2.NBT.A'])).toBe('2.NBT.A.4');
        expect(findStandardIdForTarget('2.NBT.B.5-addition', ['2.NBT.A.4'])).toBeNull();
        expect(findParentClusterId('2.NBT.A.4', standardsMap)).toBe('2.NBT.A');
    });

    it('keeps the legacy fallback when a cluster record is missing', () => {
        const {tasks} = buildStandardsCoverage({
            standardsMap: {test: node('test', 'Standard', 'missing')},
            source: {targets: [], ...noTodos}, ontologyVersion: 'test', resolveGenerator: () => null
        });
        expect(tasks[0]).toMatchObject({cluster_id: 'Other', cluster_description: 'Other Math Concepts'});
    });

    it('creates manifests and validates the tracked tree envelope', () => {
        expect(buildCoverageManifest({
            channel: 'preview',
            inputs: coverageInputs,
            generatedAt: '2026-08-14T12:00:00.000Z'
        })).toMatchObject({
            schema_version: 4,
            channel: 'preview',
            source_ref: 'working-tree',
            source_sha: 'working-tree',
            generated_at: '2026-08-14T12:00:00.000Z',
            ontology_version: 'v0.15.0',
            core_input_key: expect.stringMatching(/^[a-f\d]{64}$/),
            inputs: coverageInputs
        });
        expect(parseStandardsTree({tree: {}, standardsMap: {}})).toEqual({tree: {}, standardsMap: {}});
        expect(() => parseStandardsTree(null)).toThrow('must be an object');
        expect(() => parseStandardsTree({tree: {}})).toThrow('Standards tree data is incomplete.');
    });
});
