/** A failed requirement never produces a usable negative. Reasons stay in the private audit. */
export interface LensDecision {
    id: string;
    state: 'observed' | 'inapplicable' | 'unobserved';
    ruleIds: string[];
}

export interface LensSupervision {
    activeLensIds: string[];
    decisions: LensDecision[];
    advisories: string[];
    failures: string[];
}
