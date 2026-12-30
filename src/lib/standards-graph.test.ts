import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {Scope} from 'edugraph-ts';
import {beforeAll, describe, expect, it} from 'vitest';
import {readCanonicalStandardsTree} from './standards-source.ts';
import {loadSpecTodos, loadTargets} from './spec-catalog.ts';
import {buildStandardsGraph, mappingId, standardsGraphFiles, validateStandardsGraph} from './standards-graph.ts';

const project = fileURLToPath(new URL('../..', import.meta.url));
const provenance = {sourceSha: 'a'.repeat(40), release: 'v0.40.0-02', ontologyVersion: 'v0.40.0'};
const build = () => buildStandardsGraph(project, provenance);
let graph: Awaited<ReturnType<typeof build>>;
beforeAll(async () => { graph = await build(); }, 20000);

describe('standards release', () => {
    it('binds both lens artifacts to the release while preserving the standalone graph', () => {
        const lensSupervision = {schemaVersion: 1, filename: 'lens-supervision.json', sha256: 'a'.repeat(64),
            catalog: {filename: 'label-lenses.json', sha256: 'b'.repeat(64)},
            evidenceSha256: 'c'.repeat(64), policyHash: 'd'.repeat(64)} as const;
        const standalone = standardsGraphFiles(graph);
        const files = standardsGraphFiles(graph, lensSupervision);
        expect(files['standards-graph.json']).toEqual(standalone['standards-graph.json']);
        expect(JSON.parse(files['release-manifest.json'])).toEqual({
            ...JSON.parse(standalone['release-manifest.json']), lensSupervision
        });
    });

    it('reproduces the graph and both digests without a generated dataset', async () => {
        const files = standardsGraphFiles(graph);
        expect(standardsGraphFiles(await build())).toEqual(files);
        const manifest = JSON.parse(files['release-manifest.json']);
        for (const {filename, sha256} of [manifest.standardsGraph, manifest.standardsGraph.schema]) {
            expect(sha256).toBe(createHash('sha256').update(files[filename]).digest('hex'));
        }
        for (const summary of manifest.frameworks) {
            for (const counts of [summary.byLevel, summary.byMappingStatus]) {
                expect((Object.values(counts) as number[]).reduce((a, b) => a + b)).toBe(summary.nodes);
            }
        }
    }, 20000);

    it('retains the CCSS source, directed edges, empty leaves and saved platform identity', () => {
        const {nodes} = graph.frameworks.find(item => item.framework === 'ccss')!;
        const {standardsMap} = readCanonicalStandardsTree(project);
        expect(Object.keys(nodes)).toEqual(Object.keys(standardsMap));
        for (const [id, source] of Object.entries(standardsMap)) {
            expect(nodes[id]).toMatchObject({description: source.description, source: source.source,
                level: source.level, parent: source.parent || null,
                connections: {'progress to': [], 'progress from': [], related: [], ...source.connections}});
            expect(new Set(nodes[id].children)).toEqual(new Set(source.children));
        }
        expect(nodes['K.CC.B.4a']).toMatchObject({mappingStatus: 'outsideScope', mappings: []});
        expect(nodes.M).toMatchObject({mappingStatus: 'unknown', mappings: []});
        expect(nodes['3.MD.D.8'].mappings).toContainEqual({id: 't-d9dcb531bd8924d9',
            required: ['IntegerNumbers', 'PerimeterCalculation', 'ProcedureExecution', 'Quadrilateral']
                .map(name => 'http://edugraph.io/edu/' + name)});
    });

    it.each(['ccss', 'kmk'] as const)('preserves ordered active and pending alternatives for %s', async framework => {
        const nodes = graph.frameworks.filter(item => item.framework === framework).flatMap(item => Object.entries(item.nodes));
        const {implementationTodos} = await loadSpecTodos(framework);
        const targets = [...await loadTargets(framework), ...implementationTodos];
        let count = 0;
        for (const [code, node] of nodes) {
            const expected = node.children.length ? [] : targets.filter(t => t.id.startsWith(code + '-') || t.id.split('~')[0] === code);
            expect(node.mappings.map(m => m.required), code).toEqual(expected.map(t => [...t.labels].sort()));
            count += node.mappings.length;
        }
        expect(count).toBe(targets.length);
    });

    it('keeps KMK stages, IQB references and both course choices available', () => {
        const kmk = graph.frameworks.filter(item => item.framework === 'kmk');
        expect(kmk.map(item => item.edition)).toEqual(['2022', '2012']);
        expect(kmk.flatMap(item => item.roots.map(root => item.nodes[root].stage))).toEqual(['Primary', 'ESA', 'MSA', 'AHR']);
        const nodes = kmk.flatMap(item => Object.values(item.nodes));
        expect(nodes.every(item => item.sourceId?.startsWith('https://w3id.org/iqb/'))).toBe(true);
        expect(new Set(nodes.map(item => item.alternative).filter(Boolean))).toEqual(new Set(['A1', 'A2', 'B1', 'B2']));
    });

    it('scopes alternatives by edition and code, independently of order', () => {
        const id = mappingId('kmk', '2022', 'X', ['a', 'b']);
        expect(mappingId('kmk', '2022', 'X', ['b', 'a'])).toBe(id);
        expect(mappingId('kmk', '2012', 'X', ['a', 'b'])).not.toBe(id);
        expect(mappingId('kmk', '2022', 'Y', ['a', 'b'])).not.toBe(id);
        expect(mappingId('kmk', '2022', 'X', ['a'])).not.toBe(id);
    });

    it('rejects invalid provenance, relationships, repeated sets, unknown and conflicting descriptors', () => {
        const check = (change: (copy: typeof graph) => void, reason: RegExp) => {
            const copy = structuredClone(graph);
            change(copy);
            expect(() => validateStandardsGraph(copy)).toThrow(reason);
        };
        check(g => { g.release = 'main'; }, /provenance/);
        check(g => g.frameworks.push(g.frameworks[0]), /Duplicate framework/);
        check(g => { g.frameworks[0].nodes.K.parent = 'K'; }, /Invalid or repeated/);
        check(g => { g.frameworks[0].roots.pop(); }, /Unreachable/);
        check(g => g.frameworks[0].nodes.K.connections.related.push('bad'), /Unresolved/);
        check(g => { g.frameworks[0].nodes.K.mappingStatus = 'unknown'; }, /Inconsistent/);
        check(g => {
            const {mappings} = g.frameworks[0].nodes['3.MD.D.8'];
            mappings.push({...mappings[0], required: [...mappings[0].required].reverse()});
        }, /Duplicate or invalid/);
        for (const extra of [['http://edugraph.io/edu/BadTerm'], [Scope.NumbersWithZero, Scope.NumbersWithoutZero]]) {
            check(g => {
                const mapping = g.frameworks[0].nodes['3.MD.D.8'].mappings[0];
                mapping.required = [...new Set([...mapping.required, ...extra])].sort();
                mapping.id = mappingId('ccss', '2010', '3.MD.D.8', mapping.required);
            }, /Invalid mapping/);
        }
    }, 20000);
});
