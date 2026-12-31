import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import type {LensSupervisionBinding} from '../types/lens-supervision-release.ts';
import type {AuthoredCompetency, SourceNode, StandardKey} from '../types/standards.ts';
import {ccssHierarchy} from './ccss-hierarchy.ts';
import {IQB_LICENSE, IQB_PUBLISHER} from './kmk-source.ts';
import {validateTargetLabelContract} from './label-contracts.ts';
import {createLabelDependencyEvaluator} from './label-dependencies.ts';
import {readSourceCompetencies} from './source-competencies.ts';
import {readStandardsHierarchy, standardsRegistry} from './standards-registry.ts';
import {readCanonicalStandardsTree} from './standards-source.ts';

const sha256 = (text: string) => createHash('sha256').update(text).digest('hex');
const serialize = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
const schema = JSON.parse(readFileSync(new URL('../../data/standards/standards-graph.schema.json', import.meta.url), 'utf8'));

interface Provenance {
    release: string;
    sourceSha: string;
    ontologyVersion: string;
}

function mappingStatus(scored: boolean, entries: AuthoredCompetency[]) {
    if (!scored) return 'structural';
    if (!entries.length) return 'unknown';
    const excluded = entries.some(item => item.disposition === 'beyondScope');
    if (entries.every(item => item.disposition === 'beyondScope')) return 'outsideScope';
    if (!entries.some(item => item.permutations.length)) return 'unmapped';
    return excluded || entries.some(item => item.disposition === 'ontology') ? 'partial' : 'complete';
}

export function mappingId(framework: StandardKey, edition: string, code: string, labels: string[]) {
    // Preserve the platform's saved CCSS reviews. Other namespaces include both scope keys.
    const scope = framework === 'ccss' && edition === '2010' ? [code] : [framework, edition, code];
    return 't-' + sha256(JSON.stringify([...scope, [...labels].sort()])).slice(0, 16);
}

async function readEditions(projectRoot: string, framework: StandardKey) {
    const tree = framework === 'ccss' ? readCanonicalStandardsTree(projectRoot) : undefined;
    const hierarchy = tree ? ccssHierarchy(tree) : readStandardsHierarchy(projectRoot, {standard: framework});
    const {nodes, roots} = hierarchy;
    const {competencies, unresolved} = await readSourceCompetencies(hierarchy, resolve(projectRoot, 'src/spec'));
    if (unresolved.length) throw new Error(`Unresolved or ambiguous ${framework} mappings: ${unresolved.join(', ')}`);
    const byCode = Map.groupBy(competencies, item => item.leafId);
    // Flatten only synthetic explorer sections, preserving browse order and real IQB groups.
    const originals = Object.values(nodes).filter(node => node.sourceId);
    const editions = Map.groupBy(originals, node => node.applicability.edition);
    function project(node: SourceNode) {
        const {id, sourceId, description, notation, connections, applicability} = node;
        const {stage, level: courseLevel, alternative, edition} = applicability;
        const original = tree?.standardsMap[id];
        const links: Record<string, string[]> = {'progress to': [], 'progress from': [], related: [], ...connections};
        const entries = byCode.get(id) ?? [];
        const mappings = entries.flatMap(entry => entry.permutations.map(({labelKey}) => {
            const required: string[] = JSON.parse(labelKey);
            return {id: mappingId(framework, edition, id, required), required};
        }));
        return {
            description, notation, sourceId, source: original ? original.source : IQB_PUBLISHER,
            level: original?.level ?? node.kind, stage, courseLevel, alternative,
            parent: original ? original.parent || null : node.parent,
            children: node.children.flatMap(child => nodes[child].sourceId ? [child] : nodes[child].children),
            connections: links,
            mappingStatus: mappingStatus(node.scored, entries), mappings
        };
    }
    return [...editions].map(([edition, members]) => ({
        framework, edition, name: standardsRegistry[framework].displayName,
        source: tree ? 'Common Core State Standards Initiative / Achieve the Core'
            : `${IQB_PUBLISHER} (${IQB_LICENSE}). English summaries by EduGraph.`,
        roots: roots.filter(id => nodes[id].applicability.edition === edition),
        nodes: Object.fromEntries(members.map(node => [node.id, project(node)]))
    }));
}

export async function buildStandardsGraph(projectRoot: string, provenance: Provenance) {
    const frameworks = await Promise.all((Object.keys(standardsRegistry) as StandardKey[])
        .map(key => readEditions(projectRoot, key)));
    return {schemaVersion: 1, ...provenance, frameworks: frameworks.flat()};
}

type Graph = Awaited<ReturnType<typeof buildStandardsGraph>>;

export function validateStandardsGraph(graph: Graph) {
    if (!/^v\d+\.\d+\.\d+(?:-\d+)?$/.test(graph.release)
        || graph.release.split('-')[0] !== graph.ontologyVersion || !/^[a-f0-9]{40}$/.test(graph.sourceSha)) {
        throw new Error('Invalid release provenance.');
    }
    const ids = new Set<string>();
    const scopes = new Set<string>();
    const evaluator = createLabelDependencyEvaluator();
    for (const {framework, edition, roots, nodes} of graph.frameworks) {
        const scope = framework + '/' + edition;
        if (scopes.has(scope)) throw new Error(`Duplicate framework edition: ${scope}`);
        scopes.add(scope);
        const visited = new Set<string>();
        function visit(code: string, parent: string | null) {
            if (!Object.hasOwn(nodes, code) || visited.has(code) || nodes[code].parent !== parent) {
                throw new Error(`Invalid or repeated child: ${scope}/${code}`);
            }
            visited.add(code);
            const {children, connections, mappings, mappingStatus} = nodes[code];
            if (Object.values(connections).flat().some(id => !Object.hasOwn(nodes, id))) {
                throw new Error(`Unresolved connection at ${code}`);
            }
            if (Boolean(children.length) !== (mappingStatus === 'structural')
                || Boolean(mappings.length) !== ['complete', 'partial'].includes(mappingStatus)) {
                throw new Error(`Inconsistent mapping status at ${code}`);
            }
            for (const {id, required} of mappings) {
                if (!required.length || new Set(required).size !== required.length || ids.has(id)
                    || id !== mappingId(framework, edition, code, required)) {
                    throw new Error(`Duplicate or invalid mapping ID at ${code}: ${id}`);
                }
                ids.add(id);
                const errors = validateTargetLabelContract(required, code);
                const {conflicts} = evaluator.evaluate(required);
                if (errors.length || conflicts.length) {
                    throw new Error(`Invalid mapping ${id}: ${[...errors, ...conflicts.map(c => c.ruleId)].join(', ')}`);
                }
            }
            for (const child of children) visit(child, code);
        }
        for (const root of roots) visit(root, null);
        if (visited.size !== Object.keys(nodes).length) throw new Error(`Unreachable or cyclic nodes in ${scope}`);
    }
}

function counts(values: string[]) {
    return Object.fromEntries([...Map.groupBy(values, value => value)].map(([key, group]) => [key, group.length]));
}

export function standardsGraphFiles(graph: Graph, lensSupervision?: LensSupervisionBinding) {
    validateStandardsGraph(graph);
    const {frameworks, ...provenance} = graph;
    const content = serialize(graph);
    const schemaContent = serialize(schema);
    const manifest = {
        ...provenance,
        ...(lensSupervision ? {lensSupervision} : {}),
        standardsGraph: {filename: 'standards-graph.json', sha256: sha256(content), schemaVersion: graph.schemaVersion,
            schema: {filename: 'standards-graph.schema.json', sha256: sha256(schemaContent)}},
        frameworks: frameworks.map(({framework, edition, nodes}) => {
            const entries = Object.values(nodes);
            return {
                framework, edition, nodes: entries.length,
                byLevel: counts(entries.map(node => node.level)),
                byMappingStatus: counts(entries.map(node => node.mappingStatus)),
                coverageEntries: entries.filter(node => !node.children.length).length,
                mappedEntries: entries.filter(node => node.mappings.length).length,
                alternatives: entries.reduce((sum, node) => sum + node.mappings.length, 0)
            };
        })
    };
    return {
        [manifest.standardsGraph.filename]: content,
        [manifest.standardsGraph.schema.filename]: schemaContent,
        'release-manifest.json': serialize(manifest)
    };
}
