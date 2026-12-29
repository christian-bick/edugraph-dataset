import {mkdirSync, mkdtempSync, rmSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {localSnapshotPayload} from '../test/local-explorer.ts';
import {buildCoverageBundles, coverageSelectionIssues, coverageSpecIssues} from './coverage-bundles.ts';
import {coverageSelection} from './coverage-identity.ts';
import * as observations from './coverage-observation.ts';
import * as semantics from './external-semantics.ts';
import * as catalog from './spec-catalog.ts';
import * as standards from './standards-coverage.ts';

const projectRoot = fileURLToPath(new URL('../..', import.meta.url));
const dir = resolve(projectRoot, 'temp/coverage-bundles');
let root: string;
const options = () => ({
    projectRoot, root, sourceRef: 'working-tree', sourceSha: 'working-tree',
    generatedAt: 'today', channel: 'preview' as const, log: vi.fn()
});

beforeEach(() => {
    mkdirSync(dir, {recursive: true});
    root = mkdtempSync(resolve(dir, 'case-'));
    vi.spyOn(semantics, 'resolveOntologySemanticUsage').mockImplementation(async (_, spec) =>
        ({usage: {input_sha256: spec}} as never));
    vi.spyOn(observations, 'resolveCurrentCoverageInputs').mockImplementation(async input => {
        const {inputs} = localSnapshotPayload('today').bundles[input.standard === 'ccss' ? 0 : 1].manifest;
        inputs.ontology.semantic_usage_sha256 = await input.ontologyUsageSha256();
        inputs.selection = coverageSelection(input);
        return {inputs, reused_observation: !input.rebuildGraph, observation: null, reason: 'fixture'};
    });
    vi.spyOn(catalog, 'loadTargets').mockResolvedValue([]);
    vi.spyOn(catalog, 'loadSpecTodos').mockResolvedValue({implementationTodos: [], ontologyTodos: [], beyondScope: []});
    vi.spyOn(standards, 'createCoverageMatching').mockResolvedValue({match: () => []});
});
afterEach(() => {
    vi.restoreAllMocks();
    rmSync(root, {recursive: true, force: true});
});

describe('coverage bundles', () => {
    it('builds only eligible release bundles in declared union order', async () => {
        const run = {...options(), channel: 'latest' as const};
        const union = vi.spyOn(catalog, 'listUnionSpecs').mockResolvedValue(['ccss']);
        const first = await buildCoverageBundles(run);
        expect(first.map(item => item.manifest.inputs.selection.standard)).toEqual(['ccss']);
        union.mockResolvedValue(['kmk', 'ccss']);
        const joint = await buildCoverageBundles(run);
        expect(joint.map(item => item.manifest.inputs.selection.standard)).toEqual(['kmk', 'ccss']);
        expect(joint[1]).toEqual(first[0]);
    });

    it('checks raw definitions, permutations and package membership independently of cached projections', async () => {
        const first = 'KMK.P22.i1.f5x';
        const second = 'KMK.P22.i1.b2r';
        const implementation = {id: 'forms', description: 'Forms', generators: [], views: []};
        const ontology = {id: 'representation', description: 'Representations', changes: []};
        const active = {id: first + '-read~a', labels: []};
        const pending = [first, second].map(id => ({id: id + '-write~a', labels: [], implementation}));
        vi.mocked(catalog.loadTargets).mockImplementation(async module => module === 'kmk'
            ? [active, {...active, id: first + '-read~b'}]
            : [{id: 'K.CC.A.1-count', labels: []}, {id: '3.OA.A.1-product', labels: []}]);
        vi.mocked(catalog.loadSpecTodos).mockImplementation(async module => module === 'kmk' ? {
            implementationTodos: pending,
            ontologyTodos: [{standardId: second, title: 'More', description: 'Add', ontology}],
            beyondScope: [first, 'KMK.P22.i1.t7v'].map(standardId =>
                ({standardId, title: 'Explain', description: 'Discuss'}))
        } : {implementationTodos: [], ontologyTodos: [], beyondScope: []});
        const [ccss, kmk] = await buildCoverageBundles({...options(), grade: 'K'});
        const check = () => coverageSpecIssues(kmk, kmk.tree.hierarchy!);
        expect(await coverageSpecIssues(ccss, ccss.tree.hierarchy!)).toEqual([]);
        expect(await check()).toEqual([]);
        const {coverage, tasks} = kmk.coverage;
        const one = coverage[first];
        const two = coverage[second];
        one.authored![0].permutations.pop();
        two.authored![0].disposition = 'active';
        one.implementation_todos[0].implementation.id = 'substitute';
        two.ontology_todos[0].ontology.id = 'substitute';
        tasks.find(task => task.implementation)!.standards.pop();
        expect(await check()).toEqual([
            expect.stringContaining('Authored dispositions'),
            expect.stringContaining('Coverage dispositions'),
            expect.stringContaining('Authored dispositions'),
            expect.stringContaining('Coverage dispositions'),
            expect.stringContaining('Backlog package IDs')
        ]);
        one.beyond_scope.pop();
        two.competencies.push([]);
        one.implementation_todos[0].implementation.id = implementation.id;
        two.ontology_todos[0].ontology.id = ontology.id;
        const issues = await check();
        expect(issues.filter(issue => issue.includes('Coverage dispositions'))).toHaveLength(2);
        vi.mocked(catalog.loadTargets).mockResolvedValue([{id: 'orphan', labels: []}]);
        expect(await check()).toContain('Unresolved spec reference: orphan.');
    });

    it('reuses one matcher and the cached projections without leaking grade filters across standards', async () => {
        vi.mocked(catalog.loadTargets).mockImplementation(async module => [
            {id: (module === 'ccss' ? 'K.CC.A.1' : 'KMK.P22.i1.f5x') + '-fixture', labels: []}
        ]);
        const run = {...options(), excludeHighSchool: true};
        const [ccss, kmk] = await buildCoverageBundles({...run, rebuildGraph: true});
        expect(ccss.coverage.metadata.total_leaves_scanned).toBe(287);
        expect(kmk.coverage.metadata.total_leaves_scanned).toBe(205);
        expect(kmk.manifest.inputs.selection.exclude_high_school).toBe(false);
        expect(kmk.manifest.inputs.ontology.semantic_usage_sha256).toBe('kmk');
        expect(ccss.manifest.inputs.ontology.semantic_usage_sha256).toBe('ccss');
        expect(standards.createCoverageMatching).toHaveBeenCalledTimes(1);
        const warm = await buildCoverageBundles({...run, generatedAt: 'tomorrow'});
        expect(warm[0].coverage.metadata.generated_at).toBe('tomorrow');
        expect(warm[1].manifest.core_input_key).toBe(kmk.manifest.core_input_key);
        expect(run.log).toHaveBeenCalledWith(expect.stringContaining('HIT kmk'));
        expect(catalog.loadTargets).toHaveBeenCalledTimes(2);
    });

    it('checks applicability, references and equal-sized substitutions against source IDs', async () => {
        const [, bundle] = await buildCoverageBundles(options());
        expect(standards.createCoverageMatching).not.toHaveBeenCalled();
        expect(coverageSelectionIssues({...bundle, tree: {...bundle.tree, hierarchy: undefined}})).toHaveLength(1);
        const {coverage, metadata} = bundle.coverage;
        const [id] = Object.keys(coverage);
        coverage.wrong = {...coverage[id], id: 'wrong'};
        delete coverage[id];
        metadata.unresolved = ['unknown'];
        metadata.ambiguous = ['overlap'];
        const issues = coverageSelectionIssues(bundle);
        expect(issues).toHaveLength(4);
        for (const key of [id, 'wrong', 'unknown', 'overlap']) expect(issues.join(' ')).toContain(key);
        bundle.manifest.inputs.selection.course = {level: 'basic', a: 'A2', b: 'B1'};
        expect(coverageSelectionIssues(bundle).length).toBeGreaterThan(issues.length);
    });

    it('aborts on orphaned definitions before publishing observations', async () => {
        const publish = vi.spyOn(observations, 'publishCoverageInputObservation');
        vi.mocked(catalog.loadTargets).mockResolvedValue([{id: 'orphan', labels: []}]);
        await expect(buildCoverageBundles(options())).rejects.toThrow('Unresolved source');
        expect(publish).not.toHaveBeenCalled();
    });
});
