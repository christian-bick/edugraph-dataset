export type DisplayChoiceProblem = Readonly<{
    kind: 'display-choice'; topic: string; labelHeading: string; valueHeading: string;
    rows: readonly Readonly<{label: string; value: number}>[];
    goal: 'compare-counts' | 'share-of-total' | 'change-over-time' | 'interval-frequencies' | 'quartiles';
}>;

export type ReportedRiskGraphicProblem = Readonly<{
    kind: 'reported-risk-graphic'; source: string; group: string; event: string;
    horizon: string; count: number; total: 100;
}>;
