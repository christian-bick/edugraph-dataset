/** Declarative annotation obligations; these never contribute generation capabilities. */
export type DependencyTrigger = {readonly family: string}
    | {readonly any: readonly DependencyTrigger[]}
    | {readonly all: readonly DependencyTrigger[]}
    | {readonly areaWithin: string | {
        readonly root: string;
        /** Ignore these branches per Area, so an unrelated arithmetic Area cannot mask an algebraic one. */
        readonly ignore?: readonly string[];
    }}
    /** After ignoring optional structural branches, requires a nonempty family entirely beneath root. */
    | {readonly familyWithin: {
        readonly family: string;
        readonly root: string;
        /** These branches are ignored only for qualification; annotations and assessments are retained. */
        readonly ignore?: readonly string[];
    }};

/** A structural family, or any specialization of one of the explicit alternatives. */
export type DependencyEntitySelector = {readonly root: string} | {readonly labels: readonly string[]};

export type DependencyFacet = DependencyEntitySelector
    & {readonly check?: 'presence-only'};

export interface DependencyRelationInput {
    readonly selection: DependencyEntitySelector;
    /** Areas include authoritative resolved context; annotations only include emitted labels. */
    readonly source: 'annotations' | 'areas';
    /** Requires a nonempty selection entirely within root after ignoring these branches. */
    readonly within?: {readonly root: string; readonly ignore?: readonly string[]};
    /** Per-Area structural branches ignored before testing an Area input. */
    readonly ignore?: readonly string[];
}

/** Inputs are conjunctive. Relations sharing a ruleId are alternatives. Outputs are conjunctive selectors. */
export interface LabelDependencyRelation {
    readonly id: string;
    readonly ruleId: string;
    readonly inputs: readonly DependencyRelationInput[];
    readonly outputs: readonly DependencyEntitySelector[];
}

/** Ontology IRIs are the entity nodes; relation nodes carry explicit selection semantics. */
export interface LabelDependencyGraph {
    readonly version: 2;
    readonly entities: readonly string[];
    readonly relations: readonly LabelDependencyRelation[];
}

/** Outer completeness scope; roots use structural ancestry and never add annotations. */
export interface LabelDependencyContext {
    readonly allAreasWithin: readonly string[];
    /** When supplied, at least one resolved Area must be within one of these roots. */
    readonly anyAreasWithin?: readonly string[];
    readonly requireArea: true;
}

/** Reviewable applicability and enforcement, separate from the dependency relations. */
export interface LabelDependencyActivation {
    readonly version: 1;
    readonly context: LabelDependencyContext;
    readonly conflicts: readonly {readonly id: string; readonly facet: string; readonly labels: readonly string[]}[];
    readonly exclusions: readonly {
        readonly id: string;
        readonly alternatives: readonly {readonly inputs: readonly DependencyRelationInput[]}[];
        readonly facets: readonly string[];
    }[];
    /** Suppress completeness obligations only; supplied annotations remain allowed and unchanged. */
    readonly exemptions?: readonly {
        readonly id: string;
        readonly alternatives: readonly {readonly inputs: readonly DependencyRelationInput[]}[];
        readonly facets: readonly string[];
    }[];
    readonly reportOnlyFacets: readonly string[];
    readonly reportOnlyCompletenessKinds: readonly 'selection'[];
}

/** Compiled evaluator contract, retained for low-level tests and existing evaluator callers. */
export interface CompiledLabelDependencyGraph {
    readonly version: 1;
    readonly context: LabelDependencyContext;
    readonly facets: Readonly<Record<string, DependencyFacet>>;
    readonly rules: readonly {
        readonly id: string;
        readonly when: DependencyTrigger;
        readonly assess: readonly string[];
    }[];
    /** Only reviewed, mutually exclusive claims belong here; families are not exactly-one. */
    readonly conflicts?: readonly {
        readonly id: string;
        readonly facet: string;
        readonly labels: readonly string[];
    }[];
    /** These families are unassessed and forbidden in the selected Area context, even outside completeness scope. */
    readonly exclusions?: readonly {
        readonly id: string;
        readonly when: DependencyTrigger;
        readonly facets: readonly string[];
    }[];
    /** These families are exempt from completeness, without prohibiting supplied claims. */
    readonly exemptions?: readonly {
        readonly id: string;
        readonly when: DependencyTrigger;
        readonly facets: readonly string[];
    }[];
}

export interface DependencyAssessment {
    readonly ruleId: string;
    readonly facet: string;
    readonly status: 'satisfied' | 'missing';
    readonly labels: readonly string[];
    readonly reason: string;
}

export interface DependencyTriggerResult {
    readonly ruleId: string;
    readonly status: 'present' | 'absent';
    readonly labels: readonly string[];
}

export interface DependencyConflict {
    readonly ruleId: string;
    readonly facet: string;
    readonly labels: readonly string[];
    readonly reason: string;
}

export interface LabelDependencyEvaluation {
    readonly context: {
        readonly status: 'eligible' | 'outside_policy_scope' | 'invalid_context';
        readonly areas: readonly string[];
        readonly outsideAreas: readonly string[];
    };
    readonly errors: readonly string[];
    readonly triggers: readonly DependencyTriggerResult[];
    readonly assessments: readonly DependencyAssessment[];
    readonly conflicts: readonly DependencyConflict[];
}
