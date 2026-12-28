import type {
    AuthoredCompetency, CourseSelection, StandardKey, StandardsDimension, StandardsHierarchy
} from '../types/standards.ts';
export type {CourseSelection} from '../types/standards.ts';
export type {CoverageCatalog, CoverageBundleRef} from '../types/coverage-catalog.ts';

export type TaskType = 'DATASET_ENRICHMENT' | 'ONTOLOGY_EXTENSION' | 'ANALYSIS';
export type MainTab = 'explorer' | 'backlog';
export type DataView = 'latest' | 'preview';
export type AssetSource = 'released' | 'local';

export interface CanonicalStandardsIdentity {
    path: 'public/coverage/ccss-tree.json' | 'data/standards/kmk.json';
    sha256: string;
    bytes: number;
}

export interface CoverageInputIdentity {
    schema_version: number;
    producer_epoch: string;
    repository: {
        ref: string;
        sha: string;
        content_sha256: string;
    };
    standards: CanonicalStandardsIdentity;
    ontology: {
        package: 'edugraph-ts';
        version: string;
        dependency: string;
        resolved: string;
        integrity: string;
        semantic_usage_sha256: string;
    };
    selection: {
        standard?: StandardKey;
        dimension?: StandardsDimension;
        course?: CourseSelection | null;
        grade: string | null;
        exclude_high_school: boolean;
        known_assets_sha256: string | null;
    };
}

export interface CoverageManifest {
    schema_version: number;
    channel: DataView;
    source_ref: string;
    source_sha: string;
    generated_at: string;
    ontology_version: string;
    core_input_key: string;
    inputs: CoverageInputIdentity;
}

export interface LegacyCoverageManifest {
    schema_version: 2;
    channel: DataView;
    source_ref: string;
    source_sha: string;
    generated_at: string;
    ontology_version: string;
}

export type ExplorerCoverageManifest = CoverageManifest | LegacyCoverageManifest;

export interface StandardNode {
    id: string;
    description: string;
    source?: string;
    level: string;
    cluster_type?: string;
    aspects: string[];
    parent?: string;
    children?: string[];
    connections?: Record<string, string[]>;
    modeling: boolean;
}

export interface TreeStandard {
    id: string;
    description: string;
    aspects: string[];
    modeling: boolean;
    subStandards: Omit<TreeStandard, 'subStandards'>[];
}

export interface Cluster {
    id: string;
    description: string;
    cluster_type: string;
    standards: TreeStandard[];
}

export interface Domain {
    id: string;
    name: string;
    clusters: Cluster[];
}

export interface DomainGroup {
    description: string;
    domains: Record<string, Domain>;
}

export type GradesTree = Record<string, Record<string, DomainGroup>>;

export interface StandardsTreeData {
    hierarchy?: StandardsHierarchy;
    tree: GradesTree;
    standardsMap: Record<string, StandardNode>;
}

export interface ImplementationTodo {
    id: string;
    labels: string[];
    explanation: string;
    implementation: Implementation;
}

export type ImplementationStrategy = 'reuse' | 'expand' | 'new';

export interface ModuleImplementation {
    module: string;
    strategy: ImplementationStrategy;
}

export interface Implementation {
    id: string;
    description: string;
    generators: ModuleImplementation[];
    views: ModuleImplementation[];
}

export type OntologyDimension = 'Area' | 'Scope' | 'Ability';

export interface OntologyChange {
    dimension: OntologyDimension;
    entities: string[];
}

export interface OntologyPackage {
    id: string;
    description: string;
    changes: OntologyChange[];
}

export interface NamedTodo {
    title: string;
    description: string;
}

export interface OntologyTodo extends NamedTodo {
    ontology: OntologyPackage;
}

export interface StandardCoverage {
    authored?: AuthoredCompetency[];
    matched?: boolean[];
    id: string;
    spec_covered: boolean;
    ontology_covered: boolean;
    competencies: string[][];
    implementation_todos: ImplementationTodo[];
    ontology_todos: OntologyTodo[];
    beyond_scope: NamedTodo[];
    fully_beyond_scope: boolean;
    partially_beyond_scope: boolean;
    matched_areas: string[];
    matched_scopes: string[];
    matched_abilities: string[];
    reasoning: string;
    suggested_task: NamedTodo | null;
    dataset_covered: boolean;
    generator_module: string | null;
    cluster_id: string;
}

export interface CoverageMetadata {
    unresolved?: string[];
    ambiguous?: string[];
    generated_at: string;
    ontology_version: string;
    total_leaves_scanned: number;
    spec_covered_count: number;
    covered_count: number;
    missing_generator_count: number;
    missing_ontology_count: number;
    analysis_needed_count: number;
    beyond_scope_count: number;
    fully_beyond_scope_count: number;
}

export interface BacklogTask {
    id: string;
    type: TaskType;
    cluster_id: string;
    cluster_description: string;
    title: string;
    description: string;
    standards: string[];
    implementation?: Implementation;
    ontology?: OntologyPackage;
}

export interface CoverageData {
    metadata: CoverageMetadata;
    coverage: Record<string, StandardCoverage>;
    tasks: BacklogTask[];
}

export interface ExplorerData {
    gradesTree: GradesTree;
    standardsMap: Record<string, StandardNode>;
    coverageData: CoverageData | null;
    coverageManifest: ExplorerCoverageManifest | null;
}
