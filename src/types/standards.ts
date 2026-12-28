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
