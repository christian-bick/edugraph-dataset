import {
    appliesToCourse, assertHierarchy, type CourseSelection, type SourceNode, type StandardsHierarchy, type StandardsSelection
} from '../types/standards.ts';

/** Primary edges form a forest. Secondary links are resolved but never traversed for scoring. */
export function createHierarchy(
    selection: StandardsSelection,
    entries: SourceNode[],
    roots: string[],
    defaultRoot: string
): StandardsHierarchy {
    const nodes = Object.fromEntries(entries.map(node => [node.id, node]));
    if (Object.keys(nodes).length !== entries.length) throw new Error('Duplicate local source ID.');
    const hierarchy = {...selection, roots, defaultRoot, nodes};
    assertHierarchy(hierarchy);
    return hierarchy;
}

export interface StudyPath {
    root?: string;
    /** Omit to inspect the full inventory. A particular AHR path needs both choices. */
    course?: CourseSelection;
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
        if (!appliesToCourse(node.applicability, course ?? null)) return;
        if (node.scored) result.push(node);
        for (const child of node.children) visit(child);
    };
    for (const id of root === undefined ? roots : [root]) visit(id);
    return result;
}
