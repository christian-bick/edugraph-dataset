import type {
    AlternativeA, AlternativeB, CourseLevel, SourceNode, StandardsHierarchy, StandardsSelection
} from '../types/standards.ts';

/** Primary edges form a forest. Secondary links are resolved but never traversed for scoring. */
export function createHierarchy(
    selection: StandardsSelection,
    entries: SourceNode[],
    roots: string[],
    defaultRoot: string
): StandardsHierarchy {
    const nodes = Object.fromEntries(entries.map(node => [node.id, node]));
    const external = new Set<string>();
    if (Object.keys(nodes).length !== entries.length) throw new Error('Duplicate local source ID.');
    if (!roots.includes(defaultRoot)) throw new Error(`Invalid default root: ${defaultRoot}.`);
    const visited = new Set<string>();
    const visit = (id: string, parent: string | null) => {
        if (visited.has(id)) throw new Error(`Cycle or duplicate child: ${id}.`);
        visited.add(id);
        const node = Object.hasOwn(nodes, id) && nodes[id];
        if (!id || !node || node.parent !== parent) throw new Error(`Invalid source link: ${parent} → ${id}.`);
        if (node.scored && (node.children.length || !node.sourceId)) {
            throw new Error(`Expected a terminal source competency: ${id}.`);
        }
        if (node.sourceId) {
            if (external.has(node.sourceId)) throw new Error(`Duplicate external ID: ${node.sourceId}.`);
            external.add(node.sourceId);
        }
        for (const related of Object.values(node.connections ?? {}).flat()) {
            if (!Object.hasOwn(nodes, related)) throw new Error(`Unknown reference: ${id} → ${related}.`);
        }
        for (const child of node.children) visit(child, id);
    };
    for (const root of roots) visit(root, null);
    if (visited.size !== entries.length) throw new Error('Unreachable or cyclic source nodes.');
    return {...selection, roots, defaultRoot, nodes};
}

export interface StudyPath {
    root?: string;
    /** Omit to inspect the full inventory. A particular AHR path needs both choices. */
    course?: {level: CourseLevel; a: AlternativeA; b: AlternativeB};
}

export function sourceLeaves({roots, nodes}: StandardsHierarchy, {root, course}: StudyPath = {}): SourceNode[] {
    if (root !== undefined && !roots.includes(root)) throw new Error(`Unknown root: ${root}.`);
    if (course && (!['basic', 'advanced'].includes(course.level)
        || !['A1', 'A2'].includes(course.a) || !['B1', 'B2'].includes(course.b))) {
        throw new Error('Invalid AHR course or alternatives.');
    }
    const result: SourceNode[] = [];
    const visit = (id: string) => {
        const node = nodes[id];
        const {level, alternative} = node.applicability;
        if (course && (level === 'advanced' && course.level === 'basic'
            || alternative && alternative !== course.a && alternative !== course.b)) return;
        if (node.scored) result.push(node);
        for (const child of node.children) visit(child);
    };
    for (const id of root === undefined ? roots : [root]) visit(id);
    return result;
}
