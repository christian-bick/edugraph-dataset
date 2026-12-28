import type {StandardNode, StandardsTreeData} from '../standards-explorer/types.ts';
import type {SourceNode} from '../types/standards.ts';
import {createHierarchy} from './standards-hierarchy.ts';

/**
 * Use the explorer tree for browse order. The source map retains IDs, cross-links,
 * Modeling and the original search order, even where its child arrays differ in order.
 */
export function ccssHierarchy({tree, standardsMap}: StandardsTreeData) {
    const records = Object.values(standardsMap);
    const grades = new Map(records.filter(item => item.level === 'Grade').map(item => [item.description, item]));
    const nodes = new Map<string, SourceNode>();
    const roots: string[] = [];
    for (const [grade, groups] of Object.entries(tree)) {
        const source = grades.get(grade);
        if (!source) throw new Error(`Missing CCSS grade: ${grade}.`);
        roots.push(source.id);
        const applicability = {stage: source.id, edition: '2010'};
        const add = (node: SourceNode) => {
            if (nodes.has(node.id)) throw new Error(`Duplicate CCSS ID: ${node.id}.`);
            nodes.set(node.id, node);
            if (node.parent) nodes.get(node.parent)!.children.push(node.id);
            return node;
        };
        const original = (id: string, kind: SourceNode['kind'], parent: SourceNode | null) => {
            const item: StandardNode = standardsMap[id];
            const expected = parent?.kind === 'group' ? parent.parent : parent?.id;
            if (item?.id !== id || (item.parent || undefined) !== expected) {
                throw new Error(`Missing or misplaced CCSS source: ${id}.`);
            }
            return add({
                id, sourceId: id, kind, parent: parent?.id ?? null, children: [],
                notation: id, description: item.description, applicability,
                scored: item.children?.length === 0, searchable: kind === 'standard',
                connections: item.connections, aspects: item.aspects,
                modeling: item.modeling, clusterType: item.cluster_type
            });
        };
        const root = original(source.id, 'grade', null);
        for (const [name, group] of Object.entries(groups)) {
            const section = add({
                id: `group:${root.id}:${name}`, kind: 'group', parent: root.id, children: [],
                notation: name, description: group.description, applicability, scored: false, searchable: false
            });
            for (const domain of Object.values(group.domains)) {
                const parentId = standardsMap[domain.id]?.parent;
                let parent = section;
                if (parentId && standardsMap[parentId]?.level === 'HS Category') {
                    // High-school categories sit between the display group and its domains.
                    parent = nodes.get(parentId) ?? original(parentId, 'category', section);
                    if (parent.parent !== section.id) throw new Error(`Split CCSS category: ${parentId}.`);
                }
                const domainNode = original(domain.id, 'domain', parent);
                for (const cluster of domain.clusters) {
                    const clusterNode = original(cluster.id, 'cluster', domainNode);
                    for (const standard of cluster.standards) {
                        const item = original(standard.id, 'standard', clusterNode);
                        for (const child of standard.subStandards) original(child.id, 'substandard', item);
                    }
                }
            }
        }
        // The source scores Modeling (M), a category with no domains or display group.
        for (const id of source.children ?? []) {
            if (standardsMap[id]?.level === 'HS Category' && !standardsMap[id].children?.length) {
                original(id, 'category', root);
            }
        }
    }

    for (const record of records) {
        if (!nodes.has(record.id) || !record.children || new Set(record.children).size !== record.children.length
            || record.children.some(id => standardsMap[id]?.parent !== record.id)
            || (record.parent && !standardsMap[record.parent]?.children?.includes(record.id))) {
            throw new Error(`Inconsistent CCSS hierarchy at ${record.id}.`);
        }
    }
    const ordered = records.map(item => nodes.get(item.id)!);
    ordered.push(...[...nodes.values()].filter(node => node.kind === 'group'));
    return createHierarchy({standard: 'ccss', dimension: 'content'}, ordered, roots, 'K');
}
