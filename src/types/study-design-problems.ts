export type StudyTopic = Readonly<{
    population: string;
    treatments: readonly [string, string];
    response: string;
    confounder: string;
}>;
export type StudyCase = Readonly<{
    selection: 'roster-lottery' | 'volunteers';
    assignment: 'recorded-exposure' | 'balanced-lottery';
    purpose: 'population-description' | 'treatment-effect' | 'observed-association';
    measurement: 'questionnaire' | 'completion-record';
    groupSizes: readonly [number, number];
    successes: readonly [number, number];
    higherGroup: 0 | 1;
    /** A reported association is warranted in either design. A causal comparison requires random assignment. */
    reportedClaim: 'association' | 'cause';
}>;
export type StudyDesignProblem = Readonly<{
    kind: 'study-design-cases';
    focus: 'association' | 'study-types' | 'randomization';
    topic: StudyTopic;
    cases: readonly [StudyCase, StudyCase, StudyCase];
}>;
