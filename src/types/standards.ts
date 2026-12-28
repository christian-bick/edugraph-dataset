/** Curriculum dimensions are independent of Area, Ability and Scope. */
export type StandardKey = 'ccss' | 'kmk';
export type StandardsDimension = 'content' | 'processes';

export interface StandardsSelection {
    standard: StandardKey;
    dimension: StandardsDimension;
}

export type CourseLevel = 'basic' | 'advanced';
export type AlternativeA = 'A1' | 'A2';
export type AlternativeB = 'B1' | 'B2';

export interface CourseSelection {
    level: CourseLevel;
    a: AlternativeA;
    b: AlternativeB;
}

/** Null means the unfiltered inventory, including both alternatives. */
export function appliesToCourse({level, alternative}: Applicability, course: CourseSelection | null) {
    return !course || ((level !== 'advanced' || course.level === 'advanced')
        && (!alternative || alternative === course.a || alternative === course.b));
}

export interface Applicability {
    stage: string;
    edition: string;
    level?: 'both' | 'advanced';
    alternative?: AlternativeA | AlternativeB;
    demandBand?: string;
}

export interface SourceNode {
    id: string;
    /** Original CCSS ID or complete IQB URI. Synthetic navigation groups have no external ID. */
    sourceId?: string;
    notation: string;
    description: string;
    kind: 'grade' | 'group' | 'category' | 'domain' | 'cluster' | 'standard' | 'substandard'
        | 'stage' | 'strand' | 'topic' | 'level' | 'requirement';
    parent: string | null;
    children: string[];
    connections?: Record<string, string[]>;
    applicability: Applicability;
    scored: boolean;
    searchable: boolean;
    aspects?: string[];
    modeling?: boolean;
    clusterType?: string;
}

export interface StandardsHierarchy extends StandardsSelection {
    roots: string[];
    defaultRoot: string;
    nodes: Record<string, SourceNode>;
}

export interface AuthoredCompetency extends StandardsSelection {
    leafId: string;
    definition: string;
    disposition: 'active' | 'implementation' | 'ontology' | 'beyondScope';
    permutations: {id: string; labelKey: string}[];
    packageId?: string;
}

/** Validate the primary forest before following links in either the producer or browser. */
export function assertHierarchy({roots, defaultRoot, nodes}: StandardsHierarchy) {
    const external = new Set<string>();
    if (!roots.includes(defaultRoot)) throw new Error(`Invalid default root: ${defaultRoot}.`);
    const visited = new Set<string>();
    const visit = (id: string, parent: string | null) => {
        if (visited.has(id)) throw new Error(`Cycle or duplicate child: ${id}.`);
        visited.add(id);
        const node = Object.hasOwn(nodes, id) && nodes[id];
        if (!id || !node || node.id !== id || node.parent !== parent) throw new Error(`Invalid source link: ${parent} → ${id}.`);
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
    if (visited.size !== Object.keys(nodes).length) throw new Error('Unreachable or cyclic source nodes.');
}
